# Football — Microservices (Auth, Teams, Payment)

Project made of three Node.js / Express / MongoDB microservices:

| Service | Port | Database | Purpose |
|---------|------|----------|---------|
| `auth-service` | 3001 | `football-auth` | Registration, JWT login, user management |
| `teams-service` | 3002 | `football-teams` | Teams and players management |
| `payment-service` | 3003 | `football-payments` | Player payments management |

## Prerequisites

- Node.js (with npm)
- MongoDB running locally on `localhost:27017`

## Installation and configuration

Create the `.env` files from the examples, then fill in the values:

```bash
cp auth-service/.env.example auth-service/.env
cp teams-service/.env.example teams-service/.env
cp payment-service/.env.example payment-service/.env
```

Example configuration:

**`auth-service/.env`**
```env
PORT=3001
MONGO_URI=mongodb://localhost:27017/football-auth
JWT_SECRET=some-long-secret-string
```

**`teams-service/.env`**
```env
PORT=3002
MONGO_URI=mongodb://localhost:27017/football-teams
JWT_SECRET=some-long-secret-string
AUTH_URL=http://localhost:3001
```

**`payment-service/.env`**
```env
PORT=3003
MONGO_URI=mongodb://localhost:27017/football-payments
JWT_SECRET=some-long-secret-string
TEAMS_URL=http://localhost:3002
```

> `JWT_SECRET` must be the same in all three services.

## Launch commands

Install dependencies for each service:

```bash
cd auth-service && npm install
cd /teams-service && npm install
cd /payment-service && npm install
```

Start the three services:

```bash
# Auth Service (port 3001)
cd auth-service && npm run dev

# Teams Service (port 3002)
cd teams-service && npm run dev

# Payment Service (port 3003)
cd payment-service && npm run dev
```

## Main endpoints

### Auth Service
- `POST /users/register` 
- `POST /users/login`
- `GET /users`
- `GET /users/:id`

### Teams Service

Teams:
- `GET /teams`
- `POST /teams` 
- `PUT /teams/:id` 
- `DELETE /teams/:id` 

Players:
- `GET /players`
- `GET /players/:id`
- `GET /players/user/:userId`
- `POST /players`
- `PUT /players/:id`
- `DELETE /players/:id`

### Payment Service 
- `GET /payments/my-payments`
- `POST /payments`
- `PUT /payments/:id/paid`

