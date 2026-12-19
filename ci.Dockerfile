# Schlanke Base-Image für CI-Jobs in den Forgejo Actions.
#
# Stellt bereit:
#   - Node.js 26 (die exakte Version wird hier gepinnt und sollte mit der
#     .nvmrc übereinstimmen; die Workflows nutzen sie direkt, ohne
#     actions/setup-node — dessen GitHub-Download hängt sich fest)
#   - git, jq, curl (checkout, semantic-release, Forgejo-API-Aufrufe)
#   - Docker CLI (docker/login-, buildx- und build-push-Actions; der Daemon
#     kommt aus dem gemounteten Socket des Runners)
#
# Wird vom "CI Image"-Workflow gebaut und als
# code.d7c.de/danielhaus/danielhaus.de:ci veröffentlicht.
FROM node:26.15.1-slim

RUN apt-get update \
 && apt-get install -y --no-install-recommends ca-certificates curl git jq \
 && install -m 0755 -d /etc/apt/keyrings \
 && curl -fsSL https://download.docker.com/linux/debian/gpg -o /etc/apt/keyrings/docker.asc \
 && . /etc/os-release \
 && echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/debian ${VERSION_CODENAME} stable" \
      > /etc/apt/sources.list.d/docker.list \
 && apt-get update \
 && apt-get install -y --no-install-recommends docker-ce-cli \
 && rm -rf /var/lib/apt/lists/*
