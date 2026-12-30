# Local deployment records

Deployment JSON records include chain ID, address, ABI and receipt. Redeploy after resetting the ephemeral Hardhat chain. Copy CONTRACT_ADDRESS into the API environment and restart the API. Never assume a retained address exists on a restarted local chain. Corrections use a new random document key and an off-chain predecessor reference; existing keys cannot be overwritten.
