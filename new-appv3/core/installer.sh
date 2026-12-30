#!/usr/bin/env bash

set -euo pipefail
newapp_project=$1
cd -- "$newapp_project"
node scripts/setup.mjs
