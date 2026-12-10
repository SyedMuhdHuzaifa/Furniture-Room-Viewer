FROM node:22-bookworm-slim AS frontend
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY public ./public
COPY src ./src
RUN npm run build

FROM node:22-bookworm-slim
WORKDIR /app/server
ENV NODE_ENV=production PORT=3001
COPY server/package*.json ./
RUN npm ci --omit=dev
COPY server/server.js ./
COPY --from=frontend /app/build /app/build
USER node
EXPOSE 3001
CMD ["node", "server.js"]
