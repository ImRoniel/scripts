import {Contract,FetchRequest,JsonRpcProvider,Wallet} from 'ethers';

export const registryAbi=[
  'function registerDocument(bytes32 key, bytes32 fingerprint)',
  'function getDocument(bytes32 key) view returns (bytes32 fingerprint,address registrar,uint256 timestamp,bool exists)',
  'function verifyDocument(bytes32 key,bytes32 fingerprint) view returns (bool)',
];
export async function registryClient() {
  const address=process.env.CONTRACT_ADDRESS;
  if(!address)throw Error('Contract not configured');
  const connection=new FetchRequest(process.env.CHAIN_RPC_URL || 'http://127.0.0.1:@@CHAIN_PORT@@');connection.timeout=5000;
  const provider=new JsonRpcProvider(connection,undefined,{batchMaxCount:1});
  const network=await provider.getNetwork();
  if(network.chainId!==BigInt(process.env.CHAIN_ID || '31337')){provider.destroy();throw Error('Chain ID mismatch');}
  if(await provider.getCode(address)==='0x'){provider.destroy();throw Error('Contract is absent on this network; redeploy after local chain reset');}
  const contract=new Contract(address,registryAbi,provider);
  return {provider,contract,network};
}
export async function verifyDocument(key:string,fingerprint:string,transactionHash?:string) {
  let client:Awaited<ReturnType<typeof registryClient>> | undefined;
  try {
    client=await registryClient();const record=await client.contract.getDocument(key);
    if(!record.exists){if(transactionHash && !await client.provider.getTransactionReceipt(transactionHash))return {status:'PENDING'};return {status:'UNREGISTERED'};}
    return {status:record.fingerprint.toLowerCase()===('0x'+fingerprint).toLowerCase()?'VERIFIED':'MISMATCH',chainId:Number(client.network.chainId),contractAddress:process.env.CONTRACT_ADDRESS};
  } catch {return {status:'UNAVAILABLE'};} finally {client?.provider.destroy();}
}
export async function registerDocument(key:string,fingerprint:string,onSubmitted:(hash:string)=>Promise<void>) {
  let client:Awaited<ReturnType<typeof registryClient>> | undefined;
  try {
    client=await registryClient();const existing=await client.contract.getDocument(key);
    if(existing.exists)return {status:existing.fingerprint.toLowerCase()===('0x'+fingerprint).toLowerCase()?'VERIFIED':'MISMATCH'};
    const local=client.network.chainId===31337n && process.env.LOCAL_CHAIN_SIGNER==='true';
    const signer=process.env.CHAIN_PRIVATE_KEY?new Wallet(process.env.CHAIN_PRIVATE_KEY,client.provider):local?await client.provider.getSigner():null;
    if(!signer)throw Error('Registrar not configured');
    const transaction=await (client.contract.connect(signer) as Contract).registerDocument(key,'0x'+fingerprint);
    await onSubmitted(transaction.hash);
    const receipt=await transaction.wait(1,15000);
    return {status:receipt?.status===1?'VERIFIED':'PENDING',transactionHash:transaction.hash,chainId:Number(client.network.chainId),contractAddress:process.env.CONTRACT_ADDRESS};
  } catch {return {status:'UNAVAILABLE'};} finally {client?.provider.destroy();}
}
