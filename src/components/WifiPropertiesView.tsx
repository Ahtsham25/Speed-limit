import React, { useEffect, useState } from 'react';
import { Wifi, Save } from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import type { Language, WifiProperties } from '../types/router';

interface WifiPropertiesViewProps {
  wifi: WifiProperties;
  lang: Language;
  t: TranslationDict;
  onSave: (updated: WifiProperties) => void;
}

export const WifiPropertiesView: React.FC<WifiPropertiesViewProps> = ({
  wifi,
  lang,
  t,
  onSave,
}) => {
  const [form, setForm] = useState<WifiProperties>(wifi);
  const isRtl = lang === 'ur';

  useEffect(() => {
    setForm(wifi);
  }, [wifi]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6"
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
            {t.wifiTitle}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {t.wifiSub}
          </p>
        </div>
        <button
          type="submit"
          className="min-h-[44px] px-5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0"
        >
          <Save className="w-4 h-4" />
          <span>{t.saveWifiProps}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
            <Wifi className="w-5 h-5 text-sky-600" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              SSID &amp; Security
            </h2>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              {t.ssid24Label}
            </label>
            <input
              type="text"
              value={form.ssid24}
              onChange={(e) => setForm({ ...form, ssid24: e.target.value })}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              {t.ssid5Label}
            </label>
            <input
              type="text"
              value={form.ssid5}
              onChange={(e) => setForm({ ...form, ssid5: e.target.value })}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              {t.securityLabel}
            </label>
            <select
              value={form.securityMode}
              onChange={(e) =>
                setForm({
                  ...form,
                  securityMode: e.target.value as WifiProperties['securityMode'],
                })
              }
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
            >
              <option value="WPA2-PSK">WPA2-PSK (AES)</option>
              <option value="WPA2/WPA3-PSK">WPA2 / WPA3 Mixed</option>
              <option value="WPA3-SAE">WPA3-SAE</option>
            </select>
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
              {t.hideSsidLabel}
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={form.hideSsid}
              onClick={() => setForm({ ...form, hideSsid: !form.hideSsid })}
              className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${
                form.hideSsid ? 'bg-sky-600' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                  form.hideSsid ? (isRtl ? '-translate-x-6' : 'translate-x-6') : isRtl ? '-translate-x-1' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </section>

        <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Radio Channels &amp; Guest Network
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                {t.channel24Label}
              </label>
              <select
                value={form.channel24}
                onChange={(e) => setForm({ ...form, channel24: e.target.value })}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-mono text-slate-900 dark:text-slate-100"
              >
                <option value="Auto">Auto</option>
                <option value="1">1 (2412 MHz)</option>
                <option value="6">6 (2437 MHz)</option>
                <option value="11">11 (2462 MHz)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                {t.channel5Label}
              </label>
              <select
                value={form.channel5}
                onChange={(e) => setForm({ ...form, channel5: e.target.value })}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-mono text-slate-900 dark:text-slate-100"
              >
                <option value="Auto">Auto</option>
                <option value="36">36</option>
                <option value="44">44</option>
                <option value="149">149</option>
                <option value="157">157</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                {t.bandwidth5Label}
              </label>
              <select
                value={form.bandwidth5}
                onChange={(e) =>
                  setForm({
                    ...form,
                    bandwidth5: e.target.value as WifiProperties['bandwidth5'],
                  })
                }
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-mono text-slate-900 dark:text-slate-100"
              >
                <option value="20 MHz">20 MHz</option>
                <option value="40 MHz">40 MHz</option>
                <option value="80 MHz">80 MHz</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                {t.txPowerLabel}
              </label>
              <select
                value={form.txPower}
                onChange={(e) =>
                  setForm({
                    ...form,
                    txPower: e.target.value as WifiProperties['txPower'],
                  })
                }
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
              >
                <option value="High">High (100%)</option>
                <option value="Medium">Medium (60%)</option>
                <option value="Low">Low (30%)</option>
              </select>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                {t.guestWifiLabel}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={form.guestWifiEnabled}
                onClick={() =>
                  setForm({ ...form, guestWifiEnabled: !form.guestWifiEnabled })
                }
                className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${
                  form.guestWifiEnabled ? 'bg-sky-600' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                    form.guestWifiEnabled
                      ? isRtl
                        ? '-translate-x-6'
                        : 'translate-x-6'
                      : isRtl
                        ? '-translate-x-1'
                        : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {form.guestWifiEnabled && (
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  {t.guestLimitLabel}
                </label>
                <input
                  type="number"
                  min={0}
                  step={64}
                  value={form.guestLimitKbps}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      guestLimitKbps: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-mono text-slate-900 dark:text-slate-100"
                />
              </div>
            )}
          </div>
        </section>
      </div>
    </form>
  );
};
