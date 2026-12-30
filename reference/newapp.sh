#!/usr/bin/env bash
# newapp v2 | source ~/scripts/newapp.sh  (or run bash newapp.sh)
# Each generator runs in the new project. Choices are local to newapp().
# Add a stack in the menu, its generator, then _na_scripts and _na_readme.

_na_pick() {
  local var=$1 PS3="Number: " choice REPLY
  printf '\n%s\n' "$2"; shift 2
  select choice in "$@"; do
    if [[ -n $choice ]]; then printf -v "$var" '%s' "$choice"; return 0; fi
    echo "Choose a listed number."
  done
  return 1
}

_na_yes() {
  local ans
  while read -rp "$1 [y/N] " ans; do
    case ${ans,,} in y|yes) return 0 ;; n|no|'') return 1 ;; *) echo "Enter y or n." ;; esac
  done
  return 1
}

# Both clients use the same optional provider. No service credentials go here.
_na_cloud() {
  [[ $cloud != none ]] || return 0
  local env=import.meta.env.VITE_ polyfill='' auth=''
  if [[ $1 = mobile ]]; then
    env=process.env.EXPO_PUBLIC_
    if [[ $cloud = Supabase ]]; then
      npm install react-native-url-polyfill
      if [[ $ext = ts ]]; then echo "declare module 'react-native-url-polyfill/auto';" > src/polyfill.d.ts; fi
      polyfill="import 'react-native-url-polyfill/auto';"
      auth=', { auth: { persistSession: false, detectSessionInUrl: false } }'
    fi
  fi
  mkdir -p src/lib
  local prefix=${env##*.}
  if [[ $cloud = Supabase ]]; then
    npm install @supabase/supabase-js@2
    printf '%sSUPABASE_URL=\n%sSUPABASE_PUBLISHABLE_KEY=\n' "$prefix" "$prefix" >> .env.example
    cat > "src/lib/cloud.$ext" <<EOF
$polyfill
import { createClient } from '@supabase/supabase-js';

const url = ${env}SUPABASE_URL;
const key = ${env}SUPABASE_PUBLISHABLE_KEY;
export const supabase = url && key ? createClient(url, key$auth) : null;
EOF
  else
    npm install firebase@12
    printf '%sFIREBASE_%s=\n' "$prefix" API_KEY "$prefix" AUTH_DOMAIN "$prefix" PROJECT_ID "$prefix" APP_ID >> .env.example
    cat > "src/lib/cloud.$ext" <<EOF
import { getApp, getApps, initializeApp } from 'firebase/app';

const config = {
  apiKey: ${env}FIREBASE_API_KEY,
  authDomain: ${env}FIREBASE_AUTH_DOMAIN,
  projectId: ${env}FIREBASE_PROJECT_ID,
  appId: ${env}FIREBASE_APP_ID,
};
export const firebaseApp = config.apiKey && config.projectId && config.appId
  ? (getApps().length ? getApp() : initializeApp(config))
  : null;
EOF
  fi
}

_na_frontend() (
  mkdir -p client/src
  cd client
  local build='vite build' plugin='' tw='' proxy='' typescript='' heading=''
  if [[ $tailwind = yes ]]; then heading='text-3xl font-bold tracking-tight'; fi
  printf '{"name":"client","private":true,"type":"module"}\n' > package.json
  npm install -D vite "@vitejs/plugin-$front"
  if [[ $front = react ]]; then
    npm install react react-dom
    if [[ $ext = ts ]]; then
      npm install -D typescript @types/react @types/react-dom
      build='tsc --noEmit && vite build'
    fi
    local main="main.${ext}x"
    cat > "src/$main" <<'EOF'
import { createRoot } from 'react-dom/client';
import App from './App';
import './style.css';

const root = document.getElementById('root');
if (root) createRoot(root).render(<App />);
EOF
    {
      if [[ $back != none ]]; then
        cat <<'EOF'
import { useEffect, useState } from 'react';
import { health } from './api';

export default function App() {
  const [status, setStatus] = useState('Checking API…');
  useEffect(() => { void health().then(setStatus); }, []);
EOF
      else
        printf "export default function App() {\n  const status = '%s';\n" "$name"
      fi
      printf '  return <main><h1 className="%s">{status}</h1></main>;\n}\n' "$heading"
    } > "src/App.${ext}x"
  else
    npm install vue
    if [[ $ext = ts ]]; then
      npm install -D typescript vue-tsc
      build='vue-tsc --noEmit && vite build'
      typescript=' lang="ts"'
    fi
    local main="main.$ext"
    cat > "src/$main" <<'EOF'
import { createApp } from 'vue';
import App from './App.vue';
import './style.css';

createApp(App).mount('#app');
EOF
    {
      echo "<script setup$typescript>"
      if [[ $back != none ]]; then
        cat <<'EOF'
import { onMounted, ref } from 'vue';
import { health } from './api';

const status = ref('Checking API…');
onMounted(async () => { status.value = await health(); });
EOF
      else
        printf "const status = '%s';\n" "$name"
      fi
      printf '</script>\n\n<template>\n  <main><h1 class="%s">{{ status }}</h1></main>\n</template>\n' "$heading"
    } > src/App.vue
  fi
  npm pkg set scripts.dev=vite "scripts.build=$build" scripts.preview="vite preview"
  if [[ $ext = ts ]]; then
    cat > tsconfig.json <<'EOF'
{
  "compilerOptions": {
    "target": "ES2022", "module": "ESNext", "moduleResolution": "Bundler",
    "strict": true, "skipLibCheck": true, "jsx": "react-jsx",
    "types": ["vite/client"], "noEmit": true
  },
  "include": ["src"]
}
EOF
  fi
  cat > index.html <<EOF
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>$name</title>
  </head>
  <body>
    <div id="$([[ $front = react ]] && echo root || echo app)"></div>
    <script type="module" src="/src/$main"></script>
  </body>
</html>
EOF
  if [[ $tailwind = yes ]]; then
    npm install -D tailwindcss@4 @tailwindcss/vite@4
    plugin="import tailwindcss from '@tailwindcss/vite';"
    tw=', tailwindcss()'
    echo '@import "tailwindcss";' > src/style.css
  fi
  cat >> src/style.css <<'EOF'
body { margin: 0; font-family: system-ui, sans-serif; color: #2a1e21; background: #fff8f7; }
main { min-height: 100svh; display: grid; place-items: center; padding: 1.5rem; box-sizing: border-box; }
EOF
  if [[ $back != none ]]; then
    printf 'VITE_API_URL=\n' > .env.example
    proxy="server: { proxy: { '/api': 'http://127.0.0.1:5000' } },"
    _na_api 'import.meta.env.VITE_API_URL' ''
  fi
  cat > vite.config.js <<EOF
import { defineConfig } from 'vite';
import plugin from '@vitejs/plugin-$front';
$plugin

export default defineConfig({
  plugins: [plugin()$tw],
  $proxy
});
EOF
  _na_cloud web
  if [[ -f .env.example ]]; then cp .env.example .env; fi
)

_na_api() {
  cat > "src/api.$ext" <<EOF
export const baseUrl = ($1 || '$2').replace(/\\/\$/, '');

export async function health() {
  try {
    const response = await fetch(baseUrl + '/api/health');
    if (!response.ok) return 'API error (' + response.status + ')';
    const data = await response.json();
    return 'API: ' + data.status + ', database: ' + data.database;
  } catch {
    return 'API is not reachable';
  }
}
EOF
}

_na_mobile() (
  mkdir -p mobile/src
  cd mobile
  local template=expo-template-blank check='expo export --platform android' file=App.js
  if [[ $ext = ts ]]; then
    template+=-typescript
    check="tsc --noEmit && $check"
    file=App.tsx
    echo '{"extends":"expo/tsconfig.base","compilerOptions":{"strict":true,"types":["node","react"]}}' > tsconfig.json
  fi
  # Take compatible React, React Native and Expo versions from one official template.
  npm view "$template@latest" --json > package-deps.json
  node - "$name" "$check" "$ext" <<'JS'
const fs = require('node:fs');
const { dependencies, devDependencies = {} } = require('./package-deps.json');
if (!dependencies?.expo || !dependencies.react || !dependencies['react-native']) {
  throw new Error('Could not read the Expo blank template dependency versions.');
}
const [, , name, check, ext] = process.argv;
if (ext === 'ts') devDependencies['@types/node'] = '^24.0.0';
const save = (path, data) => fs.writeFileSync(path, JSON.stringify(data, null, 2) + '\n');
save('package.json', {name: 'mobile', version: '1.0.0', private: true, main: 'index.js',
  scripts: { dev: 'expo start', start: 'expo start', check }, dependencies, devDependencies });
save('app.json', { expo: { name, slug: name.toLowerCase().replaceAll('_', '-'), version: '1.0.0' } });
fs.unlinkSync('package-deps.json');
JS
  npm install
  cat > index.js <<'EOF'
import { registerRootComponent } from 'expo';
import App from './App';

registerRootComponent(App);
EOF
  {
    if [[ $back != none ]]; then
      printf 'EXPO_PUBLIC_API_URL=http://127.0.0.1:5000\n' > .env.example
      _na_api 'process.env.EXPO_PUBLIC_API_URL' 'http://127.0.0.1:5000'
      cat <<'EOF'
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { health } from './src/api';

export default function App() {
  const [status, setStatus] = useState('Checking API…');
  useEffect(() => { void health().then(setStatus); }, []);
EOF
    else
      printf "import { Text, View } from 'react-native';\n\nexport default function App() {\n  const status = '%s';\n" "$name"
    fi
    cat <<'EOF'
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
      <Text style={{ fontSize: 24, fontWeight: '600' }}>{status}</Text>
    </View>
  );
}
EOF
  } > "$file"
  _na_cloud mobile
  if [[ -f .env.example ]]; then cp .env.example .env; fi
)

_na_prisma() {
  npm install @prisma/client@7 @prisma/adapter-pg@7 pg
  npm install -D prisma@7
  mkdir -p prisma
  cat > prisma/schema.prisma <<'EOF'
generator client {
  provider            = "prisma-client"
  output              = "../generated/prisma"
  moduleFormat        = "esm"
  importFileExtension = "ts"
}

datasource db {
  provider = "postgresql"
}

// Replace this example with your first model before running a migration.
model Note {
  id        Int      @id @default(autoincrement())
  title     String
  createdAt DateTime @default(now())

  @@index([createdAt])
}
EOF
  cat > prisma.config.ts <<'EOF'
import 'dotenv/config';
import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: { url: process.env.DIRECT_URL || process.env.DATABASE_URL },
});
EOF
  cat > config/db.js <<'EOF'
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.ts';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 2500 });
export const prisma = new PrismaClient({ adapter });

export async function status() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return 'connected';
  } catch {
    return 'not connected';
  }
}
EOF
  npm pkg set scripts.db:generate="prisma generate" scripts.db:migrate="prisma migrate dev && prisma generate" \
    scripts.db:deploy="prisma migrate deploy" scripts.db:validate="prisma validate"
  npm run db:generate
}

