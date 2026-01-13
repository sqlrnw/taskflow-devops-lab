# TaskFlow – DevOps Lab (Medium-Size Web App)

## Project Name
**TaskFlow – DevOps-Oriented Task Management System**

---

## The Original Problem
I wanted to build a **realistic medium-size web application** (not a toy CRUD example) that looks and feels like something a company would run.

My main goals were DevOps-focused:
- Understand the system as multiple services (not one app)
- Understand the request flow from browser → proxy → API → database
- Run everything using **Docker + Docker Compose**
- Use a **Reverse Proxy (Nginx)**
- Have a **pre-structured database** that initializes automatically
- Include **cron jobs / background workers**
- Be able to read a repository and understand **why each file exists**

---

## The Solution (Step by Step)

### 1) Defined the System Architecture
I designed the project as a multi-service system:

- **web**: SPA frontend served as static files
- **api**: backend REST API
- **db**: PostgreSQL database
- **worker**: background service running cron jobs
- **nginx**: reverse proxy (single entrypoint)

High-level flow:
- Browser hits **Nginx**
- Nginx serves the **SPA** on `/`
- Nginx proxies API calls on `/api` to the **API service**
- API reads/writes from **PostgreSQL**
- Worker runs scheduled jobs and writes results back to DB

---

### 2) Added a Reverse Proxy (Nginx)
I used Nginx as a single entry point:
- `/` → web
- `/api/` → api

This setup matches real production deployments:
- one exposed port
- internal container networking
- clean routing rules

---

### 3) Containerized Everything with Docker Compose
I used Docker Compose to orchestrate the whole system:
- shared network for service discovery
- database volume for persistence
- environment variables for configuration
- health checks for service readiness
- controlled startup dependencies

The result is a **one-command startup** system (production-like local environment).

---

## Challenges I Faced (DevOps Perspective)

### 1) Service-to-Service Networking
**Challenge:** Understanding how containers talk to each other inside the Docker network.  
**How I solved it:**  
- Used service names as hosts (example: `db:5432` instead of `localhost`)
- Verified connectivity using container exec + curl/wget

---

### 2) Environment Variables & Configuration
**Challenge:** Services require correct config (DB URL, secrets, ports).  
**How I solved it:**
- Standardized env variable usage per service
- Kept `.env.example` files as documentation
- Ensured Compose passes required env values explicitly

---

### 3) Reverse Proxy Routing & Observability
**Challenge:** Making sure requests flow correctly through Nginx to the API.  
**How I solved it:**
- Set clear routing rules (`/api` to API, `/` to SPA)
- Used `curl -i` to validate real HTTP status codes and response types
- Used logs to verify upstream routing and request behavior

---

## Tools & Technologies Used
DevOps / Infrastructure:
- **Docker**
- **Docker Compose**
- **Nginx (Reverse Proxy)**

Data Layer:
- **PostgreSQL**
- SQL initialization scripts (`docker-entrypoint-initdb.d`)

Ops / Debugging:
- `docker ps`, `docker logs`
- `curl`
- container exec tools (`sh`, `wget`)

---

## Top 3 Things I Learned (DevOps Focus)
1) **How to structure a multi-service system** the same way companies do (web, api, db, worker, proxy).  
2) **How container networking works** (service discovery by name, not localhost).  
3) **How to debug production-style issues** using logs, HTTP status codes, and request tracing through a reverse proxy.

---

