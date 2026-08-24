FROM node:20-alpine

WORKDIR /app

# Copy dependency files first (for layer caching)
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the application
COPY . .

# Expose Vite dev server port
EXPOSE 5173

# Start the dev server with host binding (required for Docker)
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]