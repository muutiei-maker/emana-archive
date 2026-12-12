#!/usr/bin/env python3
"""Solve the Emana archive repeated-squaring puzzle.

This is intentionally simple. A future solver should use an optimized
big-integer library or dedicated hardware; the squarings are sequential.
"""
import base64
import hashlib
import json
import pathlib
import sys

try:
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
except ImportError:
    sys.exit("Install the Python cryptography package first: pip install cryptography")

path = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "puzzle.json")
puzzle = json.loads(path.read_text())
n = int(puzzle["modulus_decimal"])
y = int(puzzle["base_decimal"])
for i in range(puzzle["squarings"]):
    y = y * y % n
    if i and i % 1_000_000_000 == 0:
        print(f"{i} / {puzzle['squarings']}", file=sys.stderr)
key = hashlib.sha256(b"emana-archive-puzzle-v1\0" + y.to_bytes(256, "big")).digest()
share = AESGCM(key).decrypt(
    base64.b64decode(puzzle["nonce_base64"]),
    base64.b64decode(puzzle["ciphertext_base64"]),
    b"emana-archive-puzzle-v1",
)
print(share.decode())
