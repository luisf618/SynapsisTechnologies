FROM node:24-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
COPY shared/ shared/
COPY services/recordatorios-service/ services/recordatorios-service/

RUN npm ci --workspace @cima/recordatorios-service
RUN npm run build --if-present --workspace @cima/recordatorios-service

FROM node:24-alpine
COPY --from=build /app /app
WORKDIR /app/services/recordatorios-service
CMD ["node", "dist/main.js"]
