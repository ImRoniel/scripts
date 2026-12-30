import fs from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
const packages = ['react','react-dom','vue','vite','@vitejs/plugin-react','@vitejs/plugin-vue','typescript','vue-tsc','@types/node','@types/react','@types/react-dom','tailwindcss','@tailwindcss/vite','react-router-dom','@tanstack/react-query','@tanstack/vue-query','react-hook-form','@hookform/resolvers','zod','axios','zustand','@reduxjs/toolkit','react-redux','lucide-react','echarts','chart.js','recharts','vue-router','pinia','vee-validate','@vee-validate/zod','@radix-ui/react-slot','class-variance-authority','clsx','tailwind-merge','tw-animate-css','express','@types/express','cors','@types/cors','dotenv','mongoose','pg','@types/pg','prisma','@prisma/client','@prisma/adapter-pg','express-session','@types/express-session','connect-mongo','connect-pg-simple','@types/connect-pg-simple','bcryptjs','multer','@types/multer','pino','supertest','@types/supertest','tsx','@supabase/supabase-js','firebase','pdfkit','@types/pdfkit','oxlint','prettier','vitest','@testing-library/react','@testing-library/vue','@testing-library/jest-dom','@vue/test-utils','jsdom','@playwright/test','hardhat','@nomicfoundation/hardhat-ethers','ethers','solc','react-native-url-polyfill','expo-router','expo-template-blank','expo-template-blank-typescript'];
const npm = {};
const overrides = {solc:'0.8.30',typescript:'5.9.3',prisma:'7.10.1','@prisma/client':'7.10.1','@prisma/adapter-pg':'7.10.1'};
for (let offset = 0; offset < packages.length; offset += 8) {
  await Promise.all(packages.slice(offset, offset + 8).map(async (name) => {
    const response = await fetch(`https://registry.npmjs.org/${encodeURIComponent(name)}/${overrides[name] || 'latest'}`, { signal: AbortSignal.timeout(30000) });
    if (!response.ok) throw Error(`${name}: ${response.status}`);
    const metadata = await response.json();
    npm[name] = { version: metadata.version, engines: metadata.engines, peerDependencies: metadata.peerDependencies };
    if (name.startsWith('expo-template')) npm[name].template = { dependencies: metadata.dependencies, devDependencies: metadata.devDependencies };
  }));
}
const python = {};
for (const name of ['fastapi','uvicorn','python-dotenv','pydantic','httpx2','pytest','ruff','pip-audit','pymongo','psycopg','numpy','pandas','scikit-learn','joblib','matplotlib','jupyterlab']) {
  const metadata = JSON.parse(execFileSync('curl',['--fail','--max-time','25','-sS',`https://pypi.org/pypi/${name}/json`],{maxBuffer:20*1024*1024}));
  python[name] = { version: metadata.info.version, requiresPython: metadata.info.requires_python };
}
await fs.mkdir(new URL('../registry/', import.meta.url), { recursive: true });
await fs.writeFile(new URL('../registry/dependencies.json', import.meta.url), JSON.stringify({ capturedAt: new Date().toISOString(), sources: ['https://registry.npmjs.org','https://pypi.org'], npm, python }, null, 2) + '\n');
console.log(`Pinned ${Object.keys(npm).length} npm and ${Object.keys(python).length} Python packages`);
