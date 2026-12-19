# Secret Base — frontend

Next.js app (App Router, Cache Components) for Secret Base. See the [root README](../README.md) for the full setup.

```bash
npm install
npm run dev      # http://localhost:3000, talks to the API at http://localhost:8080
npm run lint
npm run build    # production build (output: "standalone", used by the Dockerfile)
```

| Variable              | Default                 | Notes |
|-----------------------|-------------------------|-------|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8080` | API address as seen by the browser. Read at **build** time (bundle + CSP). In Docker it is `/api` (same origin, behind Caddy). |

Where things live:

- `lib/api.ts`: every backend call, and the mapping between API and UI types.
- `lib/limits.ts`: field length limits. Keep them equal to the backend DTO `@Size` annotations.
- `lib/i18n.ts`: all UI strings (pt, en, es).
- `lib/legal.ts`: **draft** terms of use and privacy policy. Review them and fill in the placeholders before going public.
- `components/board/`: the board, with drag and drop via `@dnd-kit` (mouse, touch, keyboard).
- `next.config.ts`: security headers and CSP.
