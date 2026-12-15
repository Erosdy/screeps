# Pas d'étape de build ni de dépendance : Node exécute directement le TypeScript.
FROM node:22-alpine
WORKDIR /app
COPY package.json ./
COPY src ./src
USER node
EXPOSE 9100
CMD ["node", "--disable-warning=ExperimentalWarning", "src/main.ts"]
