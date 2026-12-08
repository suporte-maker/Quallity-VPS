FROM node:24.16.0-alpine3.23@sha256:2bdb65ed1dab192432bc31c95f94155ca5ad7fc1392fb7eb7526ab682fa5bf14
ENV NODE_ENV=production
WORKDIR /app
COPY --chown=node:node package.json ./
COPY --chown=node:node backend/ backend/
COPY --chown=node:node dist/ dist/
USER node
EXPOSE 8080
CMD ["node", "backend/server.mjs"]
