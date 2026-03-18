FROM node:22-alpine AS base

WORKDIR /app

COPY package.json ./
RUN npm install

COPY . .
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

COPY --from=base /app/.next/standalone ./
COPY --from=base /app/.next/static ./.next/static
COPY --from=base /app/node_modules ./node_modules
COPY --from=base /app/adapters ./adapters
COPY --from=base /app/agent.ts ./
COPY --from=base /app/sync.ts ./
COPY --from=base /app/memory.ts ./
COPY --from=base /app/config.ts ./
COPY --from=base /app/db.ts ./
COPY --from=base /app/package.json ./

EXPOSE 3000

CMD ["node", "server.js"]
