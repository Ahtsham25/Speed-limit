import React, { useEffect, useState } from 'react';
import { ShieldBan, X, Gauge, Check } from 'lucide-react';
import { SPEED_PRESETS_KBPS } from '../data/labRouter';
import type { TranslationDict } from '../i18n/translations';
import type { ConnectedDevice, Language, PriorityTier } from '../types/router';

interface DeviceLimitSheetProps {
  device: ConnectedDevice | null;
  lang: Language;
  t: TranslationDict;
  onClose: () => void;
  onSave: (updated: ConnectedDevice) => void;
}

function formatMbps(kbps: number): string {
  if (kbps <= 0) return '∞';
  const mbps = (kbps * 8) / 1000;
  return `${mbps.toFixed(2)} Mbps`;
}

export const DeviceLimitSheet: React.FC<DeviceLimitSheetProps> = ({
  device,
  lang,
  t,
  onClose,
  onSave,
}) => {
  const [customName, setCustomName] = useState('');
  const [downKbps, setDownKbps] = useState(0);
  const [upKbps, setUpKbps] = useState(0);
  const [priority, setPriority] = useState<PriorityTier>('standard');
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    if (device) {
      setCustomName(device.customName || device.hostname);
      setDownKbps(device.downloadLimitKbps);
      setUpKbps(device.uploadLimitKbps);
      setPriority(device.priority);
      setBlocked(device.blocked);
    }
  }, [device]);

  if (!device) return null;

  const isRtl = lang === 'ur';

  const handlePresetClick = (kbps: number) => {
    setDownKbps(kbps);
    setUpKbps(kbps === 0 ? 0 : Math.max(32, Math.round(kbps / 2)));
    if (blocked && kbps >= 0) {
      setBlocked(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...device,
      customName: customName.trim() || device.hostname,
      downloadLimitKbps: Math.max(0, Math.round(downKbps)),
      uploadLimitKbps: Math.max(0, Math.round(upKbps)),
      priority,
      blocked,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 backdrop-blur-xs md:items-center md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="device-limit-sheet-title"
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      <div
        className="absolute inset-0"
        onClick={onClose}
        aria-hidden="true"
      />
      <form
        onSubmit={handleSubmit}
        className="relative z-10 w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-t-3xl md:rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl"
      >
        <div className="md:hidden pt-3 pb-1">
          <div className="w-10 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto" />
        </div>

        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <div className="min-w-0">
            <h2
              id="device-limit-sheet-title"
              className="text-base font-semibold text-slate-900 dark:text-slate-100 truncate"
            >
              {t.deviceControlTitle}
            </h2>
            <p className="mt-0.5 text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
              {device.ip} · {device.mac} · {device.interfaceType}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="min-h-[44px] min-w-[44px] -m-2 flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          <div>
            <label
              htmlFor="device-alias-input"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
            >
              {t.deviceAliasLabel}
            </label>
            <input
              id="device-alias-input"
              type="text"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-600"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                {t.quickPresets}
              </span>
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                {downKbps === 0 ? t.unlimited : `${downKbps} KB/s (${formatMbps(downKbps)})`}
              </span>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {SPEED_PRESETS_KBPS.map((preset) => {
                const active = !blocked && downKbps === preset.kbps;
                return (
                  <button
                    key={preset.kbps}
                    type="button"
                    onClick={() => handlePresetClick(preset.kbps)}
                    className={`min-h-[44px] px-2.5 py-2 rounded-xl text-xs font-medium font-mono transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-sky-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {preset.kbps === 0 ? t.unlimited : preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-4 pt-1">
            <div>
              <div className="flex items-center justify-between gap-3 mb-2">
                <label
                  htmlFor="down-limit-num"
                  className="text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  {t.downloadCapKbps}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="down-limit-num"
                    type="number"
                    min={0}
                    max={51200}
                    step={32}
                    value={downKbps}
                    onChange={(e) => setDownKbps(Math.max(0, Number(e.target.value) || 0))}
                    className="w-24 min-h-[40px] px-2.5 text-right font-mono text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  />
                  <span className="text-xs font-mono text-slate-500">KB/s</span>
                </div>
              </div>
              <input
                type="range"
                min={0}
                max={5120}
                step={32}
                value={Math.min(downKbps, 5120)}
                onChange={(e) => setDownKbps(Number(e.target.value))}
                aria-label={t.downloadCapKbps}
                className="w-full speed-slider"
              />
            </div>

            <div>
              <div className="flex items-center justify-between gap-3 mb-2">
                <label
                  htmlFor="up-limit-num"
                  className="text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  {t.uploadCapKbps}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="up-limit-num"
                    type="number"
                    min={0}
                    max={51200}
                    step={16}
                    value={upKbps}
                    onChange={(e) => setUpKbps(Math.max(0, Number(e.target.value) || 0))}
                    className="w-24 min-h-[40px] px-2.5 text-right font-mono text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  />
                  <span className="text-xs font-mono text-slate-500">KB/s</span>
                </div>
              </div>
              <input
                type="range"
                min={0}
                max={2048}
                step={16}
                value={Math.min(upKbps, 2048)}
                onChange={(e) => setUpKbps(Number(e.target.value))}
                aria-label={t.uploadCapKbps}
                className="w-full speed-slider"
              />
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">
              {t.priorityLabel}
            </span>
            <div className="grid grid-cols-3 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
              {(
                [
                  { id: 'high', label: t.priorityHigh },
                  { id: 'standard', label: t.priorityStandard },
                  { id: 'throttled', label: t.priorityThrottled },
                ] as const
              ).map((tier) => (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => setPriority(tier.id)}
                  className={`min-h-[40px] px-2 py-1.5 rounded-lg text-xs font-medium transition-colors truncate ${
                    priority === tier.id
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {tier.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
            <div className="flex items-start gap-3">
              <ShieldBan className={`w-5 h-5 mt-0.5 shrink-0 ${blocked ? 'text-red-600' : 'text-slate-400'}`} />
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {t.blockDeviceToggle}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t.blockDeviceDesc}
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={blocked}
              onClick={() => setBlocked((prev) => !prev)}
              className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                blocked ? 'bg-red-600' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                  blocked ? (isRtl ? '-translate-x-6' : 'translate-x-6') : isRtl ? '-translate-x-1' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3 px-5 py-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 sticky bottom-0 pb-safe">
          <button
            type="button"
            onClick={() => {
              setDownKbps(0);
              setUpKbps(0);
              setBlocked(false);
              setPriority('standard');
            }}
            className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            {t.resetUnlimited}
          </button>
          <button
            type="submit"
            className="flex-1 min-h-[44px] px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            {blocked ? <ShieldBan className="w-4 h-4" /> : downKbps > 0 ? <Gauge className="w-4 h-4" /> : <Check className="w-4 h-4" />}
            <span>{t.applyLimit}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
