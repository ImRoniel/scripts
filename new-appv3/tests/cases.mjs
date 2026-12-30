import {defaults,merge,normalize,preset} from '../core/config.mjs';
export function configuration(input,name='fixture'){return normalize(merge(defaults,{...input,project:{name,...input.project}}));}
const front=(framework='react',language='javascript')=>({frontend:{framework,language}});
const back=(framework='express',engine='none',adapter='auto')=>({backend:{framework},database:{engine,adapter}});
const mobile={mobile:{enabled:true}};
const specs=[
 ['React only',front()],['Vue only',front('vue')],['React JavaScript',front()],['React TypeScript',front('react','typescript')],['Vue JavaScript',front('vue')],['Vue TypeScript',front('vue','typescript')],
 ['React Tailwind',{frontend:{framework:'react',styling:'tailwind'}}],['Vue Tailwind',{frontend:{framework:'vue',styling:'tailwind'}}],['Expo only',mobile],['React and Expo',{...front(),...mobile}],['Vue and Expo',{...front('vue'),...mobile}],
 ['Express only',back()],['FastAPI only',back('fastapi')],['Express MongoDB',back('express','mongodb')],['Express PostgreSQL pg',back('express','postgresql','pg')],['Express PostgreSQL Prisma',back('express','postgresql','prisma')],['FastAPI MongoDB',back('fastapi','mongodb')],['FastAPI PostgreSQL',back('fastapi','postgresql')],
 ['React Express MongoDB',{...front(),...back('express','mongodb')}],['React Express PostgreSQL',{...front(),...back('express','postgresql')}],['React FastAPI MongoDB',{...front(),...back('fastapi','mongodb')}],['React FastAPI PostgreSQL',{...front(),...back('fastapi','postgresql')}],['Vue Express MongoDB',{...front('vue'),...back('express','mongodb')}],['Vue FastAPI PostgreSQL',{...front('vue'),...back('fastapi','postgresql')}],
 ['Mobile Express',{...mobile,...back()}],['Mobile FastAPI',{...mobile,...back('fastapi')}],['Web mobile Express',{...front(),...mobile,...back()}],['Web mobile FastAPI',{...front(),...mobile,...back('fastapi')}],
 ['Supabase web',{...front(),cloud:'supabase'}],['Firebase web',{...front(),cloud:'firebase'}],['Supabase mobile',{...mobile,cloud:'supabase'}],['Firebase mobile',{...mobile,cloud:'firebase'}],
 ['Docker MongoDB',{...back('express','mongodb'),docker:'database'}],['Docker PostgreSQL',{...back('express','postgresql'),docker:'database'}],['Express Docker',{...back(),docker:'backend'}],['FastAPI Docker',{...back('fastapi'),docker:'backend'}],
 ['Actions enabled',{...front(),github:{actions:true}}],['Actions disabled',front()],['Publishing disabled',front()],['Private repository selection',{...front(),github:{init:true,commit:true,create:true,push:true,visibility:'private'}}],['Public repository selection',{...front(),github:{init:true,commit:true,create:true,push:true,visibility:'public'}}],
];
export const legacy=specs.map(([description,input],index)=>({id:`V2-${String(index+1).padStart(3,'0')}`,description,config:configuration(input,`v2-${index+1}`)}));
export const presets=['minimal-web','modern-react','vue-application','mern','pern','enterprise','mobile-application','cross-platform','python-api','ai-application','blockchain-application','research-application','torquechain'].map(identifier=>({id:`PRESET-${identifier}`,description:`Preset ${identifier}`,config:normalize({...preset(identifier),project:{...preset(identifier).project,name:identifier}})}));
export const integrations=[
 ['MULTI-API','Express and independent FastAPI',{...back(),additionalApi:true}],
 ['JS-AUTH','JavaScript sessions and storage',{...back('express','mongodb'),authentication:{strategy:'session',authorization:'grants'},storage:{provider:'local'}}],
 ['VUE-TAILWIND-TS','Vue TypeScript Tailwind',{frontend:{framework:'vue',language:'typescript',styling:'tailwind'}}],
 ['PRISMA-TS','Prisma TypeScript',{backend:{framework:'express',language:'typescript'},database:{engine:'postgresql',adapter:'prisma'}}],
 ['REACT-REDUX','React Redux chart and Axios',{frontend:{framework:'react',state:'redux',charts:'recharts',http:'axios'}}],
 ['REACT-ZUSTAND','React Zustand CSS modules',{frontend:{framework:'react',language:'typescript',state:'zustand',styling:'modules',charts:'chartjs'}}],
 ['VUE-CHART','Vue chart and forms',{frontend:{framework:'vue',forms:true,charts:'chartjs',styling:'modules'}}],
 ['EXPO-ROUTER','Expo Router TypeScript',{mobile:{enabled:true,language:'typescript',router:true}}],
 ['VUE-AUTH','Vue TypeScript authentication and validation',{frontend:{framework:'vue',language:'typescript',forms:true,starter:'dashboard-auth'},...back('express','mongodb'),authentication:{strategy:'session'}}],
 ['CLEAN-TS','Clean TypeScript backend',{backend:{framework:'express',language:'typescript',organization:'clean'}}],
 ['LAYERED-JS','Layered JavaScript backend',{backend:{framework:'express',organization:'layered'}}],
].map(([id,description,input])=>({id,description,config:configuration(input,id.toLowerCase())}));
