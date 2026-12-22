# 🏠 Secret Base

> Plan your next move.

**Secret Base** is a full-stack project management app inspired by Kanban boards. Create boards, organize work in columns, and move cards as your tasks progress. The name is a tribute to the hideout in Naoki Urasawa's *20th Century Boys*, where friends gathered to make their plans.

🌐 **Live demo:** [secret-base-ten.vercel.app](https://secret-base-ten.vercel.app/). Free hosting, so the first request after a while may take 1–2 minutes while the server wakes up.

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
| Hosting    | Vercel, Render, TiDB Cloud (free) or any VPS |

---

## 📁 Project Structure

```
secret-base/
├── backend/     # Spring Boot REST API
├── frontend/    # Next.js application
├── docs/        # Diagrams, wireframes, screenshots
├── .github/     # CI (tests, lint, build, Docker images)
├── docker-compose.yml + Caddyfile + .env.example   # VPS deploy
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

## 🚀 Deploying

There are two supported ways to put Secret Base online:

| | Free (Vercel + Render + TiDB Cloud) | VPS (Docker Compose) |
|---|---|---|
| Cost | $0 | ~€4–5/month for the server |
| Speed | The backend sleeps after 15 min idle; the first request then takes 1–2 min | Always on |
| Address | `https://<app>.vercel.app` | Your own domain, HTTPS via Caddy |
| Best for | Letting people try the app | Real use |

Both read every secret from environment variables. Nothing secret is committed.

### 🆓 Option A: free (Vercel + Render + TiDB Cloud)

Do it in this order, since each step needs a value from the previous one.

1. **Database: [TiDB Cloud](https://tidbcloud.com)** (MySQL-compatible, free Starter plan)
   - Create a **Starter** cluster in **AWS us-east-1 (N. Virginia)**.
   - Click **Connect** → **Generate Password**. Note the host, the user (it looks like `xxxx.root`) and the password.
   - Your database URL is:
     ```
     jdbc:mysql://<host>:4000/secret_base?createDatabaseIfNotExist=true&sslMode=VERIFY_IDENTITY&enabledTLSProtocols=TLSv1.2,TLSv1.3
     ```
2. **Backend: [Render](https://render.com)** (free web service)
   - **New → Web Service** → this repo, language **Docker**, branch `main`, root directory `backend`,
     region **Virginia**, instance type **Free**.
   - Health check path: `/actuator/health`.
   - Environment variables:

     | Key | Value |
     |---|---|
     | `DB_URL` | the URL from step 1 |
     | `DB_USERNAME` / `DB_PASSWORD` | from TiDB |
     | `JWT_SECRET` | 32+ random characters, e.g. `openssl rand -base64 48` |
     | `CORS_ALLOWED_ORIGINS` | the Vercel URL from step 3 (use `http://localhost:3000` until you have it) |
     | `JAVA_OPTS` | `-Xmx256m -XX:MaxMetaspaceSize=160m -Xss512k -XX:+UseSerialGC` (keeps the JVM inside 512 MB) |

   - Check it: `https://<service>.onrender.com/actuator/health` should return `{"status":"UP"}`.
     Flyway creates the tables on the first start. The backend reads its port from `PORT`, which Render sets.
3. **Frontend: [Vercel](https://vercel.com)** (Hobby plan)
   - **Add New → Project** → this repo, root directory `frontend`.
   - Environment variable `NEXT_PUBLIC_API_URL=https://<service>.onrender.com`, with no trailing slash.
     It is baked in at build time, so changing it requires a redeploy.
4. **Back on Render**, set `CORS_ALLOWED_ORIGINS` to the Vercel URL and redeploy.

After that, every merge to `main` redeploys both automatically. While the backend wakes up, the frontend shows
a "server is waking up" message.

### 🖥️ Option B: VPS (Docker Compose)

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

### ✅ Before going public

Review and complete the draft legal texts in [`frontend/lib/legal.ts`](frontend/lib/legal.ts). The operator
name and contact email are placeholders. The texts are a starting point, not legal advice.

---
## 📄 License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

---

## 👤 Author

- GitHub: [@bino1432](https://github.com/bino1432)
- LinkedIn: [bernardo-zapelini](https://linkedin.com/in/bernardo-zapelini)

---

_Inspired by Naoki Urasawa's *20th Century Boys*. This is a fan-inspired portfolio project and is not affiliated with the original work._
