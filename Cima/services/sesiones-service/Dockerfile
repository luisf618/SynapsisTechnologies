FROM node:24-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
COPY shared/ shared/
COPY services/sesiones-service/ services/sesiones-service/

RUN npm ci --workspace @cima/sesiones-service
RUN npm run build --if-present --workspace @cima/sesiones-service

FROM node:24-alpine
COPY --from=build /app /app
WORKDIR /app/services/sesiones-service
CMD ["node", "dist/main.js"]
