# AI-GENERATED: First version written by Claude (Anthropic). Reviewed, tested and committed by Cam Rasmussen.
# Node 20 (Debian slim) has ready-made builds for the SQLite package
FROM node:20-slim

# Working directory inside the container
WORKDIR /app

# Copy package files first so Docker can cache the npm install step
COPY package*.json ./

# Build tools so better-sqlite3 can compile if no prebuilt version is available
RUN apt-get update && apt-get install -y python3 make g++ && rm -rf /var/lib/apt/lists/*

# Install only the packages needed to run the app
RUN npm install --omit=dev

# Copy the app code
COPY src ./src

# The SQLite database lives in /app/data
ENV NODE_ENV=production
ENV DB_PATH=/app/data/shiftboard.db
RUN mkdir -p /app/data

# The API listens on port 5000 (Cloud Run can override this with PORT)
ENV PORT=5000
EXPOSE 5000

CMD ["npm", "start"]