_na_express() (
  cd server
  mkdir -p config controllers routes models tests services
  touch models/.gitkeep services/.gitkeep
  printf '{"name":"server","private":true,"type":"module"}\n' > package.json
  npm pkg set scripts.dev="node --watch index.js" scripts.start="node index.js" scripts.test="node --test"
  npm install express@5 cors dotenv
  case $db in
    MongoDB)
      npm install mongoose
      cat > config/db.js <<'EOF'
import mongoose from 'mongoose';

export async function status() {
  try {
    if (mongoose.connection.readyState !== 1) {
      await mongoose.connect(process.env.DATABASE_URL, { serverSelectionTimeoutMS: 2500 });
    }
    await mongoose.connection.db.admin().ping();
    return 'connected';
  } catch {
    return 'not connected';
  }
}
EOF
      ;;
    PostgreSQL)
      if [[ $prisma = yes ]]; then
        _na_prisma
      else
        npm install pg
        cat > config/db.js <<'EOF'
import pg from 'pg';

export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 2500 });
pool.on('error', () => console.error('Database connection interrupted'));

export async function status() {
  try {
    await pool.query('SELECT 1');
    return 'connected';
  } catch {
    return 'not connected';
  }
}
EOF
      fi ;;
    none) echo "export async function status() { return 'none'; }" > config/db.js ;;
  esac

  cat > controllers/healthController.js <<'EOF'
