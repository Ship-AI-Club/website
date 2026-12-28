import { readFileSync, existsSync } from "node:fs";
import tls from "node:tls";
import pg from "pg";

const { Pool } = pg;

/* ------------------------------------------------------------------
   The database handle (node-postgres / Amazon RDS PostgreSQL).

   Uses a shared `pg.Pool` with verified TLS for remote hosts (AWS RDS
   Global CA bundle via NODE_EXTRA_CA_CERTS) and plain TCP for local
   development hosts (`localhost`, `127.0.0.1`, `::1`).

   `sql` is a tagged template and the primary way queries are written
   in this codebase; interpolated values are always sent as bound `$n`
   parameters, so there is no string-concatenated SQL anywhere:

     const rows = await sql`select * from users where email = ${email}`

   Each tagged-template call returns a lazy thenable query descriptor
   so it works both standalone (`await sql\`...\``) and inside atomic
   batch transactions (`await sql.transaction([sql\`...\`, sql\`...\`])`).

   DATABASE_URL is deliberately allowed to be missing (or set to the
   Docker build placeholder). The marketing site is the part of
   shipai.club that matters most, and an absent database env must not
   take it down or break `next build` — so `hasDb()` is false and
   `safeRead()` degrades cleanly to its fallback.
------------------------------------------------------------------ */

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "0.0.0.0"]);

const PLACEHOLDER_URLS = new Set([
  "[SENSITIVE]",
  "postgresql://build:build@127.0.0.1:5432/build",
  "postgres://build:build@127.0.0.1:5432/build",
]);

const ISOLATION_LEVELS = {
  readuncommitted: "READ UNCOMMITTED",
  readcommitted: "READ COMMITTED",
  repeatableread: "REPEATABLE READ",
  serializable: "SERIALIZABLE",
};

let cachedExtraCa = undefined;

function readExtraCa() {
  if (cachedExtraCa !== undefined) return cachedExtraCa;
  const caPath = process.env.NODE_EXTRA_CA_CERTS?.trim();
  if (caPath && existsSync(caPath)) {
    try {
      cachedExtraCa = readFileSync(caPath, "utf8");
      return cachedExtraCa;
    } catch {
      cachedExtraCa = null;
      return null;
    }
  }
  cachedExtraCa = null;
  return null;
}

export function isPlaceholderDatabaseUrl(url = process.env.DATABASE_URL) {
  if (!url) return true;
  const trimmed = String(url).trim();
  if (!trimmed) return true;
  return PLACEHOLDER_URLS.has(trimmed);
}

export function shouldSkipDbBuildHooks(url = process.env.DATABASE_URL) {
  return process.env.SKIP_DB_BUILD_HOOKS === "1" || isPlaceholderDatabaseUrl(url);
}

function buildPoolConfig(rawUrl) {
  const parsed = new URL(rawUrl);
  const hostname = parsed.hostname.replace(/^\[|\]$/g, "").toLowerCase();
  const sslMode = (parsed.searchParams.get("sslmode") || "").toLowerCase();
  const isLocal = LOCAL_HOSTS.has(hostname) || hostname.endsWith(".local");

  let ssl;
  let stripSslMode = false;

  if (sslMode === "disable") {
    ssl = false;
  } else if (sslMode === "no-verify") {
    ssl = { rejectUnauthorized: false };
    stripSslMode = true;
  } else if (isLocal && !sslMode) {
    ssl = false;
  } else {
    const extraCa = readExtraCa();
    ssl = extraCa
      ? { rejectUnauthorized: true, ca: [...tls.rootCertificates, extraCa] }
      : { rejectUnauthorized: true };
    // pg-connection-string overwrites config.ssl with {} when sslmode is present
    // in the URL; strip sslmode so our explicit CA + rejectUnauthorized config holds.
    if (sslMode) stripSslMode = true;
  }

  let connectionString = rawUrl;
  if (stripSslMode) {
    parsed.searchParams.delete("sslmode");
    connectionString = parsed.toString();
  }

  return {
    connectionString,
    ssl,
    max: Number(process.env.PG_POOL_MAX || 10),
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
  };
}

