# mern: create a MERN starter project.
# Load it from ~/.bashrc with:  source ~/scripts/mern.sh
# It is a function (not a standalone script) so it can "cd" your terminal.

# Step 1-3: folders, backend, frontend
_mern_scaffold() {
  mkdir -p "$1/server/config" "$1/server/controllers" "$1/server/models" "$1/server/routes"
  cd "$1"

  echo "==> Backend (Express + Mongoose)"
  cd server
  npm init -y >/dev/null
  npm pkg set scripts.dev="node --watch index.js" scripts.start="node index.js"
  npm install express mongoose cors dotenv

  cat > index.js <<'EOF'
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/health', require('./routes/health'));

connectDB();

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`API on http://localhost:${PORT}`));
EOF

  cat > config/db.js <<'EOF'
const mongoose = require('mongoose');

module.exports = async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');
  } catch (err) {
    console.error('MongoDB not connected:', err.message);
  }
};
EOF

  cat > controllers/healthController.js <<'EOF'
exports.getHealth = (req, res) => {
  res.json({ status: 'MERN API is running' });
};
EOF

  cat > routes/health.js <<'EOF'
const router = require('express').Router();
const { getHealth } = require('../controllers/healthController');

router.get('/', getHealth);

module.exports = router;
EOF

  touch models/.gitkeep
  printf 'PORT=5000\nMONGO_URI=mongodb://127.0.0.1:27017/%s\n' "$2" > .env
  cp .env .env.example
  cd ..

  echo "==> Frontend (React + Vite)"
  npm create --yes vite@latest client -- --template react --no-interactive --no-immediate
  cd client
  npm install
  npm install axios

  cat > vite.config.js <<'EOF'
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': 'http://localhost:5000' } },
});
EOF

  cat > src/App.jsx <<'EOF'
import { useEffect, useState } from 'react';
import axios from 'axios';

export default function App() {
  const [status, setStatus] = useState('Checking API...');

  useEffect(() => {
    axios.get('/api/health')
      .then((res) => setStatus(res.data.status))
      .catch(() => setStatus('API is not reachable'));
  }, []);

  return <h1>{status}</h1>;
}
EOF
  cd ..

  echo "==> Root files"
  cat > package.json <<'EOF'
{
  "name": "mern-app",
  "private": true,
  "scripts": {
    "dev": "concurrently \"npm run dev --prefix server\" \"npm run dev --prefix client\""
  }
}
EOF
  npm install -D concurrently
  printf 'node_modules/\n.env\ndist/\n' > .gitignore
  printf '# %s\n\nRun `npm run dev`, then open http://localhost:5173\n' "$2" > README.md
}

mern() {
  local name visibility push answer dir status

  for cmd in node npm git; do
    command -v "$cmd" >/dev/null || { echo "Please install $cmd first."; return 1; }
  done

  read -rp "Project name: " name
  [[ "$name" =~ ^[A-Za-z0-9][A-Za-z0-9_-]*$ ]] || { echo "Use letters, numbers, - or _ only."; return 1; }
  dir="$PWD/$name"
  [ -e "$dir" ] && { echo "$dir already exists."; return 1; }

  read -rp "Create a GitHub repo and push? [Y/n] " push
  if [[ ! "$push" =~ ^[Nn] ]]; then
    gh auth status >/dev/null 2>&1 || { echo "Run 'gh auth login' first."; return 1; }
    git config user.name >/dev/null && git config user.email >/dev/null ||
      { echo "Set git config --global user.name and user.email first."; return 1; }
    read -rp "Public repo? [y/N] " answer
    visibility="--private"
    [[ "$answer" =~ ^[Yy] ]] && visibility="--public"
  fi

  # Runs in a subshell, so an error stops the build without closing your terminal
  ( set -e; _mern_scaffold "$dir" "$name" )
  status=$?
  [ $status -ne 0 ] && { echo "Setup failed. Check the error above, then delete $dir and retry."; return $status; }

  if [[ ! "$push" =~ ^[Nn] ]]; then
    echo "==> Git and GitHub"
    (
      set -e
      cd "$dir"
      git init -b main
      git add .
      git commit -m "Initial MERN boilerplate"
      gh repo create "$name" $visibility --source=. --remote=origin --push
    )
    status=$?
    [ $status -ne 0 ] && echo "Project was created, but the GitHub step failed (see above)."
  fi

  echo "Done: $dir"
  read -rp "Move into the folder? [Y/n] " answer
  [[ "$answer" =~ ^[Nn] ]] && return 0
  cd "$dir" || return 1

  read -rp "Open in VS Code? [y/N] " answer
  [[ "$answer" =~ ^[Yy] ]] && code .
  return 0
}
