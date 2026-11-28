import React from 'react';
import { Smartphone, FileCode2, CheckCircle2 } from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import type { Language } from '../types/router';

interface ApkWorkflowViewProps {
  lang: Language;
  t: TranslationDict;
}

export const ApkWorkflowView: React.FC<ApkWorkflowViewProps> = ({ lang, t }) => {
  const isRtl = lang === 'ur';

  const specs = [
    { label: 'Workflow File', value: '.github/workflows/build.yml' },
    { label: 'Node.js Version', value: '22 LTS (actions/setup-node@v4)' },
    { label: 'Java JDK', value: '21 Temurin (actions/setup-java@v4)' },
    { label: 'Capacitor Runtime', value: '@capacitor/android ^8.6.3 + CapacitorHttp' },
    { label: 'Android Manifest Patch', value: 'scripts/configure-android.mjs (Cleartext LAN + Wi-Fi)' },
    { label: 'Output Artifact', value: 'NetLimit-Android-APK (app-debug.apk)' },
  ];

  const steps =
    lang === 'ur'
      ? [
          'اس پروجیکٹ کو اپنی GitHub ریپوزٹری میں push کریں۔ .github/workflows/build.yml فائل پہلے سے شامل ہے۔',
          'GitHub پر Actions ٹیب کھولیں — "Build Android APK" ورک فلو خودکار چل کر Node 22 اور Java 21 پر APK تیار کر دے گا۔',
          'بلڈ مکمل ہونے پر Artifacts سیکشن سے NetLimit-Android-APK ڈاؤن لوڈ کریں اور اپنے موبائل میں انسٹال کریں۔',
        ]
      : [
          'Push this project to your GitHub repository. The .github/workflows/build.yml workflow is already configured.',
          'Open the Actions tab on GitHub — "Build Android APK" runs automatically on Node 22 + Java 21 with --legacy-peer-deps.',
          'Once finished, download NetLimit-Android-APK from the workflow Artifacts section and install app-debug.apk on your phone.',
        ];

  return (
    <div className="space-y-6" dir={isRtl ? 'rtl' : 'ltr'}>
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
          {t.apkBuildTitle}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {t.apkBuildSub}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
            <FileCode2 className="w-5 h-5 text-sky-600" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              CI Pipeline Configuration
            </h2>
          </div>

          <dl className="divide-y divide-slate-100 dark:divide-slate-800">
            {specs.map((item) => (
              <div
                key={item.label}
                className="py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1"
              >
                <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {item.label}
                </dt>
                <dd className="text-xs font-mono text-slate-900 dark:text-slate-100">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
            <Smartphone className="w-5 h-5 text-sky-600" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t.apkStepsTitle}
            </h2>
          </div>

          <ol className="space-y-3">
            {steps.map((step, idx) => (
              <li key={idx} className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {step}
                </p>
              </li>
            ))}
          </ol>

          <div className="pt-2">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
              Android Permissions Configured Automatically
            </p>
            <p className="text-xs font-mono text-slate-700 dark:text-slate-300 leading-relaxed">
              INTERNET · ACCESS_NETWORK_STATE · ACCESS_WIFI_STATE · CHANGE_WIFI_STATE · ACCESS_FINE_LOCATION · usesCleartextTraffic=true
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};
