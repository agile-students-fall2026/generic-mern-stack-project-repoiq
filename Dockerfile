
FROM node:22-alpine AS frontend-build

WORKDIR /app/front-end

COPY front-end/package*.json ./
RUN npm install

COPY front-end/ ./
RUN npm run build

FROM node:22-alpine

WORKDIR /app/back-end

COPY back-end/package*.json ./
RUN npm install --omit=dev

COPY back-end/ ./

COPY --from=frontend-build /app/front-end/dist /app/front-end/dist

EXPOSE 3000

CMD ["node", "server.js"]