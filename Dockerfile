# ---------- Stage 1: React build ----------
FROM node:22-slim AS web
WORKDIR /web
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build            # -> /web/dist

# ---------- Stage 2: FastAPI + data + dist ----------
FROM python:3.14-slim
# Prophet ke liye OpenMP library
RUN apt-get update && apt-get install -y --no-install-recommends libgomp1 \
    && rm -rf /var/lib/apt/lists/*
COPY --from=ghcr.io/astral-sh/uv:latest /uv /usr/local/bin/uv

WORKDIR /app/backend
# Pehle sirf dependencies (Docker cache: code badalne par dobara install nahi hota)
COPY backend/pyproject.toml backend/uv.lock ./
RUN uv sync --frozen --no-dev

COPY backend/ ./
COPY data /app/data
COPY --from=web /web/dist /app/dist

# DB aur model start par banta hai (DATABASE_URL = Postgres ya SQLite). Ingest idempotent hai,
# to har restart par dobara chalane se duplicate nahi banta.
ENV PATH="/app/backend/.venv/bin:$PATH"
ENV SERVE_DIST=1
EXPOSE 8000
CMD ["sh", "-c", "python -m etl.ingest && uvicorn main:app --host 0.0.0.0 --port ${PORT:-8000}"]
