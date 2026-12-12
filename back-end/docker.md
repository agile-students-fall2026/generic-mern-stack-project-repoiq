# Backend Docker Setup

## Build

From the project root:

docker build -t repoiq-backend ./back-end

## Run

docker run --rm -p 3000:3000 --env-file ./back-end/.env repoiq-backend

## Notes

- Docker Desktop must be running.
- Configure back-end/.env before starting.
- The backend connects to MongoDB Atlas.
- Do not commit .env to Git.