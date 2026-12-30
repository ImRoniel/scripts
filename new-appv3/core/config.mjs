import path from 'node:path';
import { readJSON, home, version } from './util.mjs';

export const defaults = {
  schemaVersion: 1, generatorVersion: version, preset: null,
  project: { name: '', description: '', architecture: 'client-server', layout: 'classic' },
  frontend: { framework: 'none', language: 'javascript', styling: 'css', ui: 'none', router: false, forms: false, query: false, http: 'fetch', state: 'none', icons: false, charts: 'none', starter: 'blank' },
  mobile: { enabled: false, language: 'javascript', router: false },
  backend: { framework: 'none', language: 'javascript', organization: 'mvc', apiPrefix: '/api', openapi: false },
  database: { engine: 'none', adapter: 'auto' },
  authentication: { strategy: 'none', authorization: 'authenticated', roles: ['USER','ADMIN'], registrationRole: 'USER' },
  cloud: 'none', storage: { provider: 'none', hashing: true, versioning: true, maxUploadBytes: 5242880 },
  ai: { enabled: false, type: 'training-inference', demonstrations: ['anomaly','regression','baseline'], jupyter: false, matplotlib: false },
  additionalApi: false,
  blockchain: { enabled: false, template: 'registry' },
  ports: { frontend: 5173, backend: 5000, ai: 8000, additionalApi: 8001, blockchain: 8545, mongodb: 27017, postgresql: 5432, mobile: 8081 },
  testing: 'standard', docker: 'none', documentation: 'developer', research: false,
  github: { actions: false, init: false, commit: false, create: false, push: false, visibility: 'private', codeowners: false },
  editor: { open: false, installExtensions: false },
  deployment: [], services: [],
};

