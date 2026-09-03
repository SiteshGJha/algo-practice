FROM node:20-alpine AS builder

WORKDIR /app

COPY backend/package*.json ./backend/
WORKDIR /app/backend
RUN npm install

WORKDIR /app
COPY backend ./backend
COPY shared ./shared

WORKDIR /app/backend
RUN npm run build

FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production

COPY backend/package*.json ./backend/
WORKDIR /app/backend
RUN npm install --only=production

COPY --from=builder /app/backend/dist ./dist
COPY --from=builder /app/shared ./shared

EXPOSE 3000

CMD ["node", "dist/backend/src/main.js"]
