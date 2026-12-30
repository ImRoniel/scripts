import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {randomBytes,randomUUID} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {home,readJSON} from '../core/util.mjs';

const root=path.resolve(process.argv[2]||path.join(home,'.work/torquechain'));const children=[];let browser;
if(!root.startsWith(path.join(home,'.work')+path.sep))throw Error('Browser fixtures must be inside .work');
const config=readJSON(path.join(root,'newapp.config.json'));const framework=config.frontend.framework;
const authUrl='http://127.0.0.1:31573'+config.backend.apiPrefix+'/auth';
const result={testIdentifier:'BROWSER-AUTH-'+framework,configurationIdentifier:config.project.name,description:'Real Chromium registration, login, persistent session and logout through '+framework,expectedOutcome:'Browser UI works with live session backend and disposable MongoDB',actualOutcome:'',executionStatus:'NOT RUN',dependencyVersions:{node:process.version},failureReason:null,mockedVersusLive:'Live Chromium, Vite, Express and MongoDB; no auth mocks'};
const logfile=fs.openSync(path.join(home,'.work/browser-auth.log'),'w');
function start(command,args,directory,env={}){const child=spawn(command,args,{cwd:path.join(root,directory),env:{...process.env,...env},stdio:['ignore',logfile,logfile],detached:true});children.push(child);}
async function wait(url){for(let attempt=0;attempt<100;attempt++){try{if((await fetch(url,{signal:AbortSignal.timeout(1000)})).ok)return;}catch{}await new Promise(resolve=>setTimeout(resolve,100));}throw Error('Unavailable: '+url);}
try{
  start('node',[config.backend.language==='typescript'?'dist/index.js':'index.js'],'server',{PORT:'31600',HOST:'127.0.0.1',CLIENT_ORIGIN:'http://127.0.0.1:31573',DATABASE_URL:'mongodb://127.0.0.1:29117/newapp_browser_test',SESSION_SECRET:randomBytes(48).toString('hex')});
  start('node',['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','31573','--strictPort'],'client',{API_PROXY_TARGET:'http://127.0.0.1:31600'});
  await wait('http://127.0.0.1:31600/ready');await wait('http://127.0.0.1:31573');
  const {chromium}=await import(pathToFileURL(path.join(home,'.work/torquechain/node_modules/playwright/index.mjs')).href);browser=await chromium.launch({channel:'chromium',headless:true});const page=await browser.newPage();
  await page.goto('http://127.0.0.1:31573/auth');await page.getByRole('button',{name:'Register',exact:true}).click();
  await page.getByLabel('Name',{exact:true}).fill('Synthetic Browser User');await page.getByLabel('Email',{exact:true}).fill(randomUUID()+'@example.test');await page.getByLabel('Password',{exact:true}).fill('Synthetic-browser-password-123');
  await page.getByRole('button',{name:'Create account',exact:true}).click();await page.getByText('Signed in.',{exact:true}).waitFor();
  const identity=await page.request.get(authUrl+'/me');assert.equal(identity.status(),200);assert.equal((await identity.json()).role,config.authentication.registrationRole);
  await page.getByRole('button',{name:'Logout',exact:true}).click();await page.getByText('Signed out.',{exact:true}).waitFor();assert.equal((await page.request.get(authUrl+'/me')).status(),401);
  await page.getByRole('button',{name:'Use existing account',exact:true}).click();await page.getByRole('button',{name:'Sign in',exact:true}).click();await page.getByText('Signed in.',{exact:true}).waitFor();
  assert.equal((await page.request.post(authUrl+'/logout')).status(),403);
  assert.equal((await page.request.get(authUrl+'/me')).status(),200);
  if(framework==='react'){await page.getByRole('link',{name:'Overview',exact:true}).click();await page.locator('.chart canvas').first().waitFor();}
  result.executionStatus='PASS';result.actualOutcome='Registration, logout, login, session identity and CSRF rejection passed in Chromium';
}catch(error){result.executionStatus='FAIL';result.actualOutcome=error.message;result.failureReason=error.stack;process.exitCode=1;}
finally{
  await browser?.close();for(const child of children)try{process.kill(-child.pid,'SIGTERM');}catch{}await new Promise(resolve=>setTimeout(resolve,500));fs.closeSync(logfile);
  const {MongoClient}=await import(pathToFileURL(path.join(root,'server/node_modules/mongodb/lib/index.js')).href);const client=new MongoClient('mongodb://127.0.0.1:29117');await client.connect();await client.db('newapp_browser_test').dropDatabase();await client.close();
  const filename=path.join(home,'docs/results/extended.json');const records=fs.existsSync(filename)?readJSON(filename):[];const index=records.findIndex(record=>record.testIdentifier===result.testIdentifier);if(index<0)records.push(result);else records[index]=result;fs.writeFileSync(filename,JSON.stringify(records,null,2)+'\n');console.log(result.executionStatus,result.description);
}
