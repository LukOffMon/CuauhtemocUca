#!/bin/bash
# Pega este archivo en Oracle Cloud al crear la máquina: «Show advanced options» → «Management» →
# «Paste cloud-init script». La máquina se instala sola al arrancar (5-10 minutos).
# Después, para ver la dirección y las claves:  ssh ubuntu@<ip>  y  sudo cat /var/log/liquid-motor.log
RAMA=feat/liquid-motor   # cuando el PR se fusione: main
curl -fsSL "https://raw.githubusercontent.com/LukOffMon/CuauhtemocUca/$RAMA/playlist-mp3/oracle/instalar.sh" -o /root/instalar-motor.sh
RAMA="$RAMA" bash /root/instalar-motor.sh > /var/log/liquid-motor.log 2>&1
chmod 600 /var/log/liquid-motor.log
