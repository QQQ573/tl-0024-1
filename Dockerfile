FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

RUN npm run build

EXPOSE 3000

ENV PORT=3000 \
    MOCK_SERVER_HOST=mock-server \
    MOCK_SERVER_PORT=4002

CMD ["node", "proxy-server.mjs"]
