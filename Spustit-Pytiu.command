#!/bin/bash
# Dvojklikom spustí Pýtiu (pomocníka s Claude Sonnet 5.5 a hľadaním na webe) a otvorí knihu
# v prehliadači na http://localhost:8766. Zavretím tohto okna sa pomocník vypne.
# S telefónom v tej istej Wi-Fi: spusti v termináli  ./Spustit-Pytiu.command --wifi
cd "$(dirname "$0")" || exit 1
( sleep 1.5; open "http://localhost:8766" ) &
exec node pytia-server.js "$@"
