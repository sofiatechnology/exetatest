FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
# Skip the package.json postinstall build; the source is not copied yet.
RUN npm ci --ignore-scripts

FROM deps AS development
WORKDIR /app
ENV NODE_ENV=development
COPY . .
EXPOSE 9080
CMD ["npm", "run", "dev"]

FROM deps AS builder
WORKDIR /app
COPY . .
RUN npm run build

FROM node:22-alpine AS production
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts && npm cache clean --force
COPY --from=builder --chown=node:node /app/dist ./dist
USER node
EXPOSE 9080
CMD ["node", "dist/main.js"]
