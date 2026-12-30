import { write, dependencies } from '../core/util.mjs';
export function cloud(root, directory, config, mobile, extension, manifest) {
  if(config.cloud === 'none') return '';
  const env = mobile ? 'process.env.EXPO_PUBLIC_' : 'import.meta.env.VITE_';
  const prefix = mobile ? 'EXPO_PUBLIC_' : 'VITE_';
  if(config.cloud === 'supabase') {
    Object.assign(manifest.dependencies,dependencies(['@supabase/supabase-js',...(mobile?['react-native-url-polyfill']:[])]));
    write(root,`${directory}/src/lib/cloud.${extension}`,`${mobile?"import 'react-native-url-polyfill/auto';\n":''}import { createClient } from '@supabase/supabase-js';\nconst url = ${env}SUPABASE_URL;\nconst key = ${env}SUPABASE_PUBLISHABLE_KEY;\nexport const supabase = url && key ? createClient(url, key${mobile?', {auth: {persistSession: false, detectSessionInUrl: false}}':''}) : null;\n`);
    return `${prefix}SUPABASE_URL=\n${prefix}SUPABASE_PUBLISHABLE_KEY=\n`;
  }
  Object.assign(manifest.dependencies,dependencies(['firebase']));
  write(root,`${directory}/src/lib/cloud.${extension}`,`import {getApp, getApps, initializeApp} from 'firebase/app';\nconst config = { apiKey: ${env}FIREBASE_API_KEY, authDomain: ${env}FIREBASE_AUTH_DOMAIN, projectId: ${env}FIREBASE_PROJECT_ID, appId: ${env}FIREBASE_APP_ID };\nexport const firebaseApp = config.apiKey && config.projectId && config.appId ? (getApps().length ? getApp() : initializeApp(config)) : null;\n`);
  return ['API_KEY','AUTH_DOMAIN','PROJECT_ID','APP_ID'].map(key=>`${prefix}FIREBASE_${key}=\n`).join('');
}
