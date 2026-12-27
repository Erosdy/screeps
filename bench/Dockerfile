# Image complète (pas alpine) : isolated-vm, la machine virtuelle du moteur Screeps, se compile à l'installation.
FROM node:22
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY src ./src
# Préchargé dans tous les processus, y compris ceux que lance le mockup.
ENV NODE_OPTIONS="--disable-warning=ExperimentalWarning --import=/app/src/patch-mockup.ts"
# Le stockage écoute sur `localhost` (IPv6) mais le moteur s'y connecte en IPv4.
ENV STORAGE_HOST=127.0.0.1
USER node
ENTRYPOINT ["node", "src/main.ts"]
