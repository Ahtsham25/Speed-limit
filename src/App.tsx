import React, { useEffect, useMemo, useState } from 'react';
import {
  Smartphone,
  Wifi,
  Router as RouterIcon,
  FileCode2,
  Search,
  ChevronRight,
  Gauge,
  ShieldBan,
  Infinity as InfinityIcon,
  Radar,
  CheckCircle2,
  AlertCircle,
  X,
  ArrowDown,
  ArrowUp,
} from 'lucide-react';
import { ApkWorkflowView } from './components/ApkWorkflowView';
import { DeviceLimitSheet } from './components/DeviceLimitSheet';
import { RouterSetupView } from './components/RouterSetupView';
import { WifiPropertiesView } from './components/WifiPropertiesView';
import {
  LAB_DEVICES,
  LAB_SYSTEM_INFO,
  LAB_WIFI_PROPERTIES,
} from './data/labRouter';
import { TRANSLATIONS } from './i18n/translations';
import {
  loginToHuaweiRouter,
  probeGateways,
  pushDeviceSpeedLimitToRouter,
  readRouterSnapshot,
} from './services/routerClient';
import type {
  ConnectedDevice,
  ConnectionMode,
  DispatchFeedback,
  Language,
  RouterProbeSummary,
  RouterSystemInfo,
  WifiProperties,
} from './types/router';

type ActiveTab = 'devices' | 'wifi' | 'router' | 'apk';
type DeviceFilter = 'all' | 'limited' | 'blocked';