export const dimensions = {
  'project.architecture': ['single','client-server','modular-monolith','modular-services','multi-client','independent-services'],
  'project.layout': ['classic','workspace','single'],
  'frontend.framework': ['none','react','vue'], 'frontend.language': ['javascript','typescript'],
  'frontend.styling': ['css','modules','tailwind'], 'frontend.ui': ['none','shadcn'],
  'frontend.http': ['fetch','axios'], 'frontend.state': ['none','zustand','redux','pinia'],
  'frontend.charts': ['none','echarts','chartjs','recharts'],
  'frontend.starter': ['blank','landing','dashboard','authentication','dashboard-auth'],
  'backend.framework': ['none','express','fastapi'], 'backend.language': ['javascript','typescript'],
  'backend.organization': ['minimal','mvc','layered','modular','clean'],
  'mobile.language': ['javascript','typescript'],
  'database.engine': ['none','mongodb','postgresql'], 'database.adapter': ['auto','none','mongoose','pg','prisma','pymongo','psycopg'],
  'authentication.strategy': ['none','session'], 'authentication.authorization': ['authenticated','rbac','grants'],
  cloud: ['none','supabase','firebase'], 'storage.provider': ['none','local','supabase'],
  'ai.type': ['api','training','inference','training-inference','analytics'],
  'blockchain.template': ['empty','simple','registry'],
  testing: ['minimal','standard','comprehensive','research'],
  docker: ['none','database','backend','services','full'], documentation: ['minimal','developer','professional','academic'],
  'github.visibility': ['private','public'],
};
export function get(object, key) { return key.split('.').reduce((value, part) => value?.[part], object); }
export function set(object, key, value) {
  const parts = key.split('.');
  if (parts.some((part) => ['__proto__','constructor','prototype'].includes(part))) throw Error('Unsafe configuration key');
  let target = object;
  for (const part of parts.slice(0, -1)) {
    if (!target[part] || typeof target[part] !== 'object' || Array.isArray(target[part])) throw Error(`Unknown configuration key: ${key}`);
    target = target[part];
  }
  if (!Object.hasOwn(target, parts.at(-1))) throw Error(`Unknown configuration key: ${key}`);
  target[parts.at(-1)] = value;
}
export function merge(base, input, prefix = '') {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw Error(`Expected object at ${prefix || 'configuration'}`);
  const output = structuredClone(base);
  for (const [key, value] of Object.entries(input)) {
    if (!Object.hasOwn(base, key)) throw Error(`Unknown configuration key: ${prefix}${key}`);
    if (base[key] !== null && typeof base[key] === 'object' && !Array.isArray(base[key])) output[key] = merge(base[key], value, `${prefix}${key}.`);
    else {
      if (base[key] !== null && (typeof value !== typeof base[key] || Array.isArray(value) !== Array.isArray(base[key]))) throw Error(`Invalid type for ${prefix}${key}`);
      output[key] = value;
    }
  }
  return output;
}
export function preset(identifier) {
  if (!/^[a-z][a-z0-9-]*$/.test(identifier)) throw Error('Invalid preset identifier');
  return merge(defaults, readJSON(path.join(home, 'presets', `${identifier}.json`)));
}
export function normalize(input) {
  const config = merge(defaults, input);
  if (config.schemaVersion !== 1) throw Error('Unsupported schemaVersion; expected 1');
  config.generatorVersion = version;
  if (config.database.adapter === 'auto') {
    config.database.adapter = config.database.engine === 'none' ? 'none' : config.backend.framework === 'fastapi' ? (config.database.engine === 'mongodb' ? 'pymongo' : 'psycopg') : (config.database.engine === 'mongodb' ? 'mongoose' : 'pg');
  }
  config.services = serviceDefinitions(config);
  return config;
}
export function serviceDefinitions(config) {
  const workspace = config.project.layout === 'workspace';
  const applications = [];
  const add = (id, directory, runtime, port) => applications.push({ id, directory: workspace ? `apps/${directory}` : directory, runtime, port });
  if (config.frontend.framework !== 'none') add('front', 'client', 'node', config.ports.frontend);
  if (config.mobile.enabled) add('mobile', 'mobile', 'node', config.ports.mobile);
  if (config.backend.framework !== 'none') add('back', 'server', config.backend.framework === 'express' ? 'node' : 'python', config.ports.backend);
  if (config.additionalApi) add('api', 'python-api', 'python', config.ports.additionalApi);
  if (config.ai.enabled) add('ai', 'ai-service', 'python', config.ports.ai);
  if (config.blockchain.enabled) add('chain', 'blockchain', 'node', config.ports.blockchain);
  if (config.project.layout === 'single' && applications.length === 1) applications[0].directory = 'app';
  return applications;
}
export function validate(config) {
  const errors = [];
  const require = (condition, message) => { if (!condition) errors.push(message); };
  require(/^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/.test(config.project.name), 'Project name: use 1–100 letters, numbers, hyphens or underscores, starting with a letter or number.');
  require(config.project.description.length <= 1000 && !/[\x00-\x08]/.test(config.project.description), 'Description must be at most 1000 printable characters.');
  for (const [key, values] of Object.entries(dimensions)) require(values.includes(get(config,key)), `${key}: expected ${values.join(', ')}`);
  require(config.preset === null || (typeof config.preset === 'string' && /^[a-z][a-z0-9-]*$/.test(config.preset)), 'Invalid preset identifier');
  require(config.services.length > 0, 'Select at least one web, mobile, backend, AI or blockchain application.');
  require(config.project.layout !== 'single' || config.services.length === 1, 'Single layout requires exactly one application.');
  require(/^\/[A-Za-z0-9/_-]*[A-Za-z0-9]$/.test(config.backend.apiPrefix), 'API prefix must be a path such as /api/v1.');
  const front = config.frontend;
  require(front.ui !== 'shadcn' || (front.framework === 'react' && front.styling === 'tailwind'), 'shadcn/ui requires React and Tailwind.');
  require(!['zustand','redux'].includes(front.state) || front.framework === 'react', 'Zustand/Redux require React.');
  require(front.state !== 'pinia' || front.framework === 'vue', 'Pinia requires Vue.');
  require(front.charts !== 'recharts' || front.framework === 'react', 'Recharts requires React.');
  require(!front.icons || front.framework === 'react', 'Lucide React icons require React.');
  require(front.framework !== 'none' || !(front.router || front.forms || front.query || front.icons || front.ui !== 'none' || front.charts !== 'none' || front.state !== 'none' || front.styling !== 'css' || front.starter !== 'blank'), 'Frontend options require a selected frontend.');
  require(!config.mobile.router || config.mobile.enabled, 'Expo Router requires mobile.');
  require(config.cloud === 'none' || front.framework !== 'none' || config.mobile.enabled, 'Client cloud SDK requires web or mobile.');
  require(config.database.engine === 'none' || config.backend.framework !== 'none', 'A database requires a main backend.');
  const validAdapters = config.backend.framework === 'fastapi' ? {none:['none'],mongodb:['pymongo'],postgresql:['psycopg']} : {none:['none'],mongodb:['mongoose'],postgresql:['pg','prisma']};
  require(validAdapters[config.database.engine]?.includes(config.database.adapter), 'Database adapter is incompatible with the backend/database selection.');
  const auth = config.authentication;
  require(auth.strategy === 'none' || (config.backend.framework === 'express' && config.database.engine !== 'none'), 'Session authentication requires Express and MongoDB or PostgreSQL for persistent identity/session storage.');
  require(auth.authorization === 'authenticated' || auth.strategy === 'session', 'RBAC and resource grants require session authentication.');
  require(Array.isArray(auth.roles) && auth.roles.length > 0 && auth.roles.length <= 30 && auth.roles.every((role) => typeof role === 'string' && /^[A-Z][A-Z0-9_]{0,31}$/.test(role)) && new Set(auth.roles).size === auth.roles.length, 'Roles must be unique uppercase identifiers.');
  require(auth.roles.includes(auth.registrationRole) && !['ADMIN','SUPERADMIN','ROOT'].includes(auth.registrationRole), 'Public registration must use a configured non-administrative role.');
  require(config.storage.provider === 'none' || auth.strategy === 'session', 'Private storage requires session authentication.');
  require(!config.blockchain.enabled || config.storage.hashing, 'Blockchain registration requires SHA-256 hashing.');
  require(Number.isSafeInteger(config.storage.maxUploadBytes) && config.storage.maxUploadBytes > 0 && config.storage.maxUploadBytes <= 52428800, 'Upload size must be an integer from 1 to 52428800 bytes.');
  require(config.ai.demonstrations.every((value) => ['classification','regression','clustering','anomaly','baseline'].includes(value)) && new Set(config.ai.demonstrations).size === config.ai.demonstrations.length, 'Invalid or duplicate AI demonstrations.');
  require(config.deployment.length<=5 && new Set(config.deployment).size===config.deployment.length && config.deployment.every((value) => ['vercel','api','ai','atlas','supabase'].includes(value)), 'Unsupported or duplicate deployment target.');
  require(!['authentication','dashboard-auth'].includes(front.starter) || auth.strategy === 'session', 'Authentication frontend requires the session backend.');
  require(config.docker !== 'database' || config.database.engine !== 'none', 'Database-only Docker requires a database.');
  require(config.docker === 'none' || config.docker === 'full' || config.database.engine !== 'none' || config.services.some((service) => ['back','api','ai','chain'].includes(service.id)), 'Selected Docker profile has no services.');
  const ports = config.services.map((service) => service.port);
  if(config.database.engine !== 'none') ports.push(config.ports[config.database.engine]);
  for (const [key, port] of Object.entries(config.ports)) require(Number.isInteger(port) && port >= 1024 && port <= 65535, `ports.${key}: expected an integer from 1024 to 65535`);
  require(new Set(ports).size === ports.length, 'Duplicate ports among selected services.');
  require(!config.github.commit || config.github.init, 'Initial commit requires local Git initialization.');
  require(!config.github.create || config.github.init, 'Remote repository creation requires local Git initialization.');
  require(!config.github.push || (config.github.create && config.github.commit), 'Publishing requires repository creation and an initial commit.');
  if (errors.length) throw Error(errors.join('\n'));
  return config;
}
