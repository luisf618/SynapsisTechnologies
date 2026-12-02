FROM node:24-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
COPY shared/ shared/
COPY services/seguimiento-service/ services/seguimiento-service/

RUN npm ci --workspace @cima/seguimiento-service
RUN npm run build --if-present --workspace @cima/seguimiento-service

FROM node:24-alpine
COPY --from=build /app /app
WORKDIR /app/services/seguimiento-service
CMD ["node", "dist/main.js"]