export async function getHealth(req, res) {
  res.json({ status: 'ok', database: await req.app.locals.dbStatus() });
}
EOF
  cat > routes/health.js <<'EOF'
import { Router } from 'express';
import { getHealth } from '../controllers/healthController.js';

const router = Router();
router.get('/', getHealth);
export default router;
EOF
  cat > app.js <<'EOF'
import express from 'express';
import cors from 'cors';
import health from './routes/health.js';

export function createApp(dbStatus) {
  const app = express();
  app.locals.dbStatus = dbStatus;
  app.disable('x-powered-by');
  if (process.env.CLIENT_ORIGIN) app.use(cors({ origin: process.env.CLIENT_ORIGIN }));
  app.use(express.json({ limit: '1mb' }));
  app.use('/api/health', health);
  app.use((_req, res) => res.status(404).json({ error: 'Not found' }));
  app.use((err, _req, res, next) => {
    if (res.headersSent) return next(err);
    const code = err.status >= 400 && err.status < 500 ? err.status : 500;
    res.status(code).json({ error: code === 500 ? 'Internal server error' : 'Invalid request' });
  });
  return app;
}
EOF
  cat > index.js <<'EOF'
import 'dotenv/config';
import { createApp } from './app.js';
import { status } from './config/db.js';

const port = Number(process.env.PORT || 5000);
const host = process.env.HOST || '127.0.0.1';
createApp(status).listen(port, host, () => console.log(`API on http://${host}:${port}`));
EOF
  if [[ $db = MongoDB ]]; then
    echo "void status().then((state) => console.log('MongoDB:', state));" >> index.js
  fi
  cat > tests/health.test.js <<'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createApp } from '../app.js';

