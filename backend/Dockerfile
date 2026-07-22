FROM python:3.11-slim

WORKDIR /app

# libgomp1 is needed by onnxruntime (a Chroma dependency); build-essential covers
# anything else that needs compiling on install.
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libgomp1 \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app ./app

# Data directory (SQLite db, Chroma index, uploaded files) — mount a persistent
# volume here in production (see fly.toml) so it survives restarts/redeploys.
RUN mkdir -p /app/data/uploads /app/data/chroma

ENV DATABASE_URL=sqlite:////app/data/askly.db \
    UPLOAD_DIR=/app/data/uploads \
    CHROMA_DIR=/app/data/chroma \
    PORT=8000

EXPOSE 8000

CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT}"]
