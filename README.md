# OpenLingo

OpenLingo is a language-learning app with a React web client, an Express API, and a React Native mobile client.

## Setup

```bash
cp .env.example .env
npm install
npm run db:push
npm run dev
```

The API and web app listen on `HOST`:`PORT`. `HOST` defaults to `0.0.0.0` so containers and cloud hosts can accept traffic. Set `HOST=127.0.0.1` to bind to localhost only.

## Authentication

| `AUTH_MODE` | When to use | Behavior |
| --- | --- | --- |
| `password` | Self-hosted / mobile | Email and password. Login returns a JWT. |
| `replit` | Replit web deploy | Replit OIDC for the browser. Password JWT routes stay available for mobile. Default when `REPL_ID` is set and `AUTH_MODE` is unset. |
| `local` | Local web development only | Every browser request is treated as a fixed local user. **Refused when `NODE_ENV=production`.** Mobile clients can still send `Authorization: Bearer <token>` to act as a real account. |

Mobile and other API clients use:

- `POST /api/v1/auth/register` `{ email, password, displayName? }`
- `POST /api/v1/auth/login` `{ email, password }`
- `POST /api/v1/auth/refresh` `{ refreshToken }`
- `GET /api/v1/auth/me` with `Authorization: Bearer <token>`
- `POST /api/v1/auth/logout`

Never commit `.env`. Copy `.env.example` and fill in secrets.

## Scripts

```bash
npm run check      # Typecheck
npm run test:run   # Unit tests
npm run build      # Production build
npm run dev        # Development server
```

See `react-native-app/README.md` for the mobile client.
