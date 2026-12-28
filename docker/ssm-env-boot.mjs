#!/usr/bin/env node
/**
 * Zero-dependency AWS SSM Parameter Store boot loader for ECS Fargate containers.
 *
 * Why this exists:
 *   AWS ECS enforces a hard limit (~128) on per-container `secrets` entries in a
 *   task definition. Loading parameters via paginated SSM `GetParametersByPath`
 *   using the container's least-privilege IAM Task Role supports unlimited keys
 *   at $0/mo (SSM Standard tier) and lets operators update a single flag via
 *   `aws ssm put-parameter` + rolling restart without editing task definitions.
 *
 * Behavior:
 *   - If `SSM_ENV_PATH` (and `SSM_SHARED_PATH`) is unset, directly launches the
 *     target command (`node server.js`).
 *   - Otherwise authenticates via ECS Task Role metadata (`AWS_CONTAINER_CREDENTIALS_RELATIVE_URI`)
 *     or ambient `AWS_ACCESS_KEY_ID`/`AWS_SECRET_ACCESS_KEY`, loads every parameter
 *     under `SSM_SHARED_PATH` and `SSM_ENV_PATH` with decryption, merges into child
 *     `process.env` (explicit container `environment` vars take precedence if
 *     `SSM_OVERRIDE_EXISTING !== "true"`), and forwards SIGTERM/SIGINT cleanly for
 *     graceful ECS shutdown drain.
 */
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';

function sha256Hex(data) {
  return crypto.createHash('sha256').update(data, 'utf8').digest('hex');
}

function hmac(key, data) {
  return crypto.createHmac('sha256', key).update(data, 'utf8').digest();
}

function signAwsJsonRequest({ region, service, host, target, body, credentials }) {
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDate.slice(0, 8);
  const payloadHash = sha256Hex(body);

  const headers = {
    'content-type': 'application/x-amz-json-1.1',
    host,
    'x-amz-content-sha256': payloadHash,
    'x-amz-date': amzDate,
    'x-amz-target': target,
  };
  if (credentials.sessionToken) {
    headers['x-amz-security-token'] = credentials.sessionToken;
  }

  const sortedKeys = Object.keys(headers).sort();
  const canonicalHeaders = sortedKeys.map((k) => `${k}:${headers[k]}\n`).join('');
  const signedHeaders = sortedKeys.join(';');
  const canonicalRequest = ['POST', '/', '', canonicalHeaders, signedHeaders, payloadHash].join('\n');

  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const stringToSign = ['AWS4-HMAC-SHA256', amzDate, credentialScope, sha256Hex(canonicalRequest)].join('\n');

  const kDate = hmac(`AWS4${credentials.secretAccessKey}`, dateStamp);
  const kRegion = hmac(kDate, region);
  const kService = hmac(kRegion, service);
  const kSigning = hmac(kService, 'aws4_request');
  const signature = crypto.createHmac('sha256', kSigning).update(stringToSign, 'utf8').digest('hex');

  return {
    ...headers,
    Authorization: `AWS4-HMAC-SHA256 Credential=${credentials.accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`,
  };
}

async function resolveAwsCredentials() {
  if (process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY) {
    return {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      sessionToken: process.env.AWS_SESSION_TOKEN,
    };
  }
  const rel = process.env.AWS_CONTAINER_CREDENTIALS_RELATIVE_URI;
  const full = process.env.AWS_CONTAINER_CREDENTIALS_FULL_URI;
  const uri = rel ? `http://169.254.170.2${rel}` : full;
  if (!uri) {
    throw new Error('No ECS task credentials or AWS_ACCESS_KEY_ID available to load SSM_ENV_PATH');
  }
  const reqHeaders = {};
  if (process.env.AWS_CONTAINER_AUTHORIZATION_TOKEN) {
    reqHeaders.Authorization = process.env.AWS_CONTAINER_AUTHORIZATION_TOKEN;
  }
  const res = await fetch(uri, { headers: reqHeaders, signal: AbortSignal.timeout(5000) });
  if (!res.ok) {
    throw new Error(`Failed to fetch ECS task credentials: HTTP ${res.status}`);
  }
  const json = await res.json();
  return {
    accessKeyId: json.AccessKeyId,
    secretAccessKey: json.SecretAccessKey,
    sessionToken: json.Token,
  };
}

