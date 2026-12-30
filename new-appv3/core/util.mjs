import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

export const home = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
export const version = '3.0.0-alpha.1';
export const readJSON = (filename) => JSON.parse(fs.readFileSync(filename, 'utf8'));
export const versions = readJSON(path.join(home, 'registry/dependencies.json'));
export const dependency = (name) => {
  if (!versions.npm[name]) throw Error(`Unregistered npm package: ${name}`);
  return versions.npm[name].version;
};
export const dependencies = (names) => Object.fromEntries(names.map((name) => [name, dependency(name)]));
export const requirement = (name) => `${name}==${versions.python[name.replace(/\[.*\]/, '')].version}`;
export function write(root, relative, content) {
  const target = path.resolve(root, relative);
  if (!target.startsWith(path.resolve(root) + path.sep)) throw Error(`Unsafe output path: ${relative}`);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, typeof content === 'string' ? content : JSON.stringify(content, null, 2) + '\n', { flag: 'wx' });
}
export function template(root, source, destination, replacements = {}) {
  let text = fs.readFileSync(path.join(home, 'templates', source), 'utf8');
  for (const [key, value] of Object.entries(replacements)) text = text.replaceAll(`@@${key}@@`, value);
  if(/@@[A-Z_]+@@/.test(text))throw Error(`Unresolved template token in ${source}`);
  write(root, destination, text);
}
export function run(command, args, options = {}) {
  const result = spawnSync(command, args, { stdio: 'inherit', ...options });
  if (result.error || result.status !== 0) throw Error(`${command} ${args.join(' ')} failed: ${result.error?.message || result.signal || result.status}`);
  return result;
}
export function exists(filename) {
  try { fs.lstatSync(filename); return true; } catch (error) { if (error.code === 'ENOENT') return false; throw error; }
}
