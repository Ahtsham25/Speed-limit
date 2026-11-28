import type { Language } from '../types/router';

export interface TranslationDict {
  appName: string;
  navDevices: string;
  navWifi: string;
  navRouter: string;
  navApk: string;
  connectRouter: string;
  scanGateway: string;
  modeLive: string;
  modeLab: string;
  switchToLab: string;
  connectedDevicesTitle: string;
  connectedDevicesSub: string;
  searchDevicesPlaceholder: string;
  filterAll: string;
  filterLimited: string;
  filterBlocked: string;
  unlimited: string;
  blocked: string;
  downLimit: string;
  upLimit: string;
  liveRate: string;
  tapToControl: string;
  deviceControlTitle: string;
  deviceAliasLabel: string;
  quickPresets: string;
  downloadCapKbps: string;
  uploadCapKbps: string;
  priorityLabel: string;
  priorityHigh: string;
  priorityStandard: string;
  priorityThrottled: string;
  blockDeviceToggle: string;
  blockDeviceDesc: string;
  applyLimit: string;
  resetUnlimited: string;
  close: string;
  wifiTitle: string;
  wifiSub: string;
  saveWifiProps: string;
  ssid24Label: string;
  ssid5Label: string;
  securityLabel: string;
  channel24Label: string;
  channel5Label: string;
  bandwidth5Label: string;
  txPowerLabel: string;
  guestWifiLabel: string;
  guestLimitLabel: string;
  hideSsidLabel: string;
  routerInfoTitle: string;
  routerInfoSub: string;
  gatewayIpLabel: string;
  routerAdminUser: string;
  routerAdminPass: string;
  loginAndSync: string;
  quickReadNoLogin: string;
  hardwareCompatTitle: string;
  hardwareCompatBody: string;
  apkBuildTitle: string;
  apkBuildSub: string;
  apkStepsTitle: string;
  noDevicesFound: string;
  kbpsUnit: string;
  mbpsApprox: string;
  totalDevices: string;
  cappedDevices: string;
  blockedDevices: string;
  activeGateway: string;
}

