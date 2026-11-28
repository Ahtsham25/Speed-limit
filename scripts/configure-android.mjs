import fs from 'node:fs';
import path from 'node:path';

const androidMainDir = path.resolve(process.cwd(), 'android', 'app', 'src', 'main');
const manifestPath = path.join(androidMainDir, 'AndroidManifest.xml');
const xmlResDir = path.join(androidMainDir, 'res', 'xml');
const networkSecurityPath = path.join(xmlResDir, 'network_security_config.xml');

if (!fs.existsSync(manifestPath)) {
  console.error('AndroidManifest.xml not found at:', manifestPath);
  process.exit(1);
}

// 1. Write permissive local network security config for LAN router HTTP access (192.168.x.x / 10.x.x.x)
fs.mkdirSync(xmlResDir, { recursive: true });
const networkSecurityXml = `<?xml version="1.0" encoding="utf-8"?>
<network-security-config>
  <base-config cleartextTrafficPermitted="true">
    <trust-anchors>
      <certificates src="system" />
    </trust-anchors>
  </base-config>
</network-security-config>
`;
fs.writeFileSync(networkSecurityPath, networkSecurityXml, 'utf8');

// 2. Patch AndroidManifest.xml cleanly & idempotently
let manifest = fs.readFileSync(manifestPath, 'utf8');

const requiredPermissions = [
  'android.permission.INTERNET',
  'android.permission.ACCESS_NETWORK_STATE',
  'android.permission.ACCESS_WIFI_STATE',
  'android.permission.CHANGE_WIFI_STATE',
  'android.permission.ACCESS_FINE_LOCATION',
];

for (const permission of requiredPermissions) {
  if (!manifest.includes(permission)) {
    manifest = manifest.replace(
      '<application',
      `    <uses-permission android:name="${permission}" />\n\n    <application`
    );
  }
}

if (!manifest.includes('android:usesCleartextTraffic')) {
  manifest = manifest.replace(
    '<application',
    '<application\n        android:usesCleartextTraffic="true"'
  );
}

if (!manifest.includes('android:networkSecurityConfig')) {
  manifest = manifest.replace(
    '<application',
    '<application\n        android:networkSecurityConfig="@xml/network_security_config"'
  );
}

fs.writeFileSync(manifestPath, manifest, 'utf8');
console.log('Configured AndroidManifest.xml and network_security_config.xml for LAN router access.');
