export type Language = 'en' | 'ur';

export type RouterFamily =
  | 'huawei-hilink'
  | 'huawei-ont'
  | 'huawei-ax'
  | 'generic'
  | 'unreachable';

export type ConnectionMode = 'live' | 'lab';

export type PriorityTier = 'high' | 'standard' | 'throttled';

export interface ConnectedDevice {
  id: string;
  hostname: string;
  customName: string;
  mac: string;
  ip: string;
  interfaceType: '2.4 GHz' | '5 GHz' | 'Ethernet';
  signalDbm: number;
  currentDownKbps: number;
  currentUpKbps: number;
  downloadLimitKbps: number; // 0 = unlimited
  uploadLimitKbps: number; // 0 = unlimited
  blocked: boolean;
  priority: PriorityTier;
  connectedSince: string;
  vendorHint: string;
}

export interface WifiProperties {
  ssid24: string;
  ssid5: string;
  dualBandMerge: boolean;
  securityMode: 'WPA2-PSK' | 'WPA2/WPA3-PSK' | 'WPA3-SAE';
  channel24: string;
  channel5: string;
  bandwidth24: '20 MHz' | 'Auto (20/40 MHz)';
  bandwidth5: '20 MHz' | '40 MHz' | '80 MHz';
  txPower: 'High' | 'Medium' | 'Low';
  guestWifiEnabled: boolean;
  guestWifiSsid: string;
  guestLimitKbps: number;
  hideSsid: boolean;
}

export interface RouterSystemInfo {
  gatewayIp: string;
  family: RouterFamily;
  modelName: string;
  firmwareVersion: string;
  serialNumber: string;
  wanIp: string;
  subnetMask: string;
  primaryDns: string;
  secondaryDns: string;
  uptime: string;
  totalDownLimitMbps: number;
  qosSupported: boolean;
  authenticated: boolean;
}

export interface RouterProbeSummary {
  gatewayIp: string;
  reachable: boolean;
  family: RouterFamily;
  modelHint: string;
  requiresLogin: boolean;
  sessionToken?: string;
  cookie?: string;
}

export interface DispatchFeedback {
  ok: boolean;
  title: string;
  detail: string;
  timestamp: string;
}