const STORAGE_KEY_DEVICES = 'netlimit_devices_v1';
const STORAGE_KEY_WIFI = 'netlimit_wifi_v1';
const STORAGE_KEY_LANG = 'netlimit_lang_v1';

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_LANG);
    return saved === 'ur' ? 'ur' : 'en';
  });
  const [activeTab, setActiveTab] = useState<ActiveTab>('devices');
  const [mode, setMode] = useState<ConnectionMode>('lab');
  const [devices, setDevices] = useState<ConnectedDevice[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_DEVICES);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore storage parse failure
    }
    return LAB_DEVICES;
  });
  const [wifiProps, setWifiProps] = useState<WifiProperties>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_WIFI);
      if (saved) return { ...LAB_WIFI_PROPERTIES, ...JSON.parse(saved) };
    } catch {
      // Ignore storage parse failure
    }
    return LAB_WIFI_PROPERTIES;
  });
  const [systemInfo, setSystemInfo] = useState<RouterSystemInfo>(LAB_SYSTEM_INFO);
  const [searchQuery, setSearchQuery] = useState('');
  const [deviceFilter, setDeviceFilter] = useState<DeviceFilter>('all');
  const [selectedDevice, setSelectedDevice] = useState<ConnectedDevice | null>(null);
  const [scanning, setScanning] = useState(false);
  const [probeResults, setProbeResults] = useState<RouterProbeSummary[]>([]);
  const [feedback, setFeedback] = useState<DispatchFeedback | null>(null);

  const t = TRANSLATIONS[lang];
  const isRtl = lang === 'ur';

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_LANG, lang);
  }, [lang]);

  useEffect(() => {
    if (mode === 'lab') {
      localStorage.setItem(STORAGE_KEY_DEVICES, JSON.stringify(devices));
    }
  }, [devices, mode]);

  useEffect(() => {
    if (mode === 'lab') {
      localStorage.setItem(STORAGE_KEY_WIFI, JSON.stringify(wifiProps));
    }
  }, [wifiProps, mode]);

  const filteredDevices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return devices.filter((dev) => {
      if (deviceFilter === 'limited' && (dev.downloadLimitKbps <= 0 || dev.blocked)) {
        return false;
      }
      if (deviceFilter === 'blocked' && !dev.blocked) {
        return false;
      }
      if (!q) return true;
      return (
        dev.customName.toLowerCase().includes(q) ||
        dev.hostname.toLowerCase().includes(q) ||
        dev.ip.toLowerCase().includes(q) ||
        dev.mac.toLowerCase().includes(q)
      );
    });
  }, [devices, deviceFilter, searchQuery]);

  const stats = useMemo(() => {
    const capped = devices.filter((d) => !d.blocked && d.downloadLimitKbps > 0).length;
    const blocked = devices.filter((d) => d.blocked).length;
    return {
      total: devices.length,
      capped,
      blocked,
    };
  }, [devices]);

  const handleScanGateways = async (customIp?: string) => {
    setScanning(true);
    try {
      const targets = customIp
        ? [customIp, '192.168.100.1', '192.168.8.1', '192.168.3.1', '192.168.1.1']
        : undefined;
      const uniqueTargets = targets ? Array.from(new Set(targets)) : undefined;
      const res = await probeGateways(uniqueTargets);
      setProbeResults(res.results);
      const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      if (res.detected) {
        setMode('live');
        setSystemInfo((prev) => ({
          ...prev,
          gatewayIp: res.detected!.gatewayIp,
          family: res.detected!.family,
          modelName: res.detected!.modelHint,
        }));
        const snapshot = await readRouterSnapshot(res.detected.gatewayIp);
        if (snapshot.ok) {
          if (snapshot.system) {
            setSystemInfo((prev) => ({ ...prev, ...snapshot.system }));
          }
          if (snapshot.wifi) {
            setWifiProps((prev) => ({ ...prev, ...snapshot.wifi }));
          }
          if (snapshot.devices) {
            setDevices(snapshot.devices);
          }
        }
        setFeedback({
          ok: true,
          title: `Gateway Found: ${res.detected.gatewayIp}`,
          detail: snapshot.ok
            ? snapshot.message
            : `${res.detected.modelHint} detected. Sign in on Router tab to read/apply QoS limits.`,
          timestamp: now,
        });
      } else {
        setFeedback({
          ok: false,
          title: 'No Physical Huawei Gateway Reachable Here',
          detail:
            'Connect your Android phone to the Huawei Wi-Fi network, or continue using Simulated Huawei Lab to configure and test speed limits.',
          timestamp: now,
        });
      }
    } finally {
      setScanning(false);
    }
  };

  const handleQuickRead = async (gatewayIp: string) => {
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const snapshot = await readRouterSnapshot(gatewayIp);
    if (snapshot.ok) {
      setMode('live');
      if (snapshot.system) setSystemInfo((prev) => ({ ...prev, ...snapshot.system }));
      if (snapshot.wifi) setWifiProps((prev) => ({ ...prev, ...snapshot.wifi }));
      if (snapshot.devices) setDevices(snapshot.devices);
      setFeedback({
        ok: true,
        title: `Read Properties from ${gatewayIp}`,
        detail: snapshot.message,
        timestamp: now,
      });
    } else {
      setFeedback({
        ok: false,
        title: `Could Not Read ${gatewayIp} Without Login`,
        detail: snapshot.message,
        timestamp: now,
      });
    }
  };

  const handleLogin = async (gatewayIp: string, user: string, pass: string) => {
    const res = await loginToHuaweiRouter(gatewayIp, user, pass);
    if (res.ok) {
      setMode('live');
      setSystemInfo((prev) => ({ ...prev, gatewayIp, authenticated: true }));
      const snapshot = await readRouterSnapshot(gatewayIp);
      if (snapshot.ok) {
        if (snapshot.system) setSystemInfo((prev) => ({ ...prev, ...snapshot.system }));
        if (snapshot.wifi) setWifiProps((prev) => ({ ...prev, ...snapshot.wifi }));
        if (snapshot.devices) setDevices(snapshot.devices);
      }
    }
    setFeedback(res);
  };

  const handleSaveDeviceLimit = async (updated: ConnectedDevice) => {
    setDevices((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
    setSelectedDevice(null);
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    if (mode === 'live') {
      const dispatch = await pushDeviceSpeedLimitToRouter(systemInfo.gatewayIp, updated);
      setFeedback(dispatch);
    } else {
      setFeedback({
        ok: true,
        title: `${updated.customName} Updated`,
        detail: updated.blocked
          ? 'Wi-Fi access blocked in Simulated Lab.'
          : updated.downloadLimitKbps === 0
            ? 'Speed limit removed (Unlimited).'
            : `Download cap set to ${updated.downloadLimitKbps} KB/s · Upload cap ${updated.uploadLimitKbps} KB/s.`,
        timestamp: now,
      });
    }
  };

  const handleSaveWifi = (updated: WifiProperties) => {
    setWifiProps(updated);
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setFeedback({
      ok: true,
      title: 'Wi-Fi Properties Saved',
      detail: `${updated.ssid24} · Ch ${updated.channel24} · ${updated.securityMode}`,
      timestamp: now,
    });
  };

  const handleSwitchMode = (nextMode: ConnectionMode) => {
    setMode(nextMode);
    if (nextMode === 'lab') {
      setSystemInfo(LAB_SYSTEM_INFO);
      setDevices(LAB_DEVICES);
      setWifiProps(LAB_WIFI_PROPERTIES);
    }
  };

  const navItems: Array<{ id: ActiveTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'devices', label: t.navDevices, icon: Smartphone },
    { id: 'wifi', label: t.navWifi, icon: Wifi },
    { id: 'router', label: t.navRouter, icon: RouterIcon },
    { id: 'apk', label: t.navApk, icon: FileCode2 },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-20 md:pb-10">
      {/* Top Bar Contract: Zone 1 Brand — Zone 2 Nav Links — Zone 3 Primary Action */}
      <header className="sticky top-0 z-30 h-14 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 pt-safe">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('devices');
            }}
            className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0"
          >
            {t.appName}
          </a>

          <nav
            className="hidden md:flex items-center gap-6"
            aria-label="Primary Navigation"
          >
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    active
                      ? 'text-sky-700 dark:text-sky-400 border-sky-600'
                      : 'text-slate-600 dark:text-slate-400 border-transparent hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => handleScanGateways()}
              disabled={scanning}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
            >
              <Radar className={`w-4 h-4 ${scanning ? 'animate-spin' : ''}`} />
              <span>{t.scanGateway}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 space-y-6">
        {/* Workspace Utility Toolbar (language + live/lab switch) */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800"
          dir={isRtl ? 'rtl' : 'ltr'}
        >
          <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
            <span className="font-medium text-slate-900 dark:text-slate-100">
              {systemInfo.modelName}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{systemInfo.gatewayIp}</span>
            <span aria-hidden="true">·</span>
            <span>{mode === 'live' ? t.modeLive : t.modeLab}</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-200/70 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`min-h-[34px] px-2.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  lang === 'en'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLang('ur')}
                className={`min-h-[34px] px-2.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  lang === 'ur'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                اردو
              </button>
            </div>
          </div>
        </div>

        {/* Action Feedback Banner */}
        {feedback && (
          <div
            className={`rounded-2xl border p-4 flex items-start justify-between gap-3 ${
              feedback.ok
                ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                : 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/60'
            }`}
            dir={isRtl ? 'rtl' : 'ltr'}
          >
            <div className="flex items-start gap-3">
              {feedback.ok ? (
                <CheckCircle2 className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              )}
              <div className="space-y-0.5">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {feedback.title}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {feedback.detail}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              aria-label={t.close}
              className="min-h-[40px] min-w-[40px] -m-1.5 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {activeTab === 'devices' && (
          <div className="space-y-6" dir={isRtl ? 'rtl' : 'ltr'}>
            {/* Summary Metrics Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">{t.totalDevices}</p>
                <p className="mt-1 text-2xl font-bold font-mono text-slate-900 dark:text-slate-100">
                  {stats.total}
                </p>
              </div>
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">{t.cappedDevices}</p>
                <p className="mt-1 text-2xl font-bold font-mono text-sky-700 dark:text-sky-400">
                  {stats.capped}
                </p>
              </div>
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">{t.blockedDevices}</p>
                <p className="mt-1 text-2xl font-bold font-mono text-red-600 dark:text-red-400">
                  {stats.blocked}
                </p>
              </div>
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">{t.activeGateway}</p>
                <p className="mt-1 text-lg sm:text-xl font-bold font-mono text-slate-900 dark:text-slate-100 truncate">
                  {systemInfo.gatewayIp}
                </p>
              </div>
            </div>

            {/* Section Header + Filter + Search */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                  {t.connectedDevicesTitle}
                </h1>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  {t.connectedDevicesSub}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 left-3.5 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.searchDevicesPlaceholder}
                    className="w-full sm:w-64 min-h-[44px] pl-10 pr-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-600"
                  />
                </div>

                <div className="inline-flex items-center p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800 self-start sm:self-auto">
                  {(
                    [
                      { id: 'all', label: t.filterAll },
                      { id: 'limited', label: t.filterLimited },
                      { id: 'blocked', label: t.filterBlocked },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setDeviceFilter(tab.id)}
                      className={`min-h-[38px] px-3 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                        deviceFilter === tab.id
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Connected Devices Grid / Touch Rows */}
            {filteredDevices.length === 0 ? (
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                {t.noDevicesFound}
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {filteredDevices.map((dev) => {
                  const isCapped = !dev.blocked && dev.downloadLimitKbps > 0;
                  return (
                    <button
                      key={dev.id}
                      type="button"
                      onClick={() => setSelectedDevice(dev)}
                      className="w-full text-left rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-sky-400 dark:hover:border-sky-700 p-4 sm:p-5 transition-colors flex items-center justify-between gap-4 min-h-[84px]"
                    >
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex items-center gap-2">
                          <span className="text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
                            {dev.customName || dev.hostname}
                          </span>
                          <span className="text-xs text-slate-400 truncate hidden sm:inline">
                            {dev.vendorHint}
                          </span>
                        </div>

                        {/* Zero-pill unboxed metadata row */}
                        <p className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                          {dev.ip} · {dev.mac} · {dev.interfaceType} · {dev.signalDbm} dBm
                        </p>

                        <div className="flex items-center gap-3 text-xs font-mono text-slate-600 dark:text-slate-300 pt-0.5">
                          <span className="inline-flex items-center gap-1">
                            <ArrowDown className="w-3.5 h-3.5 text-sky-600" />
                            {dev.currentDownKbps} KB/s
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <ArrowUp className="w-3.5 h-3.5 text-slate-400" />
                            {dev.currentUpKbps} KB/s
                          </span>
                          <span className="text-slate-400">· {dev.connectedSince}</span>
                        </div>
                      </div>

                      <div className="shrink-0 flex items-center gap-3">
                        <div className="text-right">
                          {dev.blocked ? (
                            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
                              <ShieldBan className="w-4 h-4" />
                              <span>{t.blocked}</span>
                            </div>
                          ) : isCapped ? (
                            <div>
                              <div className="inline-flex items-center gap-1 text-sm font-bold font-mono text-sky-700 dark:text-sky-400">
                                <Gauge className="w-4 h-4" />
                                <span>{dev.downloadLimitKbps} KB/s</span>
                              </div>
                              <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                                ↑ {dev.uploadLimitKbps || '∞'} KB/s
                              </p>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300">
                              <InfinityIcon className="w-4 h-4 text-slate-400" />
                              <span>{t.unlimited}</span>
                            </div>
                          )}
                        </div>
                        <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'wifi' && (
          <WifiPropertiesView
            wifi={wifiProps}
            lang={lang}
            t={t}
            onSave={handleSaveWifi}
          />
        )}

        {activeTab === 'router' && (
          <RouterSetupView
            systemInfo={systemInfo}
            mode={mode}
            lang={lang}
            t={t}
            scanning={scanning}
            probeResults={probeResults}
            onScanGateways={handleScanGateways}
            onQuickRead={handleQuickRead}
            onLogin={handleLogin}
            onSwitchMode={handleSwitchMode}
          />
        )}

        {activeTab === 'apk' && <ApkWorkflowView lang={lang} t={t} />}
      </main>

      {/* Mobile Bottom Navigation Bar (4 thumb-zone tabs, <= 15% sticky height) */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-safe"
        aria-label="Mobile Navigation"
      >
        <div className="grid grid-cols-4 h-16 items-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`min-h-[44px] flex flex-col items-center justify-center transition-colors ${
                  active
                    ? 'text-sky-600 dark:text-sky-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[11px] font-medium tracking-tight mt-1 whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      <DeviceLimitSheet
        device={selectedDevice}
        lang={lang}
        t={t}
        onClose={() => setSelectedDevice(null)}
        onSave={handleSaveDeviceLimit}
      />
    </div>
  );
}
