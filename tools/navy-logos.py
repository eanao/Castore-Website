#!/usr/bin/env python3
"""Make one-colour navy copies of the alumni logos.

    python3 tools/navy-logos.py

Reads every PNG in assets/img/logos/ and writes a navy copy with the same name to
assets/img/logos/navy/, which the drifting alumni rows on index.html and careers.html use.
Run it again after adding or replacing a logo.

How: each logo is laid on white, the darker a pixel the more solid it becomes (so white
cut-outs stay see-through), and the darkest part of each logo is made fully solid, so pale
and dark logos come out equally strong. Plain Python, no extra packages; handles the 8-bit,
non-interlaced PNGs this folder uses.

Hovering a logo on the site shows the original in colour, over the grey section background,
so an original saved on a white background would show a white box. Any original without
transparency therefore has its white made see-through, in place (it looks the same on white).
"""
import os
import struct
import sys
import zlib

NAVY = (0x1A, 0x2F, 0x54)   # --navy in style.css
FLOOR = 0.04                # ignore the faintest specks (off-white backgrounds, JPEG-ish noise)
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "assets", "img", "logos")
OUT = os.path.join(SRC, "navy")
CHANNELS = {0: 1, 2: 3, 4: 2, 6: 4}   # grey, RGB, grey + alpha, RGBA


def read_png(path):
    data = open(path, "rb").read()
    if data[:8] != b"\x89PNG\r\n\x1a\n":
        raise ValueError("not a PNG")
    pos, idat = 8, []
    while pos < len(data):
        n, kind = struct.unpack(">I4s", data[pos:pos + 8])
        body = data[pos + 8:pos + 8 + n]
        pos += n + 12
        if kind == b"IHDR":
            w, h, depth, ctype, _, _, interlace = struct.unpack(">IIBBBBB", body)
        elif kind == b"IDAT":
            idat.append(body)
        elif kind == b"IEND":
            break
    if depth != 8 or interlace or ctype not in CHANNELS:
        raise ValueError("unsupported PNG (depth %d, colour type %d, interlace %d)" % (depth, ctype, interlace))
    ch = CHANNELS[ctype]
    raw = zlib.decompress(b"".join(idat))
    stride = w * ch
    pixels = bytearray(h * stride)
    prev = bytearray(stride)
    i = 0
    for y in range(h):
        f = raw[i]
        line = bytearray(raw[i + 1:i + 1 + stride])
        i += stride + 1
        if f == 1:
            for x in range(ch, stride):
                line[x] = (line[x] + line[x - ch]) & 255
        elif f == 2:
            for x in range(stride):
                line[x] = (line[x] + prev[x]) & 255
        elif f == 3:
            for x in range(stride):
                left = line[x - ch] if x >= ch else 0
                line[x] = (line[x] + ((left + prev[x]) >> 1)) & 255
        elif f == 4:
            for x in range(stride):
                a = line[x - ch] if x >= ch else 0
                b = prev[x]
                c = prev[x - ch] if x >= ch else 0
                p = a + b - c
                pa, pb, pc = abs(p - a), abs(p - b), abs(p - c)
                line[x] = (line[x] + (a if pa <= pb and pa <= pc else b if pb <= pc else c)) & 255
        pixels[y * stride:(y + 1) * stride] = line
        prev = line
    return w, h, ch, pixels


def write_png(path, w, h, rgba):
    rows = bytearray()
    stride = w * 4
    for y in range(h):
        line = rgba[y * stride:(y + 1) * stride]
        rows.append(1)   # "Sub" filter: the colour is flat, so this packs well
        rows += bytes(line[:4]) + bytes((line[x] - line[x - 4]) & 255 for x in range(4, stride))

    def chunk(kind, body):
        return struct.pack(">I", len(body)) + kind + body + struct.pack(">I", zlib.crc32(kind + body) & 0xFFFFFFFF)

    with open(path, "wb") as f:
        f.write(b"\x89PNG\r\n\x1a\n")
        f.write(chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0)))
        f.write(chunk(b"IDAT", zlib.compress(bytes(rows), 9)))
        f.write(chunk(b"IEND", b""))


def navy(w, h, ch, px):
    ink = [0.0] * (w * h)
    for i in range(w * h):
        p = px[i * ch:(i + 1) * ch]
        if ch <= 2:
            r = g = b = p[0]
        else:
            r, g, b = p[0], p[1], p[2]
        a = p[-1] if ch in (2, 4) else 255
        # lay on white, then ink = how dark the pixel is
        lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) * a / 255 + (255 - a)
        ink[i] = 1 - lum / 255
    top = max(ink) if ink else 0
    span = max(top - FLOOR, 0.05)
    out = bytearray(w * h * 4)
    for i, v in enumerate(ink):
        alpha = min(max((v - FLOOR) / span, 0.0), 1.0)
        out[i * 4:i * 4 + 4] = bytes((NAVY[0], NAVY[1], NAVY[2], round(alpha * 255)))
    return out


def clear_white(w, h, ch, px):
    """White background -> transparent, keeping every pixel's look when laid back on white."""
    out = bytearray(w * h * 4)
    for i in range(w * h):
        p = px[i * ch:i * ch + ch]
        r, g, b = (p[0], p[0], p[0]) if ch == 1 else (p[0], p[1], p[2])
        a = max(255 - r, 255 - g, 255 - b)
        if a:
            f = 255 / a
            out[i * 4:i * 4 + 4] = bytes((
                min(255, max(0, round(255 - (255 - r) * f))),
                min(255, max(0, round(255 - (255 - g) * f))),
                min(255, max(0, round(255 - (255 - b) * f))),
                a,
            ))
    return out


def main():
    os.makedirs(OUT, exist_ok=True)
    names = sorted(n for n in os.listdir(SRC) if n.lower().endswith(".png"))
    cleared = []
    for name in names:
        try:
            w, h, ch, px = read_png(os.path.join(SRC, name))
        except ValueError as e:
            print("skipped %s: %s" % (name, e), file=sys.stderr)
            continue
        if ch in (1, 3):   # no transparency: make the white see-through first
            px, ch = clear_white(w, h, ch, px), 4
            write_png(os.path.join(SRC, name), w, h, px)
            cleared.append(name)
        write_png(os.path.join(OUT, name), w, h, navy(w, h, ch, px))
    if cleared:
        print("made the white background see-through in: " + ", ".join(cleared))
    print("wrote %d navy logos to %s" % (len(names), os.path.relpath(OUT, ROOT)))


if __name__ == "__main__":
    main()
