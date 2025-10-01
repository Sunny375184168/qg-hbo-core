FROM node:18-alpine
WORKDIR /app
COPY . .
RUN npm install
EXPOSE 41234
CMD ["node", "node-simulator.js"]