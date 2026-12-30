import {write,template,dependencies} from '../core/util.mjs';

export function tooling(root,config){
  const tasks={};const scripts={setup:'node scripts/setup.mjs',doctor:'node scripts/doctor.mjs',format:'prettier --write .'};
  const add=(name,steps,concurrent=false)=>{tasks[name]={steps,concurrent};scripts[name]=`node scripts/tasks.mjs ${name}`;};
  const npm=(service,task)=>({command:'npm',args:['run',task],directory:service.directory});
  const python=(service,module,...args)=>({command:'.venv/bin/python',args:['-m',module,...args],directory:service.directory});
  const builds=[];const tests=[];const lint=[];const security=[{command:'npm',args:['audit','--audit-level=high']}];const dev=[];const all=[];
  for(const service of config.services){
    let development;
    if(service.runtime==='node'){
      development=npm(service,'dev');security.push({command:'npm',args:['audit','--audit-level=high'],directory:service.directory});
      tests.push(npm(service,'test'));add(`test:${service.id}`,[npm(service,'test')]);
      if(service.id==='mobile'){add('check:mobile',[npm(service,'check')]);builds.push(npm(service,'check'));}
      else {builds.push(npm(service,'build'));lint.push(npm(service,'lint'));add(`check:${service.id}`,[npm(service,'build'),npm(service,'test')]);}
    }else{
      development={command:'.venv/bin/python',args:['dev.py'],directory:service.directory};
      const check=python(service,'pytest','-q');tests.push(check);add(`test:${service.id}`,[check]);
      lint.push(python(service,'ruff','check','.'));security.push(python(service,'pip_audit','-r','requirements.txt'));
      add(`check:${service.id}`,[python(service,'ruff','check','.'),check]);
    }
    add(`dev:${service.id}`,[development],true);all.push(development);if(service.id!=='mobile' && service.id!=='chain')dev.push(development);
    if(service.id==='ai'){add('ai:train',[python(service,'training.train')]);add('ai:evaluate',[python(service,'evaluation.evaluate')]);}
    if(service.id==='chain'){add('chain:compile',[npm(service,'compile')]);if(config.blockchain.template!=='empty')add('chain:deploy',[npm(service,'deploy'),npm(service,'sync-abi')]);}
    if(service.id==='back' && config.backend.framework==='express'){
      if(config.database.engine!=='none')add('db:seed',[npm(service,'db:seed')]);
      if(config.database.adapter==='prisma')for(const command of ['generate','migrate','deploy','validate'])add(`db:${command}`,[npm(service,`db:${command}`)]);
    }
  }
  add('dev',dev.length?dev:all,true);add('dev:all',all,true);
  if(builds.length)add('build',builds);if(lint.length)add('lint',lint);add('test',tests);add('check',[...lint,...builds,...tests]);add('verify',[...lint,...builds,...tests]);add('security',security);
  if(['comprehensive','research'].includes(config.testing) && config.frontend.framework!=='none'){
    scripts['test:e2e']='playwright test';
    const front=config.services.find(service=>service.id==='front');
    write(root,'playwright.config.ts',`import {defineConfig} from '@playwright/test';\nexport default defineConfig({testDir:'tests/e2e',use:{channel:'chromium',baseURL:'http://127.0.0.1:${front.port}'},webServer:{command:'npm --prefix ${front.directory} run dev',url:'http://127.0.0.1:${front.port}',reuseExistingServer:!process.env.CI}});\n`);
    write(root,'tests/e2e/app.spec.ts',`import {test,expect} from '@playwright/test';\ntest('dashboard is accessible and responsive',async({page})=>{const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));await page.goto('/');await expect(page.getByRole('heading',{level:1})).toBeVisible();${config.frontend.charts==='echarts'?"await expect(page.locator('.chart canvas').first()).toBeVisible();":''}await page.setViewportSize({width:390,height:844});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBeTruthy();expect(errors).toEqual([]);});\n`);
  }
  write(root,'package.json',{name:config.project.name.toLowerCase(),version:'0.1.0',private:true,type:'module',engines:{node:config.cloud==='firebase'?'>=24.12.0':'^22.18.0 || >=24.0.0'},scripts,devDependencies:dependencies(['prettier',...(['comprehensive','research'].includes(config.testing)&&config.frontend.framework!=='none'?['@playwright/test']:[])])});
  write(root,'scripts/tasks.json',tasks);
  for(const name of ['setup','tasks','doctor'])template(root,`project/${name}.mjs`,`scripts/${name}.mjs`);
  write(root,'setup-env.cjs',"const {spawnSync}=require('node:child_process');const result=spawnSync(process.execPath,['scripts/setup.mjs','--env-only'],{stdio:'inherit'});process.exitCode=result.status;\n");
  write(root,'.prettierignore','node_modules\n.venv\ndist\nartifacts\ncache\nnewapp.config.json\n*.csv\npackage-lock.json\nmodels\n');
  write(root,'.env.example','COMPOSE_PROJECT_NAME=\n');
  write(root,'.gitignore','node_modules/\ndist/\ncoverage/\n.expo/\n.venv/\n__pycache__/\n.pytest_cache/\n.ruff_cache/\n.env\n.env.*\n!.env.example\n.data/\nprivate/\n*.pem\n*.key\n*.log\n*.joblib\n*.pkl\nartifacts/\ncache/\ngenerated/\nplaywright-report/\ntest-results/\n.newapp-failed.json\n.DS_Store\n');
}