async function fetchSsmParametersByPath(ssmPath, region) {
  const credentials = await resolveAwsCredentials();
  const normalizedPath = ssmPath.endsWith('/') ? ssmPath : `${ssmPath}/`;
  const host = `ssm.${region}.amazonaws.com`;
  const loaded = new Map();
  let nextToken;

  do {
    const payload = {
      Path: normalizedPath,
      Recursive: false,
      WithDecryption: true,
      MaxResults: 10,
    };
    if (nextToken) payload.NextToken = nextToken;
    const body = JSON.stringify(payload);
    const headers = signAwsJsonRequest({
      region,
      service: 'ssm',
      host,
      target: 'AmazonSSM.GetParametersByPath',
      body,
      credentials,
    });
    const res = await fetch(`https://${host}/`, {
      method: 'POST',
      headers,
      body,
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`SSM GetParametersByPath(${normalizedPath}) failed: HTTP ${res.status} ${errText.slice(0, 300)}`);
    }
    const data = await res.json();
    for (const param of data.Parameters || []) {
      const key = String(param.Name).slice(normalizedPath.length);
      if (key && !key.includes('/')) {
        loaded.set(key, String(param.Value ?? ''));
      }
    }
    nextToken = data.NextToken;
  } while (nextToken);

  return loaded;
}

async function main() {
  const args = process.argv.slice(2);
  const cmd = args.length > 0 ? args : ['node', 'server.js'];
  const childEnv = { ...process.env };

  const region = process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION || 'us-east-1';
  const overrideExisting = process.env.SSM_OVERRIDE_EXISTING === 'true';
  const sharedPath = process.env.SSM_SHARED_PATH?.trim();
  const servicePath = process.env.SSM_ENV_PATH?.trim();

  // Layered loading: shared path first, then service path overrides shared.
  const merged = new Map();
  const loadedSummary = [];
  const t0 = Date.now();
  for (const p of [sharedPath, servicePath].filter(Boolean)) {
    const params = await fetchSsmParametersByPath(p, region);
    for (const [k, v] of params.entries()) {
      merged.set(k, v);
    }
    loadedSummary.push(`${p}(${params.size})`);
  }

  if (merged.size > 0) {
    let applied = 0;
    for (const [k, v] of merged.entries()) {
      if (overrideExisting || childEnv[k] === undefined || childEnv[k] === '') {
        childEnv[k] = v;
        applied++;
      }
    }
    console.log(`[ssm-env-boot] Loaded ${applied}/${merged.size} parameters from [${loadedSummary.join(' -> ')}] in ${Date.now() - t0}ms`);
  }

  // ECS Fargate sets HOSTNAME to the private DNS name (ip-10-1-x-x.ec2.internal),
  // which causes Next.js standalone to bind only to that hostname instead of 0.0.0.0.
  childEnv.HOSTNAME = '0.0.0.0';

  const child = spawn(cmd[0], cmd.slice(1), {
    stdio: 'inherit',
    env: childEnv,
  });

  for (const sig of ['SIGTERM', 'SIGINT']) {
    process.on(sig, () => {
      if (!child.killed) child.kill(sig);
    });
  }

  child.on('exit', (code, signal) => {
    if (signal) {
      process.kill(process.pid, signal);
    } else {
      process.exit(code ?? 0);
    }
  });
}

main().catch((err) => {
  console.error('[ssm-env-boot] FATAL:', err?.message || err);
  process.exit(1);
});
