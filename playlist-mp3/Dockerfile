# Motor de Liquid en un servidor: docker compose up -d (mira «Motor de Liquid» en el README)
FROM python:3.12-slim

RUN apt-get update \
 && apt-get install -y --no-install-recommends ffmpeg ca-certificates curl \
 && rm -rf /var/lib/apt/lists/*
# Deno: yt-dlp lo usa para resolver los retos de JavaScript de YouTube
COPY --from=denoland/deno:bin /deno /usr/local/bin/deno

WORKDIR /app
COPY requirements.txt .
# bgutil-ytdlp-pot-provider: pide los «PO tokens» al servicio «pot» del compose, para que YouTube no frene al servidor
RUN pip install --no-cache-dir -r requirements.txt bgutil-ytdlp-pot-provider
COPY . .

ENV MOTOR_DATOS=/datos MOTOR_HOST=0.0.0.0 PORT=8000 PYTHONUNBUFFERED=1
VOLUME /datos
EXPOSE 8000
HEALTHCHECK --interval=60s --timeout=10s CMD curl -fs http://127.0.0.1:8000/api/liquid/salud || exit 1
CMD ["sh", "entrypoint.sh"]
