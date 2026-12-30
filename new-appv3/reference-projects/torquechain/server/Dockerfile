FROM node:24-slim
ARG NODE_OPTIONS
WORKDIR /app
COPY package*.json ./
RUN if [ -f package-lock.json ]; then npm ci --no-audit; else npm install --no-audit; fi
COPY . .
RUN npm run build
RUN mkdir -p /app/.data && chown -R node:node /app
USER node
CMD ["npm","start"]
