FROM node:18-alpine

WORKDIR /app

# 1. Copy only the package files first (for efficient caching)
COPY package.json ./

# 2. Install dependencies
RUN npm install

# 3. Copy the rest of your payment-hub source code
COPY . .

# 4. Expose the port assigned to the Payment Hub
EXPOSE 3006

# 5. Start the server (adjust if your start script is different, e.g., npm run dev)
CMD ["npm", "start"]