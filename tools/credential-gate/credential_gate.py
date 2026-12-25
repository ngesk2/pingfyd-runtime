#!/usr/bin/env python3
"""Credential gate: fail if credential-shaped files or token patterns enter the tree.

Standing rule (Item 645 prevention): audit and gate tooling reports NAMES AND COUNTS
ONLY. This scanner never prints a matched value, a matched line, or a line number
context beyond the file path and the pattern class.
"""
import os, re, sys

FILENAME_PATTERNS = [
    re.compile(r"(^|/)\.env($|\.)"), re.compile(r"(?i)credential"),
    re.compile(r"(?i)client_secret"), re.compile(r"\.pem$"), re.compile(r"\.key$"),
    re.compile(r"(^|/)id_rsa"), re.compile(r"(?i)\.npmrc$"), re.compile(r"(?i)\.pypirc$"),
]
FILENAME_ALLOW = re.compile(r"(?i)(\.example|\.sample|\.template|credential[_-]gate)")
CONTENT_PATTERNS = {
    "hf_token": re.compile(r"hf_[A-Za-z0-9]{20,}"),
    "github_token": re.compile(r"gh[pousr]_[A-Za-z0-9]{20,}"),
    "openai_style_key": re.compile(r"sk-[A-Za-z0-9]{20,}"),
    "aws_access_key": re.compile(r"AKIA[0-9A-Z]{16}"),
    "private_key_block": re.compile(r"BEGIN [A-Z ]*PRIVATE KEY"),
    "password_assignment": re.compile(r"(?i)(password|passwd|app_password)\s*[:=]\s*['\"]?\S{8,}"),
    "api_key_assignment": re.compile(r"(?i)(api[_-]?key|secret|token)\s*[:=]\s*['\"]?[A-Za-z0-9+/=_-]{24,}"),
}
CONTENT_ALLOW_FILES = {"package-lock.json", "yarn.lock", "pnpm-lock.yaml"}

def scan(root):
    findings = []
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = [d for d in dirnames if d not in {".git", "node_modules"}]
        for fn in filenames:
            path = os.path.join(dirpath, fn)
            rel = os.path.relpath(path, root)
            if any(p.search(rel) for p in FILENAME_PATTERNS) and not FILENAME_ALLOW.search(rel):
                findings.append((rel, "credential-shaped filename"))
                continue
            if fn in CONTENT_ALLOW_FILES or os.path.getsize(path) > 500_000:
                continue
            try:
                with open(path, "r", encoding="utf-8", errors="strict") as fh:
                    text = fh.read()
            except (UnicodeDecodeError, OSError):
                continue
            for name, pat in CONTENT_PATTERNS.items():
                n = 0
                for m in pat.finditer(text):
                    token = m.group(0)
                    # Variable references, redaction markers, and placeholders are the cured form, not findings.
                    if "${" in token or "REDACTED" in token or "CHANGEME" in token.upper():
                        continue
                    n += 1
                if n:
                    findings.append((rel, f"content pattern {name} x{n}"))
    return findings

if __name__ == "__main__":
    root = sys.argv[1] if len(sys.argv) > 1 else "."
    hits = scan(root)
    if hits:
        print("CREDENTIAL GATE: FAIL")
        for rel, kind in sorted(hits):
            print(f"  {rel}: {kind}")
        sys.exit(1)
    print("CREDENTIAL GATE: PASS (no credential-shaped files or token patterns found)")
