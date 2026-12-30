FROM node:24-slim
ARG NODE_OPTIONS
WORKDIR /app
COPY package*.json ./
RUN if [ -f package-lock.json ]; then npm ci --no-audit; else npm install --no-audit; fi
COPY . .
RUN npm run compile
RUN mkdir -p /app/.data && chown -R node:node /app
USER node
CMD ["npx","hardhat","node","--hostname","0.0.0.0","--port","8545"]