test('health responds over HTTP and unknown endpoints return JSON', async (t) => {
  const server = createApp(async () => 'connected').listen(0, '127.0.0.1');
  t.after(() => server.close());
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}`;
  const health = await fetch(base + '/api/health');
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { status: 'ok', database: 'connected' });
  const missing = await fetch(base + '/api/missing');
  assert.equal(missing.status, 404);
  assert.deepEqual(await missing.json(), { error: 'Not found' });
});
EOF
)

_na_fastapi() {
  mkdir -p server/{tests,services}
  touch server/services/__init__.py
  (
    cd server
    python3 -m venv .venv
    local extra=""
    [ "$db" = MongoDB ] && extra="pymongo"
    [ "$db" = PostgreSQL ] && extra="psycopg[binary]"
    .venv/bin/pip install -q "fastapi" "uvicorn[standard]" python-dotenv $extra
    .venv/bin/pip freeze > requirements.txt
    printf -- '-r requirements.txt\nruff\npytest\nhttpx2\npip-audit\n' > requirements-dev.txt
    .venv/bin/pip install -q -r requirements-dev.txt
    case $db in
      MongoDB) cat > db.py <<'EOF'
import os

from pymongo import MongoClient
from pymongo.errors import PyMongoError


def status():
    try:
        client = MongoClient(os.getenv("DATABASE_URL"), serverSelectionTimeoutMS=1000)
        with client:
            client.admin.command("ping")
        return "connected"
    except PyMongoError:
        return "not connected"
EOF
        ;;
      PostgreSQL) cat > db.py <<'EOF'
import os

import psycopg


def status():
    try:
        with psycopg.connect(os.getenv("DATABASE_URL"), connect_timeout=2):
            return "connected"
    except psycopg.Error:
        return "not connected"
EOF
        ;;
      *) printf 'def status():\n    return "none"\n' > db.py ;;
    esac
    cat > main.py <<'EOF'
import os

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import db

load_dotenv()
app = FastAPI()
if origin := os.getenv("CLIENT_ORIGIN"):
    app.add_middleware(
        CORSMiddleware, allow_origins=[origin], allow_methods=["*"], allow_headers=["*"]
    )


@app.get("/api/health")
def health():
    return {"status": "ok", "database": db.status()}
EOF
    cat > tests/test_health.py <<'EOF'
from fastapi.testclient import TestClient

import db
from main import app


def test_health(monkeypatch):
    monkeypatch.setattr(db, "status", lambda: "connected")
    with TestClient(app) as client:
        response = client.get("/api/health")
        assert response.status_code == 200
        assert response.json() == {"status": "ok", "database": "connected"}
        assert client.get("/api/missing").status_code == 404
EOF
    cat > dev.py <<'EOF'
import os

import uvicorn
from dotenv import load_dotenv

if __name__ == "__main__":
    load_dotenv()
    uvicorn.run("main:app", host=os.getenv("HOST", "127.0.0.1"),
                port=int(os.getenv("PORT", "5000")), reload=True)
EOF
    printf '[pytest]\npythonpath = .\n' > pytest.ini
  )
}

_na_env() {
  mkdir -p server
  {
    echo 'HOST=127.0.0.1'
    echo 'PORT=5000'
    echo 'CLIENT_ORIGIN='
    case $db in
      MongoDB) echo 'DATABASE_URL=mongodb://127.0.0.1:27017/app' ;;
      PostgreSQL) echo 'DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/app' ;;
    esac
    if [[ $prisma = yes ]]; then echo 'DIRECT_URL='; fi
  } > server/.env.example
  cp server/.env.example server/.env
}

_na_script() { scripts+=("scripts.$1=$2"); }

_na_scripts() {
  local scripts=() tools=() setup="npm ci" dev='' check='' sec='npm audit --audit-level=high' cmd task
  printf '{\n  "name": "%s",\n  "private": true\n}\n' "${name,,}" > package.json
  if [[ $front != none || $mobile = yes || $back = Express ]]; then
    tools+=(oxlint)
    _na_script lint "oxlint --deny-warnings --ignore-pattern '**/dist/**' --ignore-pattern '**/generated/**' --ignore-pattern '**/.expo/**'"
    check+=' && npm run lint'
  fi
  if [[ $front != none ]]; then
    setup+=' && npm ci --prefix client'
    _na_script dev:front 'npm run dev --prefix client'
    dev='npm run dev:front'
    _na_script check:front 'npm run build --prefix client'
    check+=' && npm run check:front'
    sec+=' && npm audit --prefix client --audit-level=high'
  fi
  if [[ $mobile = yes ]]; then
    setup+=' && npm ci --prefix mobile'
    _na_script dev:mobile 'npm run dev --prefix mobile'
    _na_script check:mobile 'npm run check --prefix mobile'
    check+=' && npm run check:mobile'
    sec+=' && npm audit --prefix mobile --audit-level=high'
  fi
  case $back in
    Express)
      setup+=' && npm ci --prefix server'
      _na_script dev:back 'npm run dev --prefix server'
      cmd='npm test --prefix server'
      if [[ $prisma = yes ]]; then
        for task in generate migrate deploy; do
          _na_script "db:$task" "npm run db:$task --prefix server"
        done
        setup+=' && npm run db:generate'
        cmd="npm run db:validate --prefix server && $cmd"
      fi
      _na_script check:back "$cmd"
      sec+=' && npm audit --prefix server --audit-level=high' ;;
    FastAPI)
      setup+=' && python3 -m venv server/.venv && server/.venv/bin/pip install -r server/requirements-dev.txt'
      _na_script dev:back 'cd server && .venv/bin/python dev.py'
      _na_script check:back 'cd server && .venv/bin/ruff check . && .venv/bin/python -m pytest -q'
      sec+=' && server/.venv/bin/pip-audit -r server/requirements.txt' ;;
  esac
  if [[ $back != none ]]; then
    check+=' && npm run check:back'
    if [[ -n $dev ]]; then
      tools+=(concurrently)
      dev='concurrently -k "npm run dev:front" "npm run dev:back"'
    else
      dev='npm run dev:back'
    fi
  fi
  if [[ -z $dev ]]; then dev='npm run dev:mobile'; fi
  # Recreate missing local configuration after cloning, preserving any edits.
  if [[ -f server/.env.example || -f client/.env.example || -f mobile/.env.example ]]; then
    cat > setup-env.cjs <<'EOF'
const fs = require('node:fs');
for (const dir of ['client', 'mobile', 'server']) {
  const file = dir + '/.env';
  if (fs.existsSync(file + '.example') && !fs.existsSync(file)) {
    fs.copyFileSync(file + '.example', file, fs.constants.COPYFILE_EXCL);
  }
}
EOF
    setup="node setup-env.cjs && $setup"
  fi
  _na_script setup "$setup"
  _na_script dev "$dev"
  _na_script check "${check# && }"
  _na_script security "$sec"
  npm pkg set "${scripts[@]}"
  if (( ${#tools[@]} )); then npm install -D "${tools[@]}"; else npm install; fi
}

_na_actions() {
  mkdir -p .github/workflows
  {
    cat <<'EOF'
name: CI
on: [push, pull_request]
permissions:
  contents: read
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
        with:
          node-version: 24
EOF
    [ "$back" = FastAPI ] && printf '      - uses: actions/setup-python@v6\n        with:\n          python-version: "3.13"\n'
    printf '      - run: npm run setup\n      - run: npm run check\n      - run: npm run security\n'
  } > .github/workflows/ci.yml
}

# Database in Docker, plus the backend as an "api" service
_na_docker() {
  local host_url=""
  { echo "services:"
    if [ "$back" != none ]; then
      printf '  api:\n    build: ./server\n    ports: ["127.0.0.1:5000:5000"]\n    env_file: ./server/.env\n    environment:\n      HOST: 0.0.0.0\n      PORT: "5000"\n'
      [ "$db" = MongoDB ] && host_url="mongodb://db:27017/app"
      [ "$db" = PostgreSQL ] && host_url="postgresql://postgres:postgres@db:5432/app"
      [ -n "$host_url" ] && printf '      DATABASE_URL: %s\n    depends_on: [db]\n' "$host_url"
    fi
    case $db in
      MongoDB) printf '  db:\n    image: mongo:8\n    ports: ["127.0.0.1:27017:27017"]\n    volumes: ["dbdata:/data/db"]\nvolumes:\n  dbdata:\n' ;;
      PostgreSQL) printf '  db:\n    image: postgres:18\n    environment:\n      POSTGRES_PASSWORD: postgres\n      POSTGRES_DB: app\n    ports: ["127.0.0.1:5432:5432"]\n    volumes: ["dbdata:/var/lib/postgresql"]\nvolumes:\n  dbdata:\n' ;;
    esac
  } > compose.yaml
  case $back in
    Express)
      {
        echo 'FROM node:24-slim'
        echo 'WORKDIR /app'
        if [[ $prisma = yes ]]; then
          echo 'RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*'
          echo 'COPY package*.json ./'
          echo 'RUN npm ci'
          echo 'COPY . .'
          echo 'RUN npm run db:generate && npm prune --omit=dev'
        else
          echo 'COPY package*.json ./'
          echo 'RUN npm ci --omit=dev'
          echo 'COPY . .'
        fi
        echo 'USER node'
        echo 'CMD ["node", "index.js"]'
      } > server/Dockerfile ;;
    FastAPI) printf 'FROM python:3.13-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\nCOPY . .\nCMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "5000"]\n' > server/Dockerfile ;;
  esac
  [ "$back" != none ] && printf 'node_modules\n.venv\n.env*\n__pycache__\ngenerated\n*.pem\n*.key\n' > server/.dockerignore
  return 0
}

# Recommend only what this project uses. Extension installs are opt-in.
_na_vscode() {
  local ids=() id list
  { [ "$front" != none ] || [ "$back" = Express ] || [ "$mobile" = yes ]; } && ids+=(oxc.oxc-vscode)
  [ "$tailwind" = yes ] && ids+=(bradlc.vscode-tailwindcss)
  [ "$prisma" = yes ] && ids+=(Prisma.prisma)
  [ "$mobile" = yes ] && ids+=(expo.vscode-expo-tools)
  [ "$front" = vue ] && ids+=(Vue.volar)
  [ "$back" = FastAPI ] && ids+=(ms-python.python charliermarsh.ruff)
  [ "$db" = MongoDB ] && ids+=(mongodb.mongodb-vscode)
  [ "$docker" = yes ] && ids+=(ms-azuretools.vscode-containers)
  [ ${#ids[@]} -eq 0 ] && return 0
  mkdir -p .vscode
  list=$(printf '"%s", ' "${ids[@]}")
  printf '{ "recommendations": [%s] }\n' "${list%, }" > .vscode/extensions.json
  command -v code >/dev/null || return 0
  _na_yes "Install the recommended VS Code extensions now?" || return 0
  for id in "${ids[@]}"; do
    code --install-extension "$id" || echo "Skipped extension $id"
  done
}

_na_readme() {
  {
    echo "# $name"
    echo
    if [[ $front != none ]]; then
      echo "- Web in \`client/\` — $front, $lang, Vite$([[ $tailwind = yes ]] && echo ', Tailwind CSS')"
    fi
    [[ $mobile = no ]] || echo "- Mobile in \`mobile/\` — React Native with Expo, $lang"
    [[ $back = none ]] || echo "- API in \`server/\` — $back"
    [[ $db = none ]] || echo "- Database — $db$([[ $prisma = yes ]] && echo ' with Prisma')"
    [[ $cloud = none ]] || echo "- Client SDK — $cloud"
    echo
    echo '## Local development'
    echo
    echo 'Use Node.js 24 LTS and npm. After cloning, run `npm run setup` at the project root. The generator already installed dependencies on the first run.'
    if [[ $back = FastAPI ]]; then
      echo 'FastAPI also needs Python 3 with venv support. Use Bash on Linux, WSL or macOS.'
    fi
    echo
    if [[ $docker = yes && $db != none ]]; then
      echo '- Start the local database with `docker compose up -d db`. The example credentials are for local development only.'
    fi
    echo '- Start development with `npm run dev`.'
    [[ $front = none ]] || echo '- Run the website alone with `npm run dev:front`.'
    [[ $back = none ]] || echo '- Run the API alone with `npm run dev:back`. Test `GET http://127.0.0.1:5000/api/health` in Postman or a browser.'
    if [[ $mobile = yes && ( $front != none || $back != none ) ]]; then
      echo '- Run `npm run dev:mobile` in a second terminal for the interactive Expo QR code.'
    fi
    echo '- Run `npm run check` before committing. Use `npm run security` to audit dependencies.'
    [[ $mobile = no ]] || echo '- `npm run check:mobile` bundles Android JavaScript and assets. Test on a device before shipping.'
    if [[ $docker = yes ]]; then
      echo '- Alternatively, start the containerized API with `docker compose up --build api`. Stop the local API first to free port 5000.'
    fi
    if [[ $back != none ]]; then
      echo
      echo '## API and data'
      echo
      echo 'Keep business logic and integrations in `server/services/`. Add authentication, permission checks and input validation before accepting private data. Keep AI provider keys on the server.'
      if [[ $front != none ]]; then
        echo 'Vite forwards `/api` to port 5000 locally. For a separate web host such as Vercel, deploy `client/` with output `dist/`. Set `VITE_API_URL` to the API origin and `CLIENT_ORIGIN` on the API to the exact web origin. Omit trailing slashes.'
      fi
      if [[ $mobile = yes ]]; then
        echo 'For a phone, set `EXPO_PUBLIC_API_URL` in `mobile/.env` to a reachable API origin. On trusted Wi-Fi, set `HOST` in `server/.env` to a reachable interface and use its LAN address, e.g. `http://192.168.1.20:5000`. WSL may need additional networking setup. Restart Expo and the API after changes.'
      fi
      if [[ $db != none ]]; then
        echo 'Set `DATABASE_URL` in `server/.env`. Compose points its own API at the local `db` service. Health reports API and database status separately.'
      fi
      if [[ $db = PostgreSQL ]]; then
        echo 'For hosted PostgreSQL, including Supabase, use the connection string supplied by the host.'
      fi
      if [[ $prisma = yes ]]; then
        echo
        echo 'Edit `server/prisma/schema.prisma` first. Replace the sample Note model as needed.'
        echo 'Run `npm run db:migrate` against a development database and commit the migration. Run `npm run db:generate` after schema changes. Use `npm run db:deploy` from a deployment checkout with the Prisma CLI installed. Set `DIRECT_URL` for migrations if the runtime URL uses a pooler.'
        echo 'The generator never runs a migration automatically.'
      fi
    fi
    if [[ $cloud != none ]]; then
      echo
      echo "## $cloud"
      echo
      echo "Fill each client’s \`.env\` entries from your $cloud project and restart development. The export in \`src/lib/cloud.$ext\` is null until configured."
      if [[ $cloud = Supabase ]]; then
        echo 'Import `supabase` from that module. Use a publishable key and configure row-level security before exposing data.'
        [[ $mobile = no ]] || echo 'Mobile sessions are in memory. Add persistent session storage when you implement sign-in.'
      else
        echo 'Import `firebaseApp` from that module. Use the web app configuration and set Firebase Security Rules before exposing data.'
      fi
    fi
    echo
    echo 'Only public settings belong in client apps. Never put database passwords, service keys or AI secrets in a `VITE_` or `EXPO_PUBLIC_` variable. Commit only `.env.example` placeholders.'
  } > README.md
}

