import json
import logging
import math
import os
import sys
import threading
import time

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from starlette.concurrency import run_in_threadpool

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from engine import solve, validate

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.path.join(ROOT, "web", "dist")
app = FastAPI(title="school-scheduler")
origins = [origin.strip() for origin in os.getenv("CORS_ORIGINS", "").split(",") if origin.strip()]
if origins:
    app.add_middleware(CORSMiddleware, allow_origins=origins, allow_methods=["GET", "POST"], allow_headers=["Content-Type"])

solves = {}
solves_lock = threading.Lock()


@app.middleware("http")
async def removed_routes(request: Request, call_next):
    if request.url.path in {"/api/workspace", "/api/example"}:
        return JSONResponse(status_code=404, content={"detail": "Not Found"})
    return await call_next(request)


@app.get("/livez")
def livez():
    return {"status": "ok"}


@app.post("/api/solve")
async def do_solve(request: Request):
    try:
        body = bytearray()
        async for chunk in request.stream():
            body.extend(chunk)
            if len(body) > 1_000_000:
                return JSONResponse(status_code=413, content={"status": "ERROR", "message": "La configuración es demasiado grande."})
        try:
            cfg = json.loads(body)
        except (ValueError, UnicodeDecodeError):
            return JSONResponse(status_code=400, content={"status": "ERROR", "message": "La configuración no es JSON válido. Revisa el formato e inténtalo de nuevo."})
        if not isinstance(cfg, dict):
            return JSONResponse(status_code=400, content={"status": "ERROR", "message": "La configuración debe ser un objeto. Revisa el formato e inténtalo de nuevo."})
        try:
            if any(k not in cfg for k in ("days", "periodsPerDay", "breakAfterPeriods", "subjects", "roomTypes", "teachers", "groups", "tasks")):
                raise ValueError
            days = cfg.get("days", [])
            tasks = cfg.get("tasks", [])
            teachers = cfg.get("teachers", {})
            groups = cfg.get("groups", [])
            subjects = cfg.get("subjects", {})
            periods = cfg.get("periodsPerDay", 0)
            if isinstance(periods, bool) or not isinstance(periods, int):
                raise ValueError
            if not isinstance(days, list) or not isinstance(tasks, list) or not isinstance(teachers, dict) or not isinstance(groups, list) or not isinstance(subjects, dict):
                raise ValueError
            if len(days) > 7 or int(periods) > 16 or len(tasks) > 3000 or len(teachers) > 1000 or len(groups) > 500 or len(subjects) > 300:
                raise ValueError
            for task in tasks:
                if not isinstance(task, dict):
                    raise ValueError
                weekly = task.get("weekly", 0)
                if isinstance(weekly, bool) or not isinstance(weekly, int) or not 0 <= int(weekly) <= 60:
                    raise ValueError
        except (TypeError, ValueError, OverflowError):
            return JSONResponse(status_code=400, content={"status": "ERROR", "message": "La configuración no es válida o supera los límites de la versión en línea. Revisa los datos o usa el descargable para colegios más grandes."})
        problems = validate(cfg)
        if problems:
            return {"status": "INVALID", "message": "Revisa la configuración antes de generar:", "problems": problems}
        try:
            limit = float(cfg.get("_timeLimit", 30))
            if math.isnan(limit):
                limit = 30
        except (TypeError, ValueError, OverflowError):
            limit = 30
        limit = max(5, min(60, limit))
        forwarded = request.headers.get("x-forwarded-for")
        ip = forwarded.split(",")[-1].strip() if forwarded else request.client.host
        with solves_lock:
            now = time.monotonic()
            recent = [stamp for stamp in solves.get(ip, []) if stamp > now - 3600]
            if len(recent) >= 30:
                solves[ip] = recent
                return JSONResponse(status_code=429, content={"status": "LIMIT", "message": "Llegaste al límite de horarios por hora. Intenta de nuevo en un rato."})
            recent.append(now)
            solves[ip] = recent
        return await run_in_threadpool(solve, cfg, time_limit=limit)
    except Exception:
        logging.exception("Error al generar el horario")
        return JSONResponse(status_code=500, content={"status": "ERROR", "message": "No se pudo generar el horario. Intenta de nuevo."})


if os.path.isdir(DIST):
    app.mount("/", StaticFiles(directory=DIST, html=True), name="web")
