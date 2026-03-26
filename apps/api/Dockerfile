# ---------- Dependencies Stage ----------
FROM node:20 AS deps

WORKDIR /app

# Copy only package files first (better caching)
COPY package*.json ./

# Set npm registry (prevents network issues)
RUN npm config set registry https://registry.npmjs.org/

# Install dependencies
RUN npm install


# ---------- Build Stage ----------
FROM node:20 AS builder

WORKDIR /app

# Copy installed node_modules from deps stage
COPY --from=deps /app/node_modules ./node_modules

# Copy all project files
COPY . .

# Generate Prisma client (dummy URL — prisma generate reads schema, not live DB)
RUN DATABASE_URL="postgresql://x:x@localhost:5432/x" npx prisma generate

# Build project
RUN npm run build


# ---------- Production Runner ----------
FROM node:20 AS runner

WORKDIR /app

ENV NODE_ENV=production

# Copy built app from builder
COPY --from=builder /app ./

EXPOSE 4000

CMD ["npm", "run", "start"]
