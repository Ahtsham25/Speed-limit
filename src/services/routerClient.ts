import { Capacitor, CapacitorHttp } from '@capacitor/core';
import type {
  ConnectedDevice,
  DispatchFeedback,
  RouterFamily,
  RouterProbeSummary,
  RouterSystemInfo,
  WifiProperties,
} from '../types/router';

export const COMMON_HUAWEI_GATEWAYS = [
  '192.168.100.1',
  '192.168.8.1',
  '192.168.3.1',
  '192.168.1.1',
  '192.168.0.1',
];

interface RawHttpResult {
  ok: boolean;
  status: number;
  body: string;
  setCookie?: string;
  requestVerificationToken?: string;
  error?: string;
}

interface RouterSessionState {
  gatewayIp: string;
  family: RouterFamily;
  cookie: string;
  token: string;
  authenticated: boolean;
}

const sessionState: RouterSessionState = {
  gatewayIp: '192.168.100.1',
  family: 'huawei-ont',
  cookie: '',
  token: '',
  authenticated: false,
};

function extractXmlTag(xml: string, tag: string): string {
  const regex = new RegExp(`<${tag}>([\\s\\S]*?)<\\/${tag}>`, 'i');
  const match = regex.exec(xml);
  return match ? match[1].trim() : '';
}

function extractXmlBlocks(xml: string, tag: string): string[] {
  const regex = new RegExp(`<${tag}>([\\s\\S]*?)<\\/${tag}>`, 'gi');
  const blocks: string[] = [];
  let match: RegExpExecArray | null = regex.exec(xml);
  while (match) {
    blocks.push(match[1]);
    match = regex.exec(xml);
  }
  return blocks;
}

async function sha256Hex(text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

function toBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}

async function huaweiHilinkPasswordHash(
  username: string,
  password: string,
  token: string
): Promise<string> {
  const passShaHex = await sha256Hex(password);
  const passBase64 = toBase64(passShaHex);
  const combinedHex = await sha256Hex(`${username}${passBase64}${token}`);
  return toBase64(combinedHex);
}

export async function dispatchRouterHttp(
  gatewayIp: string,
  path: string,
  method: 'GET' | 'POST' = 'GET',
  headers: Record<string, string> = {},
  body?: string
): Promise<RawHttpResult> {
  if (Capacitor.isNativePlatform()) {
    try {
      const response = await CapacitorHttp.request({
        url: `http://${gatewayIp}${path}`,
        method,
        headers,
        data: body,
        connectTimeout: 2500,
        readTimeout: 3500,
      });
      const respHeaders = response.headers ?? {};
      const cookieVal = respHeaders['Set-Cookie'] || respHeaders['set-cookie'] || '';
      const tokenVal =
        respHeaders['__RequestVerificationToken'] ||
        respHeaders['__requestverificationtoken'] ||
        '';
      const bodyStr =
        typeof response.data === 'string'
          ? response.data
          : JSON.stringify(response.data ?? '');
      return {
        ok: response.status >= 200 && response.status < 300,
        status: response.status,
        body: bodyStr,
        setCookie: cookieVal,
        requestVerificationToken: tokenVal,
      };
    } catch (err) {
      return {
        ok: false,
        status: 0,
        body: '',
        error: err instanceof Error ? err.message : 'Native HTTP error',
      };
    }
  }

  try {
    const res = await fetch('/api/router/request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gatewayIp, path, method, headers, body }),
    });
    const json = (await res.json()) as RawHttpResult;
    return json;
  } catch (err) {
    return {
      ok: false,
      status: 0,
      body: '',
      error: err instanceof Error ? err.message : 'Proxy request failed',
    };
  }
}

