"""Erzeugt die App-Symbole (Tagebuch: Buch mit Lesezeichen auf Pflaume) ohne Zusatzpakete. Im App-Ordner ausführen."""
import struct, zlib

BG_OBEN, BG_UNTEN = (132, 92, 142), (70, 42, 82)
PAPER, RUECKEN = (255, 253, 248), (201, 184, 238)
BAND, LINE = (114, 87, 154), (214, 202, 224)

def rund(x, y, l, o, r, u, rad):  # Rechteck mit runden Ecken
    if not (l <= x <= r and o <= y <= u): return False
    dx, dy = max(l + rad - x, x - r + rad, 0), max(o + rad - y, y - u + rad, 0)
    return dx * dx + dy * dy <= rad * rad

def pixel(x, y):  # x, y in 0..1
    if rund(x, y, .24, .18, .77, .82, .06):
        if x < .33: return RUECKEN
        if .58 <= x <= .68 and y < .47 - max(0, .05 - abs(x - .63)): return BAND
        for t, r in ((.56, .69), (.64, .69), (.72, .58)):
            if rund(x, y, .41, t - .014, r, t + .014, .014): return LINE
        return PAPER
    return tuple(round(a + (b - a) * y) for a, b in zip(BG_OBEN, BG_UNTEN))

def smooth(px, py, size):
    s = [pixel((px + a / 8) / size, (py + b / 8) / size) for a in (1, 3, 5, 7) for b in (1, 3, 5, 7)]
    return [sum(c) // 16 for c in zip(*s)]

def write(size):
    raw = b"".join(b"\0" + bytes(v for px in range(size) for v in smooth(px, py, size)) for py in range(size))
    chunk = lambda t, d: struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d))
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 2, 0, 0, 0)) + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b"")
    open(f"icons/icon-{size}.png", "wb").write(png)

write(192); write(512)
