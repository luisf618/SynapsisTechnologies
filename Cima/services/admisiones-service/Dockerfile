FROM node:24-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
COPY shared/ shared/
COPY services/admisiones-service/ services/admisiones-service/

RUN npm ci --workspace @cima/admisiones-service
RUN npm run build --if-present --workspace @cima/admisiones-service

FROM node:24-alpine
COPY --from=build /app /app
WORKDIR /app/services/admisiones-service
CMD ["node", "dist/main.js"]