function compileTaggedTemplate(strings, values) {
  let text = "";
  for (let i = 0; i < strings.length; i += 1) {
    text += strings[i];
    if (i < values.length) {
      text += `$${i + 1}`;
    }
  }
  return { text, values };
}

function normalizeIsolationLevel(value) {
  if (!value) return null;
  const key = String(value).toLowerCase().replace(/[^a-z]/g, "");
  return ISOLATION_LEVELS[key] || null;
}

class SqlQuery {
  constructor(text, values, executor) {
    this.text = text;
    this.values = values;
    this._executor = executor;
    this._promise = null;
  }

  _run() {
    if (!this._promise) {
      this._promise = this._executor(this.text, this.values);
    }
    return this._promise;
  }

  then(onFulfilled, onRejected) {
    return this._run().then(onFulfilled, onRejected);
  }

  catch(onRejected) {
    return this._run().catch(onRejected);
  }

  finally(onFinally) {
    return this._run().finally(onFinally);
  }
}

/* ------------------------------------------------------------------
   Optional HTTP proxy transport for local fixture tests that set
   NEON_LOCAL_PROXY (never set in production).
------------------------------------------------------------------ */

function parsePgArray(raw) {
  if (raw === null || raw === undefined) return null;
  if (Array.isArray(raw)) return raw;
  const str = String(raw);
  if (str === "{}") return [];
  if (str.startsWith("{") && str.endsWith("}")) {
    return str.slice(1, -1).split(",");
  }
  return [str];
}

function hydrateProxyResult(result) {
  const fields = result?.fields || [];
  const rows = result?.rows || [];
  return rows.map((tuple) => {
    const obj = {};
    for (let i = 0; i < fields.length; i += 1) {
      const field = fields[i];
      const value = tuple[i];
      if (value === null || value === undefined) {
        obj[field.name] = null;
      } else if (field.dataTypeID === 1009 || field.dataTypeID === 2951) {
        obj[field.name] = parsePgArray(value);
      } else if (field.dataTypeID === 16) {
        obj[field.name] = value === true || value === "t" || value === "true";
      } else if (field.dataTypeID === 20 || field.dataTypeID === 21 || field.dataTypeID === 23) {
        obj[field.name] = Number(value);
      } else {
        obj[field.name] = value;
      }
    }
    return obj;
  });
}

function createNeonProxyDb(connectionString, proxyUrl) {
  async function post(payload) {
    const res = await fetch(proxyUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "neon-connection-string": connectionString,
      },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data?.message || `SQL proxy HTTP ${res.status}`);
    }
    return data;
  }

  const execute = async (text, values = []) => {
    const data = await post({ query: text, params: values });
    return hydrateProxyResult(data);
  };

  function sqlFn(strings, ...values) {
    const { text, values: params } = compileTaggedTemplate(strings, values);
    return new SqlQuery(text, params, execute);
  }

  sqlFn.query = (text, params = []) => execute(text, params);
  sqlFn.transaction = async (queriesOrFn) => {
    const list = typeof queriesOrFn === "function" ? await queriesOrFn(sqlFn) : queriesOrFn;
    const payload = {
      queries: list.map((q) => ({ query: q.text, params: q.values || [] })),
    };
    const data = await post(payload);
    return (data.results || []).map(hydrateProxyResult);
  };
  sqlFn.end = async () => {};

  return sqlFn;
}

/**
 * Creates a tagged-template SQL handle backed by a `pg.Pool`.
 * CLI scripts should call `await sql.end()` before exiting so open
 * TCP connections don't keep the event loop alive.
 */
