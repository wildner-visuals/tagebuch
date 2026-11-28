"""Erzeugt die App-Symbole (Tagebuch: Blatt mit Zeilen auf Pflaumenviolett) ohne Zusatzpakete. Im App-Ordner ausführen."""
import struct, zlib

BG = (109, 63, 99)
PAPER = (255, 253, 248)
LINE = (200, 170, 195)
INK = (109, 63, 99)

def pixel(x, y):  # x, y in 0..1
    if 0.24 <= x <= 0.76 and 0.18 <= y <= 0.82:
        if 0.30 <= x <= 0.70 and any(abs(y - t) < 0.018 for t in (0.36, 0.46, 0.56, 0.66)):
            return LINE
        if 0.30 <= x <= 0.70 and abs(y - 0.26) < 0.03:
            return INK
        return PAPER
    return BG

def smooth(px, py, size):
    s = [pixel((px + a) / size, (py + b) / size) for a in (.25, .75) for b in (.25, .75)]
    return [sum(c) // 4 for c in zip(*s)]

def write(size):
    raw = b"".join(b"\0" + bytes(v for px in range(size) for v in smooth(px, py, size)) for py in range(size))
    chunk = lambda t, d: struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d))
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 2, 0, 0, 0)) + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b"")
    open(f"icons/icon-{size}.png", "wb").write(png)

write(192); write(512)