export async function probeGateways(
  gateways: string[] = COMMON_HUAWEI_GATEWAYS
): Promise<{ detected: RouterProbeSummary | null; results: RouterProbeSummary[] }> {
  if (Capacitor.isNativePlatform()) {
    const results: RouterProbeSummary[] = [];
    for (const ip of gateways) {
      const sesRes = await dispatchRouterHttp(ip, '/api/webserver/SesTokInfo', 'GET');
      if (sesRes.ok && sesRes.body.includes('<SesInfo>')) {
        const cookie = extractXmlTag(sesRes.body, 'SesInfo');
        const token = extractXmlTag(sesRes.body, 'TokInfo');
        const summary: RouterProbeSummary = {
          gatewayIp: ip,
          reachable: true,
          family: 'huawei-hilink',
          modelHint: 'Huawei HiLink Router / CPE',
          requiresLogin: false,
          cookie,
          sessionToken: token,
        };
        results.push(summary);
        continue;
      }

      const ontRes = await dispatchRouterHttp(ip, '/asp/GetRandCount.asp', 'POST');
      if (ontRes.ok && ontRes.body.trim().length > 0 && ontRes.body.trim().length < 128) {
        results.push({
          gatewayIp: ip,
          reachable: true,
          family: 'huawei-ont',
          modelHint: 'Huawei Fiber ONT (HG/EG Series)',
          requiresLogin: true,
          sessionToken: ontRes.body.trim(),
        });
        continue;
      }

      const rootRes = await dispatchRouterHttp(ip, '/', 'GET');
      if (rootRes.ok) {
        const lower = rootRes.body.toLowerCase();
        const isAx = lower.includes('ax3') || lower.includes('ws5200');
        results.push({
          gatewayIp: ip,
          reachable: true,
          family: isAx ? 'huawei-ax' : lower.includes('huawei') ? 'huawei-ont' : 'generic',
          modelHint: isAx
            ? 'Huawei Wi-Fi AX / WS Router'
            : lower.includes('huawei')
              ? 'Huawei Gateway Router'
              : 'Local Wi-Fi Gateway',
          requiresLogin: true,
        });
      } else {
        results.push({
          gatewayIp: ip,
          reachable: false,
          family: 'unreachable',
          modelHint: 'Unreachable',
          requiresLogin: true,
        });
      }
    }
    const detected = results.find((r) => r.reachable) ?? null;
    if (detected) {
      sessionState.gatewayIp = detected.gatewayIp;
      sessionState.family = detected.family;
      sessionState.cookie = detected.cookie ?? '';
      sessionState.token = detected.sessionToken ?? '';
    }
    return { detected, results };
  }

  const res = await fetch('/api/router/probe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ gateways }),
  });
  const data = (await res.json()) as {
    detected: RouterProbeSummary | null;
    results: RouterProbeSummary[];
  };
  if (data.detected) {
    sessionState.gatewayIp = data.detected.gatewayIp;
    sessionState.family = data.detected.family;
    sessionState.cookie = data.detected.cookie ?? '';
    sessionState.token = data.detected.sessionToken ?? '';
  }
  return data;
}

export async function loginToHuaweiRouter(
  gatewayIp: string,
  username: string,
  password: string
): Promise<DispatchFeedback> {
  const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const sesRes = await dispatchRouterHttp(gatewayIp, '/api/webserver/SesTokInfo', 'GET');

  if (sesRes.ok && sesRes.body.includes('<SesInfo>')) {
    const cookie = extractXmlTag(sesRes.body, 'SesInfo');
    const token = extractXmlTag(sesRes.body, 'TokInfo');
    const hashed = await huaweiHilinkPasswordHash(username, password, token);

    const payload = `<?xml version="1.0" encoding="UTF-8"?><request><Username>${username}</Username><Password>${hashed}</Password><password_type>4</password_type></request>`;
    const loginRes = await dispatchRouterHttp(
      gatewayIp,
      '/api/user/login',
      'POST',
      {
        Cookie: cookie,
        __RequestVerificationToken: token,
        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
      },
      payload
    );

    if (loginRes.ok && loginRes.body.includes('<response>OK</response>')) {
      sessionState.gatewayIp = gatewayIp;
      sessionState.family = 'huawei-hilink';
      sessionState.cookie = loginRes.setCookie || cookie;
      sessionState.token = loginRes.requestVerificationToken || token;
      sessionState.authenticated = true;
      return {
        ok: true,
        title: 'Authenticated with Huawei HiLink Router',
        detail: `Session established on ${gatewayIp}.`,
        timestamp: now,
      };
    }

    return {
      ok: false,
      title: 'Huawei HiLink Login Rejected',
      detail: `Router responded with status ${loginRes.status}. Verify admin credentials.`,
      timestamp: now,
    };
  }

  // Fallback for Huawei Fiber ONT (/asp/GetRandCount.asp + /login.cgi)
  const randRes = await dispatchRouterHttp(gatewayIp, '/asp/GetRandCount.asp', 'POST');
  if (randRes.ok && randRes.body.trim().length > 0) {
    const token = randRes.body.trim();
    const encodedPass = toBase64(password);
    const body = `UserName=${encodeURIComponent(username)}&PassWord=${encodeURIComponent(encodedPass)}&x.X_HW_Token=${encodeURIComponent(token)}`;
    const ontLogin = await dispatchRouterHttp(
      gatewayIp,
      '/login.cgi',
      'POST',
      {
        'Content-Type': 'application/x-www-form-urlencoded',
        Cookie: 'Cookie=body:Language:english:id=-1',
      },
      body
    );

    if (ontLogin.ok && !ontLogin.body.toLowerCase().includes('fail')) {
      sessionState.gatewayIp = gatewayIp;
      sessionState.family = 'huawei-ont';
      sessionState.cookie = ontLogin.setCookie || '';
      sessionState.token = token;
      sessionState.authenticated = true;
      return {
        ok: true,
        title: 'Connected to Huawei Fiber ONT',
        detail: `WebUI session opened on ${gatewayIp}.`,
        timestamp: now,
      };
    }

    return {
      ok: false,
      title: 'ONT Login Check Failed',
      detail: `Gateway ${gatewayIp} did not confirm login (${ontLogin.status}). Check admin password or ISP WebUI lock.`,
      timestamp: now,
    };
  }

  return {
    ok: false,
    title: 'Gateway Unreachable',
    detail: `Could not reach ${gatewayIp}. Connect your phone to the router Wi-Fi or use Simulated Huawei Lab.`,
    timestamp: now,
  };
}

