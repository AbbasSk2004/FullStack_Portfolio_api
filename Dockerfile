FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force

COPY . .

ENV PORT=5000
EXPOSE 5000

USER node

# Alpine ships wget (busybox), not curl — use it so the check can't fail on a
# missing binary. Hits the /health route defined in server.js.
HEALTHCHECK --interval=30s --timeout=5s CMD wget -qO- http://localhost:5000/health || exit 1

CMD ["node", "server.js"]