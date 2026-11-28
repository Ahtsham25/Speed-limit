import React, { useState } from 'react';
import { Router, Radar, KeyRound, Info, FlaskConical } from 'lucide-react';
import { COMMON_HUAWEI_GATEWAYS } from '../services/routerClient';
import type { TranslationDict } from '../i18n/translations';
import type {
  ConnectionMode,
  Language,
  RouterProbeSummary,
  RouterSystemInfo,
} from '../types/router';

interface RouterSetupViewProps {
  systemInfo: RouterSystemInfo;
  mode: ConnectionMode;
  lang: Language;
  t: TranslationDict;
  scanning: boolean;
  probeResults: RouterProbeSummary[];
  onScanGateways: (customIp?: string) => void;
  onQuickRead: (gatewayIp: string) => void;
  onLogin: (gatewayIp: string, user: string, pass: string) => void;
  onSwitchMode: (mode: ConnectionMode) => void;
}

export const RouterSetupView: React.FC<RouterSetupViewProps> = ({
  systemInfo,
  mode,
  lang,
  t,
  scanning,
  probeResults,
  onScanGateways,
  onQuickRead,
  onLogin,
  onSwitchMode,
}) => {
  const [gatewayIp, setGatewayIp] = useState(systemInfo.gatewayIp || '192.168.100.1');
  const [username, setUsername] = useState('telecomadmin');
  const [password, setPassword] = useState('');
  const isRtl = lang === 'ur';

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(gatewayIp.trim(), username.trim(), password);
  };

  return (
    <div className="space-y-6" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
            {t.routerInfoTitle}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            {t.routerInfoSub}
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800 self-start">
          <button
            type="button"
            onClick={() => onSwitchMode('live')}
            className={`min-h-[40px] px-3.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
              mode === 'live'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {t.modeLive}
          </button>
          <button
            type="button"
            onClick={() => onSwitchMode('lab')}
            className={`min-h-[40px] px-3.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              mode === 'lab'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <FlaskConical className="w-3.5 h-3.5" />
            <span>{t.modeLab}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-5">
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <KeyRound className="w-5 h-5 text-sky-600" />
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Gateway &amp; Admin Access
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onScanGateways(gatewayIp)}
              disabled={scanning}
              className="min-h-[40px] px-3 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Radar className={`w-4 h-4 ${scanning ? 'animate-spin' : ''}`} />
              <span>{t.scanGateway}</span>
            </button>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                {t.gatewayIpLabel}
              </label>
              <input
                type="text"
                value={gatewayIp}
                onChange={(e) => setGatewayIp(e.target.value)}
                placeholder="192.168.100.1"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-mono text-slate-900 dark:text-slate-100"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {COMMON_HUAWEI_GATEWAYS.map((ip) => (
                  <button
                    key={ip}
                    type="button"
                    onClick={() => setGatewayIp(ip)}
                    className={`min-h-[34px] px-2.5 rounded-lg text-xs font-mono transition-colors ${
                      gatewayIp === ip
                        ? 'bg-sky-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {ip}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  {t.routerAdminUser}
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  {t.routerAdminPass}
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <button
                type="submit"
                className="flex-1 min-h-[44px] px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium transition-colors whitespace-nowrap"
              >
                {t.loginAndSync}
              </button>
              <button
                type="button"
                onClick={() => onQuickRead(gatewayIp.trim())}
                className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                {t.quickReadNoLogin}
              </button>
            </div>
          </form>

          {probeResults.length > 0 && (
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                LAN Probe Results
              </p>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {probeResults.map((item) => (
                  <div
                    key={item.gatewayIp}
                    className="py-2 flex items-center justify-between text-xs"
                  >
                    <span className="font-mono text-slate-800 dark:text-slate-200">
                      {item.gatewayIp}
                    </span>
                    <span
                      className={
                        item.reachable
                          ? 'text-sky-700 dark:text-sky-400 font-medium'
                          : 'text-slate-400'
                      }
                    >
                      {item.reachable ? item.modelHint : 'Unreachable'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        <div className="space-y-6">
          <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
              <Router className="w-5 h-5 text-sky-600" />
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Hardware &amp; WAN Properties
              </h2>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">Model</dt>
                <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                  {systemInfo.modelName}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">Gateway IP</dt>
                <dd className="mt-0.5 font-mono text-slate-900 dark:text-slate-100">
                  {systemInfo.gatewayIp}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">Firmware</dt>
                <dd className="mt-0.5 font-mono text-xs text-slate-800 dark:text-slate-200">
                  {systemInfo.firmwareVersion}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">WAN IP</dt>
                <dd className="mt-0.5 font-mono text-xs text-slate-800 dark:text-slate-200">
                  {systemInfo.wanIp}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">DNS</dt>
                <dd className="mt-0.5 font-mono text-xs text-slate-800 dark:text-slate-200">
                  {systemInfo.primaryDns} · {systemInfo.secondaryDns}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">Uptime</dt>
                <dd className="mt-0.5 font-mono text-xs text-slate-800 dark:text-slate-200">
                  {systemInfo.uptime}
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-2xl bg-slate-100/80 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
              <div className="space-y-1.5">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {t.hardwareCompatTitle}
                </h3>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {t.hardwareCompatBody}
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
