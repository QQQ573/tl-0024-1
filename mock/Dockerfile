FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install json-server

COPY mock ./mock

EXPOSE 4002

CMD ["npx", "json-server", "--watch", "mock/db.json", "--port", "4002", "--host", "0.0.0.0", "--middlewares", "mock/middleware.cjs"]
