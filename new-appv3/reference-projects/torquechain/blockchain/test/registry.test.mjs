import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import net from 'node:net';
import {spawn} from 'node:child_process';
import {createHash,randomBytes} from 'node:crypto';
import {ContractFactory,JsonRpcProvider} from 'ethers';

test('live local registry permissions, immutable keys, matching and changed bytes', {timeout:60000}, async(context)=>{
  const listener=net.createServer();await new Promise(resolve=>listener.listen(0,'127.0.0.1',resolve));const port=listener.address().port;await new Promise(resolve=>listener.close(resolve));
  const child=spawn('npm',['exec','--','hardhat','node','--hostname','127.0.0.1','--port',String(port)],{stdio:'ignore',detached:true});
  const provider=new JsonRpcProvider(`http://127.0.0.1:${port}`,31337,{staticNetwork:true});
  context.after(async()=>{provider.destroy();try{process.kill(-child.pid,'SIGTERM');}catch{}await new Promise(resolve=>{if(child.exitCode!==null)return resolve();child.once('exit',resolve);setTimeout(()=>{try{process.kill(-child.pid,'SIGKILL');}catch{}resolve();},3000).unref();});});
  let ready=false;
  for(let attempt=0;attempt<100;attempt++){try{await provider.getBlockNumber();ready=true;break;}catch{await new Promise(resolve=>setTimeout(resolve,100));}}
  assert.ok(ready,'Hardhat JSON-RPC must start');
  const artifact=JSON.parse(fs.readFileSync('artifacts/contracts/DocumentRegistry.sol/DocumentRegistry.json','utf8'));
  const signer=await provider.getSigner(0);const unauthorized=await provider.getSigner(1);
  const contract=await new ContractFactory(artifact.abi,artifact.bytecode,signer).deploy();await contract.waitForDeployment();
  const key='0x'+randomBytes(32).toString('hex');
  const fingerprint='0x'+createHash('sha256').update('synthetic supporting document').digest('hex');
  assert.equal((await contract.getDocument(key)).exists,false);
  await assert.rejects(contract.connect(unauthorized).registerDocument(key,fingerprint));
  const transaction=await contract.registerDocument(key,fingerprint);const receipt=await transaction.wait();
  assert.equal(receipt.status,1);assert.equal(receipt.logs.length,1);
  assert.equal(await contract.verifyDocument(key,fingerprint),true);
  assert.equal(await contract.verifyDocument(key,'0x'+createHash('sha256').update('modified copy').digest('hex')),false);
  await assert.rejects(contract.registerDocument(key,fingerprint));
  await assert.rejects(contract.connect(unauthorized).authorizeRegistrar(await unauthorized.getAddress()));
  await (await contract.authorizeRegistrar(await unauthorized.getAddress())).wait();
  await (await contract.connect(unauthorized).registerDocument('0x'+randomBytes(32).toString('hex'),fingerprint)).wait();
  await (await contract.revokeRegistrar(await unauthorized.getAddress())).wait();
  await assert.rejects(contract.connect(unauthorized).registerDocument('0x'+randomBytes(32).toString('hex'),fingerprint));
});
