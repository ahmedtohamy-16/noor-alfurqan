import webpush from 'web-push';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const path = process.argv[2];
if (!path) throw new Error('Supply a private destination outside the source checkout: node generate-keys.mjs /secure/path/push-keys.env');
const keys = webpush.generateVAPIDKeys();
writeFileSync(resolve(path), `VAPID_PUBLIC_KEY=${keys.publicKey}\nVAPID_PRIVATE_KEY=${keys.privateKey}\n`, { mode: 0o600, flag: 'wx' });
console.log('Keys saved privately. Do not commit or share the private key.');