_na_build() {
  export npm_config_fetch_retries=4
  mkdir -- "$dir" || return 1
  cd -- "$dir" || return 1
  cat > .gitignore <<'EOF'
node_modules/
dist/
coverage/
.expo/
.venv/
__pycache__/
.pytest_cache/
.ruff_cache/
.env
.env.*
!.env.example
server/generated/
*.pem
*.key
*.log
.DS_Store
EOF
  if [[ $front != none ]]; then _na_frontend; fi
  if [[ $mobile = yes ]]; then _na_mobile; fi
  if [[ $back != none ]]; then _na_env; fi
  case $back in Express) _na_express ;; FastAPI) _na_fastapi ;; esac
  _na_scripts
  _na_readme
  if [[ $actions = yes ]]; then _na_actions; fi
  if [[ $docker = yes ]]; then _na_docker; fi
  _na_vscode
}

newapp() {
  local name dir front back cmd status lang=JavaScript ext=js db=none
  local mobile=no tailwind=no cloud=none prisma=no push=no vis=--private actions=no docker=no
  for cmd in node npm; do
    command -v "$cmd" >/dev/null || { echo "Please install $cmd first."; return 1; }
  done
  node -e 'const [major, minor] = process.versions.node.split(".").map(Number);
    process.exit(major >= 24 || (major === 22 && minor >= 18) ? 0 : 1)' ||
    { echo "Use Node.js 24 LTS or Node.js 22.18+ on the 22.x line."; return 1; }

  read -rp 'Project name: ' name || return 1
  [[ $name =~ ^[A-Za-z0-9][A-Za-z0-9_-]*$ ]] || { echo "Use letters, numbers, - or _ only."; return 1; }
  dir="$PWD/$name"
  [[ ! -e $dir && ! -L $dir ]] || { echo "$dir already exists."; return 1; }

  _na_pick front "Web frontend" react vue none || return 1
  if _na_yes "Add a React Native app with Expo?"; then mobile=yes; fi
  if [[ $front != none || $mobile = yes ]]; then
    _na_pick lang "Client language" JavaScript TypeScript || return 1
    if [[ $lang = TypeScript ]]; then ext=ts; fi
    if [[ $front != none ]] && _na_yes "Add Tailwind CSS for the web?"; then tailwind=yes; fi
  fi
  _na_pick back "Backend (REST API)" Express FastAPI none || return 1
  if [[ $front = none && $mobile = no && $back = none ]]; then
    echo "Pick web, mobile or an API."; return 1
  fi
  if [[ $back != none ]]; then
    _na_pick db "Server database" MongoDB PostgreSQL none || return 1
    if [[ $back = Express && $db = PostgreSQL ]] && _na_yes "Use Prisma instead of plain pg?"; then prisma=yes; fi
    if [[ $back = FastAPI ]] && ! python3 -c 'import ensurepip, venv' 2>/dev/null; then
      echo "Install Python 3 and venv first. On Ubuntu, run sudo apt install python3-venv."; return 1
    fi
  fi
  if [[ $front != none || $mobile = yes ]]; then
    _na_pick cloud "Optional client SDK (for an existing cloud project)" none Supabase Firebase || return 1
  fi
  if [[ $back != none ]] && _na_yes "Add Docker setup?"; then docker=yes; fi
  if _na_yes "Add GitHub Actions CI?"; then actions=yes; fi
  if _na_yes "Create and push a GitHub repository?"; then
    command -v git >/dev/null && gh auth status >/dev/null 2>&1 ||
      { echo "Install git and check 'gh auth status' first."; return 1; }
    _na_pick vis "Repository visibility" --private --public || return 1
    push=yes
  fi
  printf '\nCreating %s  |  Web %s  |  Mobile %s  |  API %s  |  DB %s\n' "$name" "$front" "$mobile" "$back" "$db"
  ( set -e; _na_build )
  status=$?
  if (( status != 0 )); then
    echo "Setup failed. Inspect $dir and the error above. No push was attempted." >&2
    return "$status"
  fi
  cd -- "$dir" || return 1
  if [[ $push = yes ]]; then
    git init -b main && git add . && git commit -m "Initial project setup" &&
      gh repo create "$name" "$vis" --source=. --remote=origin --push ||
      { echo "Local project ready. The GitHub step failed. Check git and gh permissions."; return 1; }
  fi
  echo "Ready in $dir. Run npm run dev. See README.md for setup and checks."
  if [[ $mobile = yes && ( $front != none || $back != none ) ]]; then
    echo "In a second terminal, run npm run dev:mobile."
  fi
  if command -v code >/dev/null && _na_yes "Open in VS Code?"; then code .; fi
  return 0
}

if [[ ${BASH_SOURCE[0]} = "$0" ]]; then newapp; fi
