# PETS Vue front end

Vue 3, TypeScript, JSX, Vue Router, Tailwind CSS, ESLint and Prettier front end for the PETS API.

## Development

Run the API in its own terminal on port 3900, then run:

```sh
npm install
npm run dev
```

Vite proxies `/api` requests to `http://localhost:3900` during development. Set `VITE_API_BASE_URL` when the API is hosted at a different URL. The API must allow the deployed front-end origin through CORS, or the production host must provide a same-origin reverse proxy.

## Scripts

- `npm run dev` starts Vite.
- `npm run build` creates the static site in `dist`.
- `npm run lint` runs ESLint.
- `npm run format` formats files with Prettier.
