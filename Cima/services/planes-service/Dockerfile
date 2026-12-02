FROM node:24-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
COPY shared/ shared/
COPY services/planes-service/ services/planes-service/

RUN npm ci --workspace @cima/planes-service
RUN npm run build --if-present --workspace @cima/planes-service

FROM node:24-alpine
COPY --from=build /app /app
WORKDIR /app/services/planes-service
CMD ["node", "dist/main.js"]
