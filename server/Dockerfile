# Runs the Nudge server anywhere that runs a container. Not yet tried on a host.
FROM node:22-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY tsconfig.json ./
COPY migrations ./migrations
COPY src ./src
ENV NODE_ENV=production
EXPOSE 8787
# Brings the database up to date, then starts.
CMD ["npx", "tsx", "src/index.ts"]
