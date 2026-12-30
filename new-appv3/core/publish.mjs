import path from 'node:path';
import { readJSON, run } from './util.mjs';
export function publish(config, output) {
  const options = {cwd:output};
  if(config.github.init) run('git',['init','-b','main'],options);
  if(config.github.commit) { run('git',['add','.'],options); run('git',['commit','-m','Initial project setup'],options); }
  if(config.github.create) { run('gh',['auth','status'],options); run('gh',['repo','create',config.project.name,`--${config.github.visibility}`,'--source=.','--remote=origin'],options); }
  if(config.github.push) run('git',['push','-u','origin','main'],options);
  if(config.editor.installExtensions) for (const extension of readJSON(path.join(output,'.vscode/extensions.json')).recommendations) run('code',['--install-extension',extension],options);
  if(config.editor.open) run('code',[output],options);
}
