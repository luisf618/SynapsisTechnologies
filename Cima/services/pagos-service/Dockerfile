FROM node:24-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
COPY shared/ shared/
COPY services/pagos-service/ services/pagos-service/

RUN npm ci --workspace @cima/pagos-service
RUN npm run build --if-present --workspace @cima/pagos-service

FROM node:24-alpine
COPY --from=build /app /app
WORKDIR /app/services/pagos-service
CMD ["node", "dist/main.js"]
