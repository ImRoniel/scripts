import { write, versions, dependencies } from '../core/util.mjs';
import { cloud } from './cloud.mjs';
export function mobile(root, config, service) {
  const directory=service.directory;
  const typed=config.mobile.language==='typescript';const extension=typed?'ts':'js';
  const official=versions.npm[typed?'expo-template-blank-typescript':'expo-template-blank'].template;
  const manifest={name:'mobile',version:'0.1.0',private:true,main:config.mobile.router?'expo-router/entry':'index.js',scripts:{dev:`expo start --port ${service.port}`,start:`expo start --port ${service.port}`,check:`${typed?'tsc --noEmit && ':''}expo export --platform android`,test:'node --test tests/config.test.cjs'},dependencies:{...official.dependencies},devDependencies:{...official.devDependencies,...(typed?dependencies(['@types/node']):{})}};
  if(config.mobile.router) Object.assign(manifest.dependencies,dependencies(['expo-router']));
  if(typed) write(root,`${directory}/tsconfig.json`,{extends:'expo/tsconfig.base',compilerOptions:{strict:true,types:['node','react']}});
  write(root,`${directory}/app.json`,{expo:{name:config.project.name,slug:config.project.name.toLowerCase().replaceAll('_','-'),version:'0.1.0',...(config.mobile.router?{plugins:['expo-router']}:{} )}});
  const app=`import {useEffect,useState} from 'react';\nimport {Text,View} from 'react-native';\nimport {health} from '${config.mobile.router?'../':'./'}src/api';\nexport default function App(){const [status,setStatus]=useState('Checking API…');useEffect(()=>{void health().then(setStatus);},[]);return <View style={{flex:1,justifyContent:'center',padding:24}}><Text style={{fontSize:24}}>${config.project.name}</Text><Text>{status}</Text></View>;}\n`;
  write(root,`${directory}/${config.mobile.router?'app/index': 'App'}.${typed?'tsx':'js'}`,app);
  if(config.mobile.router) write(root,`${directory}/app/_layout.${typed?'tsx':'js'}`,"import {Stack} from 'expo-router';\nexport default function Layout(){return <Stack/>;}\n");
  else write(root,`${directory}/index.js`,"import {registerRootComponent} from 'expo';\nimport App from './App';\nregisterRootComponent(App);\n");
  write(root,`${directory}/src/api.${extension}`,`export const baseUrl=(process.env.EXPO_PUBLIC_API_URL || '').replace(/[/]$/,'');\nexport async function health(){if(!baseUrl)return 'Set EXPO_PUBLIC_API_URL to your reachable API address';try{const response=await fetch(baseUrl+'${config.backend.apiPrefix}/health');if(!response.ok)return 'API error ('+response.status+')';const data=await response.json();return 'API: '+data.status+', database: '+data.database;}catch{return 'API is not reachable';}}\n`);
  write(root,`${directory}/.env.example`,`EXPO_PUBLIC_API_URL=\n${cloud(root,directory,config,true,extension,manifest)}`);
  write(root,`${directory}/tests/config.test.cjs`,"const test=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');\ntest('device configuration does not silently use phone loopback',()=>{assert.match(fs.readFileSync('.env.example','utf8'),/EXPO_PUBLIC_API_URL=\\n/);assert.ok(JSON.parse(fs.readFileSync('app.json','utf8')).expo.slug);});\n");
  write(root,`${directory}/README.md`,'# Mobile\n\nSet EXPO_PUBLIC_API_URL to a reachable backend origin. Physical devices need the computer LAN address, Android emulator usually uses 10.0.2.2, iOS simulator can use host loopback. WSL may require forwarding. Bind the API to a reachable interface on trusted networks and configure CORS where relevant. Restart Expo after changes. `npm run check` exports Android assets; it does not test a physical device. Supabase client sessions are in memory.\n');
  write(root,`${directory}/package.json`,manifest);
}
