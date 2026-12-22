# 🏠 Secret Base

> Plan your next move.

**Secret Base** is a full-stack project management app inspired by Kanban boards. Create boards, organize work in columns, and move cards as your tasks progress. The name is a tribute to the hideout in Naoki Urasawa's *20th Century Boys*, where friends gathered to make their plans.

---

## ✨ Features

- [x] User registration and login (JWT authentication, rate-limited)
- [x] Create, edit, and delete boards
- [x] Add, rename, and delete columns
- [x] Create, edit, and delete cards
- [x] Move cards between columns (drag and drop with mouse, touch, or keyboard)
- [x] Reorder columns and cards
- [x] Profile, password change (signs out other sessions), and account deletion
- [x] Light/dark theme and Portuguese/English/Spanish interface

**Planned for later:** comments, labels, due dates, team members, notifications.

---

## 🛠️ Tech Stack

| Layer      | Technology                              |
|------------|-----------------------------------------|
| Frontend   | Next.js, TypeScript, Tailwind CSS, dnd-kit |
| Backend    | Java 21, Spring Boot, Spring Security   |
| Database   | MySQL 8.4, Flyway migrations            |
| Auth       | JWT (HS256)                             |
| DevOps     | Docker, Docker Compose, Caddy (HTTPS), GitHub Actions |

---

## 📁 Project Structure

```
secret-base/
├── backend/     # Spring Boot REST API
├── frontend/    # Next.js application
├── docs/        # Diagrams, wireframes, screenshots
└── README.md
```

---

## 🗄️ Database Overview
 
```
users ──< boards ──< columns ──< cards
```
 
- A **user** has many **boards**
- A **board** has many **columns**
- A **column** has many **cards**
- Columns and cards have a `position` field to keep their order
_The full EER diagram is in [`docs/database/DataBaseV1.png`](docs/database/DataBaseV1.png)._

The schema is managed by **Flyway** (`backend/src/main/resources/db/migration`). Hibernate only validates it
(`ddl-auto=validate`). To change the schema, add a new `V<n>__description.sql` file. Never edit a migration
that has already run.

---

## 💻 Running locally

**Requirements:** Java 21, Node 24, and Docker (for the local MySQL).

```bash
# 1. Database (MySQL on 127.0.0.1:3306 with the defaults from application.yaml)
cd backend && docker compose up -d

# 2. Backend on http://localhost:8080
#    The only required setting is the JWT secret (at least 32 characters):
JWT_SECRET="any-long-local-development-secret-123" ./mvnw spring-boot:run
#    Or put it, and any other local override, in src/main/resources/application.properties
#    (gitignored; see application-example.properties).

# 3. Frontend on http://localhost:3000
cd frontend && npm install && npm run dev
```

**Tests:** `cd backend && ./mvnw test`. They use H2 in memory with the same Flyway migrations, so they need no MySQL or secrets.
`cd frontend && npm run lint && npm run build`. CI runs all of this, plus the Docker image builds, on every push and PR.

---

## 🚀 Deploying (Docker Compose on a VPS)

`docker-compose.yml` runs MySQL, the backend, the frontend, and **Caddy**, which gets and renews the HTTPS
certificate automatically. The browser only talks to Caddy: `/` goes to the frontend and `/api/*` to the backend,
so both share one origin.

1. Point your domain's DNS (an A/AAAA record) to the server, and open ports 80 and 443.
2. On the server, install Docker, clone the repo, then:
   ```bash
   cp .env.example .env     # fill in DOMAIN, DB_PASSWORD, DB_ROOT_PASSWORD, JWT_SECRET
   docker compose up -d --build
   ```
3. Check it: `docker compose ps` (backend `healthy`), then open `https://<your-domain>`.

**Updating:** `git pull && docker compose up -d --build`. New Flyway migrations run on startup.

**Backups** (do this before opening to the public), e.g. a daily cron job:
```bash
docker compose exec -T db sh -c 'mysqldump -u root -p"$MYSQL_ROOT_PASSWORD" secret_base' | gzip > backup-$(date +%F).sql.gz
```
Keep copies off the server. The privacy policy says backups are kept for up to 30 days.

## 🆓 Free deploy (Vercel + Render + Aiven)

No server to manage, no cost. The trade-off: Render's free backend sleeps after 15 minutes without traffic and
takes about a minute to wake up (the frontend shows a "waking up" message meanwhile).

| Part | Service | Settings |
|---|---|---|
| MySQL | [TiDB Cloud](https://tidbcloud.com) Starter (MySQL-compatible, free) | Region AWS `us-east-1`; user looks like `xxxx.root` |
| Backend | [Render](https://render.com) free web service, Docker, root directory `backend`, region Virginia | `DB_URL=jdbc:mysql://<host>:4000/secret_base?createDatabaseIfNotExist=true&sslMode=VERIFY_IDENTITY&enabledTLSProtocols=TLSv1.2,TLSv1.3`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, `CORS_ALLOWED_ORIGINS=https://<app>.vercel.app`, `JAVA_OPTS=-Xmx256m -XX:MaxMetaspaceSize=160m -Xss512k -XX:+UseSerialGC`; health check path `/actuator/health` |
| Frontend | [Vercel](https://vercel.com) Hobby, root directory `frontend` | `NEXT_PUBLIC_API_URL=https://<service>.onrender.com` (changing it requires a redeploy) |

Flyway creates the tables on the backend's first start. The backend reads its port from `PORT`, which Render sets.

**Before going public:** review and complete the draft legal texts in [`frontend/lib/legal.ts`](frontend/lib/legal.ts)
(operator name and contact email are placeholders). They are a starting point, not legal advice.

---
## 📄 License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

---

## 👤 Author

- GitHub: [@bino1432](https://github.com/bino1432)
- LinkedIn: [bernardo-zapelini](https://linkedin.com/in/bernardo-zapelini)

---

_Inspired by Naoki Urasawa's *20th Century Boys*. This is a fan-inspired portfolio project and is not affiliated with the original work._
