import fs from 'node:fs';
import {ContractFactory,JsonRpcProvider,Wallet} from 'ethers';
import 'dotenv/config';

const provider=new JsonRpcProvider(process.env.CHAIN_RPC_URL || 'http://127.0.0.1:8545');
try {
  const network=await provider.getNetwork();
  if(network.chainId!==31337n && process.env.ALLOW_PUBLIC_DEPLOY!=='true')throw Error('Public deployment disabled. Explicit ALLOW_PUBLIC_DEPLOY=true and credentials are required.');
  const signer=network.chainId===31337n?await provider.getSigner():process.env.CHAIN_PRIVATE_KEY?new Wallet(process.env.CHAIN_PRIVATE_KEY,provider):null;
  if(!signer)throw Error('No deployment signer configured');
  const artifact=JSON.parse(fs.readFileSync('artifacts/contracts/DocumentRegistry.sol/DocumentRegistry.json','utf8'));
  const contract=await new ContractFactory(artifact.abi,artifact.bytecode,signer).deploy();
  const receipt=await contract.deploymentTransaction().wait();
  const deployment={chainId:Number(network.chainId),address:await contract.getAddress(),transactionHash:receipt.hash,blockNumber:receipt.blockNumber,abi:artifact.abi};
  fs.mkdirSync('deployments',{recursive:true});
  fs.writeFileSync(`deployments/${network.chainId}.json`,JSON.stringify(deployment,null,2)+'\n');
  console.log(JSON.stringify(deployment,null,2));
} finally {provider.destroy();}
