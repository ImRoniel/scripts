const {spawnSync}=require('node:child_process');const result=spawnSync(process.execPath,['scripts/setup.mjs','--env-only'],{stdio:'inherit'});process.exitCode=result.status;
