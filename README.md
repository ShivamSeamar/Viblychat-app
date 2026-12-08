# Vibely Chat

A real-time chat app with a React frontend, an Express and Socket.IO API, and MongoDB storage.

## Run locally

Requirements: Node.js 20 or newer, npm, and MongoDB running locally.

1. In `server`, copy `.env.example` to `.env` and adjust `MONGO_URL` if needed.
2. In `public`, copy `.env.example` to `.env`. The defaults work with the local API.
3. Open a terminal at the project root and run `npm install --prefix server` and `npm install --prefix public`.
4. Start the API with `npm run start:server`.
5. In a second terminal, start the frontend with `npm run start:client`.
6. Open [http://localhost:3000](http://localhost:3000). The API health endpoint is [http://localhost:5500/health](http://localhost:5500/health).

You can also run `npm run build` from the project root to create the optimized frontend in `public/build`.

## Run the full stack with Docker

Install Docker Desktop, then run `docker compose up --build`. Open [http://localhost:3000](http://localhost:3000). Compose starts MongoDB, the API on port 5500, and the production frontend served by Nginx on port 3000. MongoDB data is stored in the `mongo-data` volume.

## Deployment

Deploy the frontend and API separately, and use a hosted MongoDB database. Set these environment variables for the API:

- `PORT`: the port supplied by the hosting provider (defaults to `5500`).
- `MONGO_URL`: the MongoDB connection string.
- `CLIENT_ORIGIN`: the deployed frontend origin; multiple comma-separated origins are supported.

Set `REACT_APP_API_URL` to the public API URL when building the frontend. `REACT_APP_LOCALHOST_KEY` may be set to a stable browser-storage key; it defaults to `chat-app-current-user`. Never commit real `.env` files or database credentials.

## Project structure

```text
public/                 React app, static assets, and frontend Dockerfile
  src/components/       Chat UI components
  src/pages/            Login, registration, and chat routes
  src/utils/             API and browser-storage configuration
server/                 Express, Socket.IO, and MongoDB API
  controllers/           Authentication and message handlers
  models/                Mongoose schemas
  routes/                API route definitions
docker-compose.yml       Local full-stack preview
```

The `doc/` and `images/` folders contain project report material and screenshots.
