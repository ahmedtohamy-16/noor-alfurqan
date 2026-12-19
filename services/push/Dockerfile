FROM oven/bun:1 AS dependencies
WORKDIR /deps
COPY services/push/package.json services/push/bun.lock ./
RUN bun install --frozen-lockfile --production
FROM node:24-alpine
WORKDIR /app
COPY --from=dependencies /deps/node_modules ./services/push/node_modules
COPY services/push/ ./services/push/
COPY supabase/functions/_shared/prayerTimeRules.ts ./supabase/functions/_shared/prayerTimeRules.ts
COPY src/lib/prayerMethods.ts src/lib/pushRules.ts ./src/lib/
USER node
EXPOSE 3000
CMD ["node", "services/push/index.mjs"]
