# AI-GENERATED: First version written by Claude (Anthropic). Reviewed, tested and committed by Cam Rasmussen.
# Single-container ShiftBoard: one image runs the API and serves the React app.
# Build:  docker build -t shiftboard .
# Run:    docker run -p 5000:5000 -e JWT_SECRET=your-secret shiftboard
# Then open http://localhost:5000

# STAGE 1: build the React frontend
FROM node:20-slim AS frontend-build
WORKDIR /app/frontend

COPY frontend/package*.json ./
RUN npm ci

COPY frontend/ ./

# Empty API URL: the frontend calls the API on the same server it was loaded from
ARG VITE_API_URL=
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

# STAGE 2: run the backend and serve the built frontend
FROM node:20-slim
WORKDIR /app

# Build tools so better-sqlite3 can compile if no prebuilt version is available
RUN apt-get update && apt-get install -y python3 make g++ && rm -rf /var/lib/apt/lists/*

COPY backend/package*.json ./
RUN npm ci --omit=dev

COPY backend/src ./src
COPY --from=frontend-build /app/frontend/dist ./public

ENV NODE_ENV=production
ENV PORT=5000
ENV DB_PATH=/app/data/shiftboard.db
RUN mkdir -p /app/data

EXPOSE 5000

CMD ["node", "src/server.js"]
