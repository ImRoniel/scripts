import { spawnSync } from 'node:child_process';
import net from 'node:net';
import fs from 'node:fs';
import path from 'node:path';

export async function doctor(config, output, display = true) {
  const findings = [];
  const add = (tool, status, detail) => findings.push({tool,status,detail});
  const [major, minor] = process.versions.node.split('.').map(Number);
  add('Node.js', (major === 22 && minor >= 18) || major >= 24 ? 'READY' : 'CONFLICT', process.version);
  if(config?.mobile.enabled && major===24 && minor<3)add('React Native runtime','CONFLICT','Selected React Native requires Node 24.3+ on the 24.x line');
  if(config?.cloud==='firebase')add('Firebase runtime',major>24 || (major===24 && minor>=12)?'READY':'CONFLICT','Selected Firebase dependencies require Node.js 24.12+');
  const python = config?.services.some((service) => service.runtime === 'python');
  const checks = [ ['Bash','bash',['--version'],true],['npm','npm',['--version'],true],['Python venv','python3',['-c','import sys,venv,ensurepip; assert sys.version_info >= (3,12), "Python 3.12+ required"; print(sys.version.split()[0]+"; venv ready")'],python],['Git','git',['--version'],config?.github.init],['GitHub CLI','gh',['--version'],config?.github.create],['Docker','docker',['info','--format','{{.ServerVersion}}'],config?.docker !== 'none' && !!config],['Docker Compose','docker',['compose','version'],config?.docker !== 'none' && !!config],['VS Code','code',['--version'],config?.editor.open || config?.editor.installExtensions] ];
  for (const [tool,command,args,required] of checks) {
    if (!required && config) { add(tool,'SKIPPED','Not required by selected configuration'); continue; }
    const result = spawnSync(command,args,{encoding:'utf8',timeout:12000});
    add(tool, result.status === 0 ? 'READY' : required ? 'MISSING' : 'WARNING', result.status === 0 ? result.stdout.split('\n')[0] : result.error?.message || 'Unavailable');
  }
  if(config?.github.create) {
    const result = spawnSync('gh',['auth','status'],{stdio:'ignore',timeout:10000});
    add('GitHub authentication',result.status === 0 ? 'READY':'MISSING','Run gh auth login before remote creation');
  }
  if (config) for (const service of config.services) {
    await new Promise((resolve) => {
      const server = net.createServer();
      server.once('error', () => { add(`Port ${service.port}`,'WARNING',`${service.id}: occupied; choose another port before starting`); resolve(); });
      server.listen(service.port,'127.0.0.1',() => server.close(() => { add(`Port ${service.port}`,'READY',service.id); resolve(); }));
    });
  }
  if(output) {
    let parent = path.resolve(output);
    while(!fs.existsSync(parent)) parent = path.dirname(parent);
    try { fs.accessSync(parent,fs.constants.W_OK); add('Destination','READY',parent); } catch { add('Destination','MISSING','Parent is not writable'); }
  }
  if(display) for(const finding of findings) console.log(`${finding.status.padEnd(8)} ${finding.tool}: ${finding.detail}`);
  return findings;
}
