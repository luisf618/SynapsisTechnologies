FROM node:24-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
COPY shared/ shared/
COPY services/recursos-service/ services/recursos-service/

RUN npm ci --workspace @cima/recursos-service
RUN npm run build --if-present --workspace @cima/recursos-service

FROM node:24-alpine
COPY --from=build /app /app
WORKDIR /app/services/recursos-service
CMD ["node", "dist/main.js"]
