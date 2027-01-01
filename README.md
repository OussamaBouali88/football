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

All three services read their configuration from a single `.env` file at the project root.

Create it from the example:

```bash
cp .env.example .env
```

Root `.env` contents:

```env
# shared
JWT_SECRET=some-long-secret-string

# auth-service
AUTH_PORT=3001
AUTH_MONGO_URI=mongodb://localhost:27017/football-auth

# teams-service
TEAMS_PORT=3002
TEAMS_MONGO_URI=mongodb://localhost:27017/football-teams
AUTH_URL=http://localhost:3001

# payment-service
PAYMENT_PORT=3003
PAYMENT_MONGO_URI=mongodb://localhost:27017/football-payments
TEAMS_URL=http://localhost:3002
```

> `.env` is gitignored and must not be committed. `JWT_SECRET` is shared by all three services.

## Launch commands

Install dependencies:

```bash
npm --prefix auth-service install
npm --prefix teams-service install
npm --prefix payment-service install
```

Start the three services from three separate terminals, at the project root:

```bash
# Terminal 1 — Auth Service (port 3001)
cd auth-service && npm run dev

# Terminal 2 — Teams Service (port 3002)
cd teams-service && npm run dev

# Terminal 3 — Payment Service (port 3003)
cd payment-service && npm run dev
```

Run each service from its own folder (as shown): each `server.js` loads the root `.env` via `dotenv.config({ path: '../.env' })`.

Recommended order: `auth-service`, then `teams-service`, then `payment-service`.

Quick check: the services listen on `http://localhost:3001`, `http://localhost:3002`, and `http://localhost:3003`.

## Main endpoints

### Auth Service (`http://localhost:3001`)
- `POST /users/register` — register a user (`admin` or `player`)
- `POST /users/login` — get a JWT token
- `GET /users` — list users (admin)
- `GET /users/:id` — get one user (admin)

### Teams Service (`http://localhost:3002`, token required)

All routes require a valid JWT (`Authorization: Bearer <token>`). Write routes require the `admin` role.

Teams:
- `GET /teams` — list all teams
- `POST /teams` (admin) — create a team from a trimmed, non-empty `name`
- `PUT /teams/:id` (admin) — update a team's trimmed, non-empty `name`
- `DELETE /teams/:id` (admin) — delete a team; returns 409 if it still has active players, and clears `teamId` on remaining player records

Players:
- `GET /players` — list active players (soft-deleted players are hidden)
- `GET /players/:id` — get one active player by id (404 if missing or soft-deleted)
- `GET /players/user/:userId` — get the player linked to an auth-service user id (includes soft-deleted players, used by `my-payments`)
- `POST /players` (admin) — create a player after validating required fields, position (`goalkeeper`, `defender`, `midfielder`, `forward`), the linked auth user (same name required) and the team; if a soft-deleted player exists for that `userId`, restores the same record (keeps its `_id` and payment history); returns 409 if an active player already exists for the user
- `PUT /players/:id` (admin) — update a player with the same input, auth-user name match, team and duplicate checks as creation
- `DELETE /players/:id` (admin) — soft delete a player (sets `deletedAt`); the player disappears from active listings and cannot receive new payments, but can be restored by re-creating with the same `userId`

### Payment Service (`http://localhost:3003`, token required)
- `GET /payments/my-payments` — payments of the logged-in player
- `POST /payments` — create a payment (admin)
- `PUT /payments/:id/paid` — mark a payment as paid (admin)

## Postman collections

Test collections are available in:

- `auth-service/postman/auth-service.postman_collection.json`
- `teams-service/postman/teams-service.postman_collection.json`
- `payment-service/postman/payment-service.postman_collection.json`

Run the collections in order (`auth-service`, `teams-service`, `payment-service`) with the Postman Runner.
