#!/bin/sh
# YouTube cambia a menudo y yt-dlp se pone al día casi cada semana: se actualiza en cada arranque.
# (docker compose restart motor = actualizar; las copias a medias siguen solas al volver)
pip install --no-cache-dir -q -U "yt-dlp[default]" bgutil-ytdlp-pot-provider || echo "No se pudo actualizar yt-dlp; sigo con el que hay."
exec python server.py
