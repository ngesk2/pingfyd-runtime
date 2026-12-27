# CRX agent tooling image
# Rewritten 2026-12-27 (repo presence audit cure). The previous version
# copied authoritative/, derived/, and experimental/ trees that do not
# exist in this repository. Build context is this directory (agents/):
# every path below exists in it.
FROM python:3.11-slim

WORKDIR /agents

COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

COPY crx_workspace_indexer.py ./

CMD ["python", "crx_workspace_indexer.py"]
