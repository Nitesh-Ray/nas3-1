import asyncio
import os
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text
from strawberry.fastapi import GraphQLRouter

import events
from api.routes import anomalies, data, forecast
from db.database import SessionLocal, init_db
from graphql_api import schema
from ml.gdp_forecast import MODEL_PATH, fit_and_save, read_meta


def _train_if_missing() -> None:
    """Disk khaali ho (naya deploy) aur data ho to Prophet model bana lo."""
    if MODEL_PATH.exists():
        return
    try:
        with SessionLocal() as db:
            meta = fit_and_save(db)
        events.publish("model", f"Prophet trained on {meta['n_points']} quarters")
    except Exception:
        pass  # data abhi nahi hai: ETL ke baad train ho jayega


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()  # tables nahi hain to bana do
    events.bind_loop(asyncio.get_running_loop())
    tasks = [
        asyncio.create_task(events.watch_ingestion()),  # ETL ke events live feed tak
        asyncio.create_task(asyncio.to_thread(_train_if_missing)),  # server ko block kiye bina
    ]
    yield
    for t in tasks:
        t.cancel()


app = FastAPI(title="NAS API", lifespan=lifespan)

# Dev me Vite (5173). Deploy me CORS_ORIGINS="https://tera-app.vercel.app,https://..." set karo.
origins = ["http://localhost:5173", "http://127.0.0.1:5173"]
origins += [o.strip() for o in os.getenv("CORS_ORIGINS", "").split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(data.router, prefix="/api/data", tags=["data"])
app.include_router(anomalies.router, prefix="/api/anomalies", tags=["anomalies"])
app.include_router(forecast.router, prefix="/api/forecast", tags=["forecast"])
app.include_router(GraphQLRouter(schema), prefix="/graphql", include_in_schema=False)


@app.get("/health")
def health():
    status = {"status": "ok", "database": "ok", "prophet_model": "not_trained"}
    db = SessionLocal()
    try:
        db.execute(text("SELECT 1"))
    except Exception as e:
        status.update(status="error", database=f"error: {e}")
    finally:
        db.close()
    meta = read_meta()
    if meta:
        status["prophet_model"] = f"last_trained: {meta['last_trained']}"
    return status


# ---- Production: React build (dist/) isi server se serve karo ----
# Sirf SERVE_DIST=1 ho tab (Docker/deploy). Local me UI sirf Vite (5173) par, taaki purana build na dikhe.
DIST = Path(__file__).resolve().parent.parent / "dist"

if DIST.is_dir() and os.getenv("SERVE_DIST") == "1":
    app.mount("/assets", StaticFiles(directory=DIST / "assets"), name="assets")

    @app.get("/{full_path:path}", include_in_schema=False)
    def spa(full_path: str):
        # Galat /api/... path par index.html nahi, seedha 404
        if full_path.startswith("api/"):
            raise HTTPException(status_code=404, detail="Not found")
        # Build ki asli file (favicon wagairah) ho to wahi do; path traversal se bachao
        candidate = (DIST / full_path).resolve()
        if candidate.is_file() and DIST.resolve() in candidate.parents:
            return FileResponse(candidate)
        # Baaki sab React Router ke liye: index.html (/sectors/Mining refresh par bhi chale)
        return FileResponse(DIST / "index.html")

else:

    @app.get("/")
    def root():
        return {
            "message": "The NAS API is running. The UI is not served here.",
            "frontend": "http://localhost:5173  (npm run dev)",
            "docs": "/docs",
            "graphql": "/graphql",
            "health": "/health",
        }
