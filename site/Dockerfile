FROM node:24.22.3-alpine3.23@sha256:3946fb783fdce8a2812136ea694bc95c698c4f4096f3fd18568dc27a8ac389dc
ENV NODE_ENV=production
WORKDIR /app
COPY --chown=node:node package.json ./
COPY --chown=node:node backend/ backend/
COPY --chown=node:node dist/ dist/
USER node
EXPOSE 8080
CMD ["node", "backend/server.mjs"]
