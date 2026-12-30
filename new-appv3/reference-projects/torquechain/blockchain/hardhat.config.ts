import {defineConfig} from 'hardhat/config';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
export default defineConfig({solidity:{version:'0.8.30',path:require.resolve('solc/soljson.js'),preferWasm:true},networks:{localhost:{type:'http',url:process.env.CHAIN_RPC_URL || 'http://127.0.0.1:8545'}}});
