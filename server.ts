import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const DEFAULT_GATEWAYS = [
  '192.168.100.1',
  '192.168.8.1',
  '192.168.3.1',
  '192.168.1.1',
  '192.168.0.1',
];

function isPrivateLanIpv4(ip: string): boolean {
  const trimmed = ip.trim();
  const match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(trimmed);
  if (!match) return false;
  const parts = match.slice(1).map((n) => Number(n));
  if (parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) return false;
  const [a, b] = parts;
  if (a === 192 && b === 168) return true;
  if (a === 10) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  return false;
}

interface ProbeResult {
  gatewayIp: string;
  reachable: boolean;
  family: 'huawei-hilink' | 'huawei-ont' | 'huawei-ax' | 'generic' | 'unreachable';
  modelHint: string;
  requiresLogin: boolean;
  sessionToken?: string;
  cookie?: string;
}

async function probeGateway(gatewayIp: string): Promise<ProbeResult> {
  if (!isPrivateLanIpv4(gatewayIp)) {
    return {
      gatewayIp,
      reachable: false,
      family: 'unreachable',
      modelHint: 'Invalid LAN IP',
      requiresLogin: true,
    };
  }

  // 1. Check Huawei HiLink XML API (/api/webserver/SesTokInfo)
  try {
    const res = await fetch(`http://${gatewayIp}/api/webserver/SesTokInfo`, {
      method: 'GET',
      signal: AbortSignal.timeout(1400),
    });
    const text = await res.text();
    if (res.ok && text.includes('<SesInfo>')) {
      const sesMatch = /<SesInfo>([^<]+)<\/SesInfo>/.exec(text);
      const tokMatch = /<TokInfo>([^<]+)<\/TokInfo>/.exec(text);
      return {
        gatewayIp,
        reachable: true,
        family: 'huawei-hilink',
        modelHint: 'Huawei HiLink Router / CPE',
        requiresLogin: false,
        cookie: sesMatch?.[1],
        sessionToken: tokMatch?.[1],
      };
    }
  } catch {
    // Continue probing other Huawei endpoints
  }

  // 2. Check Huawei HG/EG Fiber ONT (/asp/GetRandCount.asp)
  try {
    const res = await fetch(`http://${gatewayIp}/asp/GetRandCount.asp`, {
      method: 'POST',
      signal: AbortSignal.timeout(1400),
    });
    const text = await res.text();
    if (res.ok && text.trim().length > 0 && text.trim().length < 128) {
      return {
        gatewayIp,
        reachable: true,
        family: 'huawei-ont',
        modelHint: 'Huawei Fiber ONT (HG/EG Series)',
        requiresLogin: true,
        sessionToken: text.trim(),
      };
    }
  } catch {
    // Continue probing root HTML
  }

  // 3. Check root page title / headers
  try {
    const res = await fetch(`http://${gatewayIp}/`, {
      method: 'GET',
      signal: AbortSignal.timeout(1400),
    });
    const html = await res.text();
    const lower = html.toLowerCase();
    if (lower.includes('huawei') || lower.includes('hilink')) {
      const isAx = lower.includes('ax3') || lower.includes('ws5200') || lower.includes('ws7100');
      return {
        gatewayIp,
        reachable: true,
        family: isAx ? 'huawei-ax' : 'huawei-ont',
        modelHint: isAx ? 'Huawei Wi-Fi AX / WS Router' : 'Huawei Gateway Router',
        requiresLogin: true,
      };
    }
    return {
      gatewayIp,
      reachable: true,
      family: 'generic',
      modelHint: 'Local Wi-Fi Gateway',
      requiresLogin: true,
    };
  } catch {
    return {
      gatewayIp,
      reachable: false,
      family: 'unreachable',
      modelHint: 'Unreachable from current host',
      requiresLogin: true,
    };
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '512kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/router/probe', async (req, res) => {
    const rawGateways = Array.isArray(req.body?.gateways)
      ? req.body.gateways.filter((g: unknown): g is string => typeof g === 'string')
      : DEFAULT_GATEWAYS;

    const gateways = rawGateways.slice(0, 8).filter((ip: string) => isPrivateLanIpv4(ip));
    if (gateways.length === 0) {
      res.status(400).json({ error: 'No valid private LAN IPv4 addresses provided.' });
      return;
    }

    const results = await Promise.all(gateways.map((ip: string) => probeGateway(ip)));
    const detected = results.find((r) => r.reachable) ?? null;
    res.json({ detected, results });
  });

  app.post('/api/router/request', async (req, res) => {
    const gatewayIp = typeof req.body?.gatewayIp === 'string' ? req.body.gatewayIp.trim() : '';
    const targetPath = typeof req.body?.path === 'string' ? req.body.path.trim() : '/';
    const method = req.body?.method === 'POST' ? 'POST' : 'GET';
    const headers =
      req.body?.headers && typeof req.body.headers === 'object' ? req.body.headers : {};
    const body = typeof req.body?.body === 'string' ? req.body.body : undefined;

    if (!isPrivateLanIpv4(gatewayIp)) {
      res.status(400).json({ error: 'Only private LAN IPv4 router addresses are allowed.' });
      return;
    }
    if (!targetPath.startsWith('/')) {
      res.status(400).json({ error: 'Path must start with /.' });
      return;
    }

    const sanitizedHeaders: Record<string, string> = {};
    for (const [k, v] of Object.entries(headers)) {
      if (typeof v === 'string') {
        sanitizedHeaders[k] = v;
      }
    }

    try {
      const response = await fetch(`http://${gatewayIp}${targetPath}`, {
        method,
        headers: sanitizedHeaders,
        body: method === 'POST' ? body : undefined,
        signal: AbortSignal.timeout(3500),
      });
      const responseText = await response.text();
      const setCookie = response.headers.get('set-cookie') ?? '';
      const reqToken = response.headers.get('__requestverificationtoken') ?? '';

      res.json({
        ok: response.ok,
        status: response.status,
        body: responseText,
        setCookie,
        requestVerificationToken: reqToken,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Router unreachable';
      res.status(502).json({
        ok: false,
        status: 502,
        error: `Could not reach http://${gatewayIp}${targetPath}: ${message}`,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, allowedHosts: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NetLimit server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
