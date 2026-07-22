# Use a lightweight Node.js image
FROM node:18-alpine

WORKDIR /app

# 1. Copy root package.json and lockfile
COPY package*.json ./

# 2. Copy the package.json of the apps and shared packages
COPY apps/payment-hub/package.json ./apps/payment-hub/
COPY packages/database/package.json ./packages/database/

# 3. Install dependencies across the workspaces
# We run this before copying the full code to take advantage of Docker caching
RUN npm install

# 4. Copy the actual source code for the hub and the database package
COPY apps/payment-hub ./apps/payment-hub
COPY packages/database ./packages/database

# 5. Expose the port assigned to the Payment Hub
EXPOSE 3006

# 6. Start the service (Update "start" if your package.json uses a different script name)
CMD ["npm", "run", "start", "--workspace=apps/payment-hub"]