export const TRANSLATIONS: Record<Language, TranslationDict> = {
  en: {
    appName: 'NetLimit',
    navDevices: 'Devices',
    navWifi: 'Wi-Fi',
    navRouter: 'Router',
    navApk: 'APK Build',
    connectRouter: 'Router Setup',
    scanGateway: 'Scan Wi-Fi',
    modeLive: 'Live Router',
    modeLab: 'Simulated Huawei Lab',
    switchToLab: 'Use Lab Mode',
    connectedDevicesTitle: 'Connected Devices',
    connectedDevicesSub: 'Tap any mobile or laptop to set exact KB/s download and upload limits.',
    searchDevicesPlaceholder: 'Search by device name, IP, or MAC...',
    filterAll: 'All',
    filterLimited: 'Speed Limited',
    filterBlocked: 'Blocked',
    unlimited: 'Unlimited',
    blocked: 'Blocked',
    downLimit: 'Down Cap',
    upLimit: 'Up Cap',
    liveRate: 'Live',
    tapToControl: 'Adjust Speed',
    deviceControlTitle: 'Device Speed Control',
    deviceAliasLabel: 'Device Nickname',
    quickPresets: 'Quick Speed Presets',
    downloadCapKbps: 'Download Limit (KB/s)',
    uploadCapKbps: 'Upload Limit (KB/s)',
    priorityLabel: 'Traffic Priority',
    priorityHigh: 'High (Calls / Gaming)',
    priorityStandard: 'Standard',
    priorityThrottled: 'Low (Background)',
    blockDeviceToggle: 'Pause / Block Wi-Fi Access',
    blockDeviceDesc: 'Disconnects this MAC address from using the router internet.',
    applyLimit: 'Apply Speed Limit',
    resetUnlimited: 'Remove Limit',
    close: 'Cancel',
    wifiTitle: 'Wi-Fi & Radio Properties',
    wifiSub: 'Inspect and configure SSID, security, channels, bandwidth, and guest limits.',
    saveWifiProps: 'Save Wi-Fi Properties',
    ssid24Label: '2.4 GHz Wi-Fi Name (SSID)',
    ssid5Label: '5 GHz Wi-Fi Name (SSID)',
    securityLabel: 'Encryption Mode',
    channel24Label: '2.4 GHz Channel',
    channel5Label: '5 GHz Channel',
    bandwidth5Label: '5 GHz Channel Width',
    txPowerLabel: 'Transmit Power',
    guestWifiLabel: 'Enable Guest Wi-Fi',
    guestLimitLabel: 'Guest Network Limit (KB/s)',
    hideSsidLabel: 'Hide SSID Broadcast',
    routerInfoTitle: 'Huawei Router Connection',
    routerInfoSub: 'Auto-detect your Wi-Fi gateway, inspect properties without login, or sign in as Admin to push QoS speed rules.',
    gatewayIpLabel: 'Router Gateway IP',
    routerAdminUser: 'Admin Username',
    routerAdminPass: 'Admin Password',
    loginAndSync: 'Login & Sync Router',
    quickReadNoLogin: 'Read Properties (No Login)',
    hardwareCompatTitle: 'Huawei Firmware & Speed-Limit Reality',
    hardwareCompatBody:
      'Unlike Tenda routers, many ISP-locked Huawei fiber ONTs (HG8245H, HG8145V5, EG8145V5) disable per-device KB/s QoS APIs in firmware. When connected on Android Wi-Fi, NetLimit reads exposed router properties directly over LAN HTTP and sends QoS / MAC-filter commands to supported Huawei HiLink, AX/WS, and unlocked ONT APIs. If your ISP firmware blocks QoS endpoints, NetLimit notifies you and keeps MAC blocking and router portal access ready.',
    apkBuildTitle: 'Android APK & GitHub Actions Workflow',
    apkBuildSub: 'Ready for zero-error cloud compilation with Node.js 22, Java 21, and Capacitor 8.',
    apkStepsTitle: 'How to Build & Download Your APK',
    noDevicesFound: 'No matching devices found on this filter.',
    kbpsUnit: 'KB/s',
    mbpsApprox: 'Mbps',
    totalDevices: 'Connected',
    cappedDevices: 'Capped',
    blockedDevices: 'Blocked',
    activeGateway: 'Gateway',
  },
  ur: {
    appName: 'NetLimit',
    navDevices: 'ڈیوائسز',
    navWifi: 'وائی فائی',
    navRouter: 'راؤٹر',
    navApk: 'APK بلڈ',
    connectRouter: 'راؤٹر سیٹ اپ',
    scanGateway: 'وائی فائی اسکین',
    modeLive: 'لائیو راؤٹر',
    modeLab: 'ہواوے ڈیمو لیب',
    switchToLab: 'ڈیمو لیب چلائیں',
    connectedDevicesTitle: 'کنیکٹڈ موبائل اور ڈیوائسز',
    connectedDevicesSub: 'کسی بھی موبائل پر ٹیپ کریں اور ٹینڈا راؤٹر کی طرح KB/s میں سپیڈ لیمٹ سیٹ کریں۔',
    searchDevicesPlaceholder: 'نام، IP یا MAC ایڈریس سے تلاش کریں...',
    filterAll: 'تمام',
    filterLimited: 'سپیڈ لیمٹ',
    filterBlocked: 'بلاک شدہ',
    unlimited: 'لامحدود',
    blocked: 'بلاک',
    downLimit: 'ڈاؤن لوڈ لیمٹ',
    upLimit: 'اپ لوڈ لیمٹ',
    liveRate: 'موجودہ سپیڈ',
    tapToControl: 'سپیڈ کنٹرول',
    deviceControlTitle: 'موبائل سپیڈ لیمٹ کنٹرول',
    deviceAliasLabel: 'موبائل کا نام (نک نیم)',
    quickPresets: 'فوری سپیڈ پری سیٹس',
    downloadCapKbps: 'ڈاؤن لوڈ سپیڈ لیمٹ (KB/s)',
    uploadCapKbps: 'اپ لوڈ سپیڈ لیمٹ (KB/s)',
    priorityLabel: 'ٹریفک ترجیح',
    priorityHigh: 'ہائی (کالز / گیمنگ)',
    priorityStandard: 'نارمل',
    priorityThrottled: 'کم (بیک گراؤنڈ)',
    blockDeviceToggle: 'وائی فائی انٹرنیٹ بند / بلاک کریں',
    blockDeviceDesc: 'اس MAC ایڈریس کو راؤٹر کے انٹرنیٹ سے فوری روک دیتا ہے۔',
    applyLimit: 'سپیڈ لیمٹ لاگو کریں',
    resetUnlimited: 'لیمٹ ختم کریں',
    close: 'بند کریں',
    wifiTitle: 'وائی فائی اور راؤٹر پراپرٹیز',
    wifiSub: 'راؤٹر کا نام، سیکیورٹی، چینل، بینڈوڈتھ اور گیسٹ وائی فائی سیٹنگز دیکھیں اور بدلیں۔',
    saveWifiProps: 'وائی فائی سیٹنگز محفوظ کریں',
    ssid24Label: '2.4 GHz وائی فائی نام (SSID)',
    ssid5Label: '5 GHz وائی فائی نام (SSID)',
    securityLabel: 'سیکیورٹی موڈ',
    channel24Label: '2.4 GHz چینل',
    channel5Label: '5 GHz چینل',
    bandwidth5Label: '5 GHz چینل چوڑائی',
    txPowerLabel: 'سگنل پاور',
    guestWifiLabel: 'گیسٹ وائی فائی آن کریں',
    guestLimitLabel: 'گیسٹ نیٹ ورک سپیڈ لیمٹ (KB/s)',
    hideSsidLabel: 'وائی فائی نام (SSID) چھپائیں',
    routerInfoTitle: 'ہواوے راؤٹر کنکشن',
    routerInfoSub: 'کنیکٹڈ وائی فائی گیٹ وے خودکار تلاش کریں، بغیر لاگ ان پراپرٹیز دیکھیں یا ایڈمن لاگ ان سے سپیڈ کنٹرول کریں۔',
    gatewayIpLabel: 'راؤٹر گیٹ وے IP',
    routerAdminUser: 'ایڈمن یوزرنیم',
    routerAdminPass: 'ایڈمن پاسورڈ',
    loginAndSync: 'لاگ ان اور سنک کریں',
    quickReadNoLogin: 'بغیر لاگ ان پراپرٹیز دیکھیں',
    hardwareCompatTitle: 'ہواوے راؤٹر اور سپیڈ لیمٹ کی حقیقت',
    hardwareCompatBody:
      'ٹینڈا راؤٹرز کے برعکس کئی ISP لاکڈ ہواوے فائبر راؤٹرز (جیسے HG8245H، HG8145V5) میں فرم ویئر کی طرف سے فی ڈیوائس KB/s سپیڈ لیمٹ بند ہوتی ہے۔ یہ Android APK آپ کے لوکل Wi-Fi پر براہِ راست راؤٹر سے جڑ کر دستیاب پراپرٹیز پڑھتی ہے اور سپورٹڈ ہواوے HiLink / AX / ان لاکڈ ONT ماڈلز پر QoS اور MAC بلاک کمانڈز بھیجتی ہے۔',
    apkBuildTitle: 'اینڈرائڈ APK اور GitHub Actions ورک فلو',
    apkBuildSub: 'Node.js 22، Java 21 اور Capacitor 8 کے ساتھ بغیر ایرر خودکار APK بلڈ کے لیے تیار۔',
    apkStepsTitle: 'GitHub پر APK بنانے کا طریقہ',
    noDevicesFound: 'اس فلٹر میں کوئی ڈیوائس نہیں ملی۔',
    kbpsUnit: 'KB/s',
    mbpsApprox: 'Mbps',
    totalDevices: 'کنیکٹڈ',
    cappedDevices: 'لیمٹ لگی',
    blockedDevices: 'بلاک',
    activeGateway: 'گیٹ وے',
  },
};
