FROM refinedev/node:22 AS base

WORKDIR /app

FROM base as deps
WORKDIR /app

COPY package.json yarn.lock* package-lock.json* pnpm-lock.yaml* .npmrc* ./
COPY .env .env

RUN \
  if [ -f yarn.lock ]; then yarn --frozen-lockfile; \
  elif [ -f package-lock.json ]; then npm ci; \
  elif [ -f pnpm-lock.yaml ]; then yarn global add pnpm && pnpm i --frozen-lockfile; \
  else echo "Lockfile not found." && exit 1; \
  fi

FROM base as builder
WORKDIR /app

ENV NODE_ENV production

COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/.env ./.env
COPY . .

RUN npm run build

FROM base as runner
WORKDIR /app

ENV NODE_ENV production
ENV PORT 3000

RUN npm install -g serve

COPY --from=builder /app/dist ./dist
COPY .env .env

EXPOSE 3000

USER root

CMD ["serve", "-s", "dist", "-p", "3000"]