export async function readRouterSnapshot(
  gatewayIp: string
): Promise<{
  ok: boolean;
  system?: Partial<RouterSystemInfo>;
  wifi?: Partial<WifiProperties>;
  devices?: ConnectedDevice[];
  message: string;
}> {
  const authHeaders: Record<string, string> = {};
  if (sessionState.cookie) authHeaders.Cookie = sessionState.cookie;
  if (sessionState.token) authHeaders.__RequestVerificationToken = sessionState.token;

  const [infoRes, wlanRes, hostsRes] = await Promise.all([
    dispatchRouterHttp(gatewayIp, '/api/device/information', 'GET', authHeaders),
    dispatchRouterHttp(gatewayIp, '/api/wlan/basic-settings', 'GET', authHeaders),
    dispatchRouterHttp(gatewayIp, '/api/wlan/host-list', 'GET', authHeaders),
  ]);

  if (!infoRes.ok && !wlanRes.ok && !hostsRes.ok) {
    return {
      ok: false,
      message: `No public HiLink endpoints readable on ${gatewayIp}. Login or switch to Simulated Lab.`,
    };
  }

  const system: Partial<RouterSystemInfo> = {
    gatewayIp,
    modelName: extractXmlTag(infoRes.body, 'DeviceName') || 'Huawei Router',
    firmwareVersion: extractXmlTag(infoRes.body, 'SoftwareVersion') || 'Unknown',
    serialNumber: extractXmlTag(infoRes.body, 'SerialNumber') || 'Protected',
    wanIp: extractXmlTag(infoRes.body, 'WanIPAddress') || 'Auto',
  };

  const wifi: Partial<WifiProperties> = {};
  const ssid = extractXmlTag(wlanRes.body, 'WifiSsid');
  if (ssid) wifi.ssid24 = ssid;
  const ch = extractXmlTag(wlanRes.body, 'WifiChannel');
  if (ch) wifi.channel24 = ch;

  const hostBlocks = extractXmlBlocks(hostsRes.body, 'Host');
  const devices: ConnectedDevice[] = hostBlocks.map((block, index) => {
    const mac = extractXmlTag(block, 'MacAddress') || `00:00:00:00:00:0${index}`;
    const hostname = extractXmlTag(block, 'HostName') || `WiFi-Device-${index + 1}`;
    const ip = extractXmlTag(block, 'IpAddress') || gatewayIp.replace(/\.\d+$/, `.${10 + index}`);
    return {
      id: `live-${mac}`,
      hostname,
      customName: hostname,
      mac,
      ip,
      interfaceType: '2.4 GHz',
      signalDbm: -55,
      currentDownKbps: 0,
      currentUpKbps: 0,
      downloadLimitKbps: 0,
      uploadLimitKbps: 0,
      blocked: false,
      priority: 'standard',
      connectedSince: 'Active',
      vendorHint: extractXmlTag(block, 'AssociatedSsid') || 'Wi-Fi Client',
    };
  });

  return {
    ok: true,
    system,
    wifi,
    devices: devices.length > 0 ? devices : undefined,
    message: `Synced live properties from ${gatewayIp}.`,
  };
}

export async function pushDeviceSpeedLimitToRouter(
  gatewayIp: string,
  device: ConnectedDevice
): Promise<DispatchFeedback> {
  const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const headers: Record<string, string> = {
    'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
  };
  if (sessionState.cookie) headers.Cookie = sessionState.cookie;
  if (sessionState.token) headers.__RequestVerificationToken = sessionState.token;

  // Attempt Huawei QoS MAC rate-limit payload
  const qosXml = `<?xml version="1.0" encoding="UTF-8"?><request><MacAddress>${device.mac}</MacAddress><DownRateLimit>${device.downloadLimitKbps}</DownRateLimit><UpRateLimit>${device.uploadLimitKbps}</UpRateLimit><Enable>${device.blocked ? 0 : 1}</Enable></request>`;
  const res = await dispatchRouterHttp(gatewayIp, '/api/qos/settings', 'POST', headers, qosXml);

  if (res.ok && !res.body.includes('<error>')) {
    return {
      ok: true,
      title: `Rule Applied on ${gatewayIp}`,
      detail: `${device.customName || device.hostname} set to ${
        device.blocked
          ? 'Blocked'
          : device.downloadLimitKbps === 0
            ? 'Unlimited'
            : `${device.downloadLimitKbps} KB/s`
      }.`,
      timestamp: now,
    };
  }

  return {
    ok: false,
    title: 'Router Firmware Rejected QoS API',
    detail: `Saved locally (${device.downloadLimitKbps || 'Unlimited'} KB/s), but ${gatewayIp} returned HTTP ${res.status || 'unreachable'}. Your Huawei firmware may lock per-device KB/s QoS.`,
    timestamp: now,
  };
}
