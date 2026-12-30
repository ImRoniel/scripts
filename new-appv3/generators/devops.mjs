import {write} from '../core/util.mjs';

export function devops(root,config){
  const extensions=[];
  if(config.services.some(service=>service.runtime==='node'))extensions.push('oxc.oxc-vscode');
  if(config.frontend.framework==='vue')extensions.push('Vue.volar');
  if(config.frontend.styling==='tailwind')extensions.push('bradlc.vscode-tailwindcss');
  if(config.mobile.enabled)extensions.push('expo.vscode-expo-tools');
  if(config.services.some(service=>service.runtime==='python'))extensions.push('ms-python.python','charliermarsh.ruff');
  if(config.database.adapter==='prisma')extensions.push('Prisma.prisma');
  if(config.database.engine==='mongodb')extensions.push('mongodb.mongodb-vscode');
  if(config.docker!=='none')extensions.push('ms-azuretools.vscode-containers');
  write(root,'.vscode/extensions.json',{recommendations:extensions});
  write(root,'.github/ISSUE_TEMPLATE/bug.md','---\nname: Bug report\nabout: Reproducible defect\n---\n\n## Expected behavior\n\n## Actual behavior\n\n## Reproduction and environment\n\n## Evidence (remove secrets)\n');
  write(root,'.github/ISSUE_TEMPLATE/feature.md','---\nname: Feature request\nabout: Scoped development work\n---\n\n## User story\n\n## Acceptance criteria\n\n## Dependencies\n\n## Estimate and assignee\n');
  write(root,'.github/pull_request_template.md','## Problem and resulting behavior\n\n## Linked issue\n\n## Validation evidence\n\n## Risks and migration notes\n');
  if(config.github.codeowners)write(root,'.github/CODEOWNERS','# Replace with confirmed GitHub handles before enabling ownership rules.\n');
  if(config.github.actions){
    const jobs={};
    for(const service of config.services){
      const steps=[{uses:'actions/checkout@v6'},{uses:'actions/setup-node@v6',with:{'node-version':'24'}},{run:'node scripts/setup.mjs --env-only'}];
      if(service.runtime==='python')steps.push({uses:'actions/setup-python@v6',with:{'python-version':'3.13'}},{run:`python -m pip install -r requirements-dev.txt`,'working-directory':service.directory},{run:'python -m ruff check . && python -m pytest -q','working-directory':service.directory});
      else steps.push({run:'if [ -f package-lock.json ]; then npm ci --no-audit --no-fund; else npm install --no-audit --no-fund; fi','working-directory':service.directory},...(service.id==='back' && config.database.adapter==='prisma'?[{run:'npm run db:generate','working-directory':service.directory}]:[]),{run:service.id==='mobile'?'npm run check && npm test':'npm run lint && npm run build && npm test','working-directory':service.directory});
      jobs[service.id]={'runs-on':'ubuntu-latest',steps};
      if(service.id==='back' && config.database.engine!=='none'){
        const mongodb=config.database.engine==='mongodb';
        jobs[service.id].services={database:mongodb?{image:'mongo:8',ports:['27017:27017'],options:'--health-cmd "mongosh --quiet --eval \'db.adminCommand({ping:1}).ok\'" --health-interval 5s --health-timeout 5s --health-retries 20'}:{image:'postgres:18',env:{POSTGRES_PASSWORD:'postgres',POSTGRES_DB:'newapp_test'},ports:['5432:5432'],options:'--health-cmd "pg_isready -U postgres -d newapp_test" --health-interval 5s --health-timeout 5s --health-retries 20'}};
        const url=mongodb?'mongodb://127.0.0.1:27017/newapp_test':'postgresql://postgres:postgres@127.0.0.1:5432/newapp_test';
        jobs[service.id].env={DATABASE_URL:url,TEST_DATABASE_URL:url};
      }
    }
    if(config.docker!=='none')jobs.compose={'runs-on':'ubuntu-latest',steps:[{uses:'actions/checkout@v6'},{uses:'actions/setup-node@v6',with:{'node-version':'24'}},{run:'node scripts/setup.mjs --env-only && docker compose config --quiet'}]};
    jobs.security={'runs-on':'ubuntu-latest',steps:[{uses:'actions/checkout@v6'},{uses:'actions/setup-node@v6',with:{'node-version':'24'}},{uses:'actions/setup-python@v6',with:{'python-version':'3.13'}},{run:'npm run setup && npm run security'}]};
    write(root,'.github/workflows/ci.yml',JSON.stringify({name:'CI',on:['push','pull_request'],permissions:{contents:'read'},jobs},null,2)+'\n');
  }
  if(config.docker==='none')return;
  const compose={services:{},volumes:{}};
  const dbname=config.project.name.toLowerCase()+'_dev';
  if(config.database.engine==='mongodb'){
    compose.services.db={image:'mongo:8',ports:[`127.0.0.1:${config.ports.mongodb}:27017`],volumes:['dbdata:/data/db'],healthcheck:{test:['CMD','mongosh','--quiet','--eval','db.adminCommand({ping:1}).ok'],interval:'5s',timeout:'5s',retries:20}};compose.volumes.dbdata={};
  }
  if(config.database.engine==='postgresql'){
    compose.services.db={image:'postgres:18',environment:{POSTGRES_USER:'postgres',POSTGRES_PASSWORD:'postgres',POSTGRES_DB:dbname},ports:[`127.0.0.1:${config.ports.postgresql}:5432`],volumes:['dbdata:/var/lib/postgresql'],healthcheck:{test:['CMD-SHELL',`pg_isready -U postgres -d ${dbname}`],interval:'5s',timeout:'5s',retries:20}};compose.volumes.dbdata={};
  }
  if(config.docker!=='database')for(const service of config.services){
    if(service.id==='mobile' || (service.id==='front' && config.docker!=='full') || (['ai','api','chain'].includes(service.id) && config.docker==='backend'))continue;
    const key=service.id==='back'?'api':service.id==='api'?'python-api':service.id;
    const environment={HOST:'0.0.0.0',PORT:String(service.port)};
    const container={build:`./${service.directory}`,environment,env_file:[`./${service.directory}/.env`],init:true,stop_grace_period:'12s',healthcheck:{test:service.runtime==='node'?['CMD','node','-e',service.id==='chain'?`fetch('http://127.0.0.1:${service.port}',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'eth_chainId',params:[]})}).then(response=>process.exit(response.ok?0:1)).catch(()=>process.exit(1))`:`fetch('http://127.0.0.1:${service.port}/${service.id==='front'?'':'health'}').then(response=>process.exit(response.ok?0:1)).catch(()=>process.exit(1))`]:['CMD','python','-c',`import urllib.request; urllib.request.urlopen('http://127.0.0.1:${service.port}/health', timeout=3)`],interval:'5s',timeout:'5s',retries:30,start_period:'10s'}};
    if(['api','front','chain'].includes(key))container.ports=[`127.0.0.1:${service.port}:${service.port}`];
    if(service.id==='back'){
      if(config.database.engine!=='none'){environment.DATABASE_URL=config.database.engine==='mongodb'?`mongodb://db:27017/${dbname}`:`postgresql://postgres:postgres@db:5432/${dbname}`;container.depends_on={db:{condition:'service_healthy'}};}
      if(config.ai.enabled && ['services','full'].includes(config.docker))environment.AI_URL=`http://ai:${config.ports.ai}`;
      if(config.blockchain.enabled && ['services','full'].includes(config.docker))environment.CHAIN_RPC_URL=`http://chain:${config.ports.blockchain}`;
      if(config.storage.provider!=='none'){container.volumes=['privatefiles:/app/.data'];compose.volumes.privatefiles={};}
    }
    if(service.id==='front')environment.API_PROXY_TARGET=`http://api:${config.ports.backend}`;
    compose.services[key]=container;
    let dockerfile;
    if(service.runtime==='python')dockerfile=`FROM python:3.13-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\nRUN useradd --uid 10001 --create-home app\nCOPY --chown=app:app . .\nUSER app\nCMD ["uvicorn", "${service.id==='ai'?'app.main':'main'}:app", "--host", "0.0.0.0", "--port", "${service.port}"]\n`;
    else {
      let build='';let command=['npm','start'];
      if(service.id==='chain'){build='RUN npm run compile\n';command=['npx','hardhat','node','--hostname','0.0.0.0','--port',String(service.port)];}
      else if(service.id==='front'){build='RUN npm run build\n';command=['npm','run','dev','--','--host','0.0.0.0'];}
      else {build=(config.database.adapter==='prisma'?'RUN npm run db:generate\n':'')+'RUN npm run build\n';}
      dockerfile=`FROM node:24-slim\nARG NODE_OPTIONS\nWORKDIR /app\n${config.database.adapter==='prisma' && service.id==='back'?'RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*\n':''}COPY package*.json ./\nRUN if [ -f package-lock.json ]; then npm ci --no-audit; else npm install --no-audit; fi\nCOPY . .\n${build}RUN mkdir -p /app/.data && chown -R node:node /app\nUSER node\nCMD ${JSON.stringify(command)}\n`;
    }
    write(root,`${service.directory}/Dockerfile`,dockerfile);
    write(root,`${service.directory}/.dockerignore`,'node_modules\n.venv\n.env\n.env.*\n.data\ndist\n__pycache__\n*.pem\n*.key\n');
  }
  if(Object.keys(compose.volumes).length===0)delete compose.volumes;
  write(root,'docker-compose.yml',JSON.stringify(compose,null,2)+'\n');
}
