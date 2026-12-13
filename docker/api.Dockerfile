# Imagem da API do professor, SEM alterações no código (copiado de github.com/tiagotaq/ecommerce_performance_lab_api).
FROM node:20-alpine
WORKDIR /app
COPY api/package.json api/package-lock.json ./
RUN npm ci --omit=dev
COPY api/src ./src
ENV PORT=3000
EXPOSE 3000
CMD ["node", "src/server.js"]
