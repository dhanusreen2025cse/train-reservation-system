# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

## Login and signup API

The project includes a Node.js/Express authentication API. Start the frontend and backend in separate terminals:

```sh
npm run server
npm run dev
```

Vite serves the frontend at `http://localhost:5173` and proxies `/api` requests to the backend at `http://127.0.0.1:3000`. The backend stores users and sessions in `server/data/auth.sqlite`, hashes passwords with Node's scrypt, rate-limits login/signup, and uses HttpOnly session cookies. Login state is not stored in browser local storage.

Endpoints:

- `POST /api/auth/signup` with `{ "fullName": "...", "email": "...", "phoneNumber": "...", "password": "..." }`
- `POST /api/auth/login` with `{ "email": "...", "password": "..." }`
- `GET /api/auth/me` returns the signed-in user
- `POST /api/auth/logout` ends the current session
- `GET /api/health` checks backend availability

The browser uses Axios with credentials enabled. For deployments where the frontend and backend have different origins, set `FRONTEND_ORIGIN` to the frontend origin and `VITE_API_BASE_URL` to the backend API base URL (ending in `/api`). Set `NODE_ENV=production` to enable Secure cookies over HTTPS. If the frontend and backend are on different sites, also set `AUTH_COOKIE_SAME_SITE=none` and serve both over HTTPS.