export function createDb(connectionString, options = {}) {
  const proxyUrl = options.proxyUrl ?? process.env.NEON_LOCAL_PROXY;
  if (proxyUrl) {
    return createNeonProxyDb(connectionString, proxyUrl);
  }

  const pool = new Pool(buildPoolConfig(connectionString));
  pool.on("error", (err) => {
    console.error("db: idle pool client error", err);
  });

  const executeOn = (client) => async (text, values = []) => {
    const res = await client.query(text, values);
    return res.rows;
  };

  const executePool = executeOn(pool);

  function sqlFn(strings, ...values) {
    const { text, values: params } = compileTaggedTemplate(strings, values);
    return new SqlQuery(text, params, executePool);
  }

  sqlFn.pool = pool;

  sqlFn.query = (text, params = []) => executePool(text, params);

  sqlFn.transaction = async (queriesOrFn, txOptions = {}) => {
    const client = await pool.connect();
    const parts = ["BEGIN"];
    const iso = normalizeIsolationLevel(txOptions?.isolationLevel);
    if (iso) parts.push(`ISOLATION LEVEL ${iso}`);
    if (txOptions?.readOnly) parts.push("READ ONLY");
    if (txOptions?.deferrable) parts.push("DEFERRABLE");

    try {
      await client.query(parts.join(" "));

      let result;
      if (typeof queriesOrFn === "function") {
        const execTx = executeOn(client);
        const tx = (strings, ...values) => {
          const { text, values: params } = compileTaggedTemplate(strings, values);
          return new SqlQuery(text, params, execTx);
        };
        tx.query = (text, params = []) => execTx(text, params);
        const ret = await queriesOrFn(tx);
        if (Array.isArray(ret) && ret.every((q) => q instanceof SqlQuery)) {
          result = [];
          for (const q of ret) {
            result.push(await execTx(q.text, q.values));
          }
        } else {
          result = ret;
        }
      } else {
        result = [];
        for (const q of queriesOrFn) {
          if (q instanceof SqlQuery || (q && typeof q.text === "string")) {
            const res = await client.query(q.text, q.values || []);
            result.push(res.rows);
          } else {
            result.push(await q);
          }
        }
      }

      await client.query("COMMIT");
      return result;
    } catch (error) {
      try {
        await client.query("ROLLBACK");
      } catch {
        // Ignore rollback failure when connection is already broken.
      }
      throw error;
    } finally {
      client.release();
    }
  };

  sqlFn.end = () => pool.end();

  return sqlFn;
}

const GLOBAL_KEY = "__shipaiDbHandle";

export function hasDb() {
  return Boolean(process.env.DATABASE_URL && !isPlaceholderDatabaseUrl(process.env.DATABASE_URL));
}

/** Throws if called without DATABASE_URL — guard with hasDb() first. */
export function db() {
  const url = process.env.DATABASE_URL;
  if (!url || isPlaceholderDatabaseUrl(url)) {
    throw new Error(
      "DATABASE_URL is not set. Accounts, judging and certificates need it; " +
        "set DATABASE_URL in your environment or .env.local.",
    );
  }
  const cacheKey = `${url}::${process.env.NEON_LOCAL_PROXY || ""}`;
  const cached = globalThis[GLOBAL_KEY];
  if (cached && cached.key === cacheKey) {
    return cached.handle;
  }
  const handle = createDb(url);
  globalThis[GLOBAL_KEY] = { key: cacheKey, handle };
  return handle;
}

/**
 * `sql` without the db() call at every site. Same tagged-template API.
 *
 *   import { sql } from "./db";
 *   await sql`select 1`;
 */
export function sql(strings, ...values) {
  return db()(strings, ...values);
}

sql.query = (text, params) => db().query(text, params);
sql.transaction = (queriesOrFn, options) => db().transaction(queriesOrFn, options);

/** First row or null — the shape almost every lookup in here wants. */
export function one(rows) {
  return rows && rows.length ? rows[0] : null;
}

/**
 * Runs a read and returns `fallback` if the database is unreachable.
 * Used by the public pages (results, certificates) so a DB outage
 * degrades them to "not published yet" instead of a 500.
 */
export async function safeRead(fn, fallback) {
  if (!hasDb()) return fallback;
  try {
    return await fn();
  } catch (error) {
    console.error("db: read failed", error);
    return fallback;
  }
}
