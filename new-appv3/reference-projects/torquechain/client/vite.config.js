import {defineConfig} from 'vitest/config';
import plugin from '@vitejs/plugin-react';
import {fileURLToPath} from 'node:url';
import tailwindcss from '@tailwindcss/vite';
export default defineConfig({plugins:[plugin(), tailwindcss()],resolve:{alias:{'@':fileURLToPath(new URL('./src',import.meta.url))}},server:{proxy:{'/api':process.env.API_PROXY_TARGET || 'http://127.0.0.1:5000'}},test:{environment:'jsdom'}});
