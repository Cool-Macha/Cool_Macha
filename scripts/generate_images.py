"""Generate placeholder product mockups and banner art for Cool Macha.

Run:  python3 scripts/generate_images.py
Needs: pip install cairocffi pillow fonttools brotli

Every design here is original lettering (no film stills, logos or actor
likenesses). Replace these with real product photos before launch.
"""
import io
import json
import math
import os
import sys

import cairocffi as cairo
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "products")
FONT_DIR = os.path.join(ROOT, ".cache", "fonts")
W, H = 900, 1125
BG = (238, 234, 226)


def ensure_font(pkg, fname):
    os.makedirs(FONT_DIR, exist_ok=True)
    ttf = os.path.join(FONT_DIR, fname.replace(".woff2", ".ttf"))
    if not os.path.exists(ttf):
        f = TTFont(os.path.join(ROOT, "node_modules", "@fontsource", pkg, "files", fname))
        f.flavor = None
        f.save(ttf)
    return ttf


ANTON = ensure_font("anton", "anton-latin-400-normal.woff2")
MONT = ensure_font("montserrat", "montserrat-latin-800-normal.woff2")


def hex_rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i : i + 2], 16) for i in (0, 2, 4))


def shade(rgb, f):
    return tuple(max(0, min(255, int(c * f))) for c in rgb)


# ---------- garment silhouettes (cairo) ----------

def tee_path(ctx, wide=1.0, long_sleeve=False):
    cx = W / 2
    def X(x):
        return cx + (x - cx) * wide
    ctx.move_to(X(385), 215)
    ctx.curve_to(X(410), 262, X(490), 262, X(515), 215)
    ctx.line_to(X(645), 245)
    if long_sleeve:
        ctx.line_to(X(745), 335)
        ctx.line_to(X(795), 800)
        ctx.line_to(X(725), 815)
        ctx.line_to(X(645), 455)
    else:
        ctx.line_to(X(780), 380)
        ctx.line_to(X(705), 462)
        ctx.line_to(X(645), 410)
    ctx.line_to(X(655), 900)
    ctx.curve_to(X(520), 912, X(380), 912, X(245), 900)
    if long_sleeve:
        ctx.line_to(X(255), 455)
        ctx.line_to(X(175), 815)
        ctx.line_to(X(105), 800)
        ctx.line_to(X(155), 335)
    else:
        ctx.line_to(X(255), 410)
        ctx.line_to(X(195), 462)
        ctx.line_to(X(120), 380)
    ctx.line_to(X(255), 245)
    ctx.close_path()


def draw_garment(kind, color, wide=1.0):
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    ctx = cairo.Context(surf)
    ctx.set_source_rgb(*[c / 255 for c in BG])
    ctx.paint()
    rgb = hex_rgb(color)
    base = [c / 255 for c in rgb]
    dark = [c / 255 for c in shade(rgb, 0.78)]

    # soft floor shadow
    for i in range(14):
        ctx.save()
        ctx.translate(W / 2, 950)
        ctx.scale(1, 0.12)
        ctx.arc(0, 0, 300 - i * 8, 0, 2 * math.pi)
        ctx.restore()
        ctx.set_source_rgba(0, 0, 0, 0.012)
        ctx.fill()

    if kind == "hoodie":
        # hood behind neck
        ctx.move_to(330, 255)
        ctx.curve_to(290, 60, 610, 60, 570, 255)
        ctx.close_path()
        ctx.set_source_rgb(*dark)
        ctx.fill()

    tee_path(ctx, wide, long_sleeve=kind in ("longsleeve", "hoodie"))
    grad = cairo.LinearGradient(0, 200, W, 1000)
    grad.add_color_stop_rgb(0, *[min(1, c * 1.08 + 0.02) for c in base])
    grad.add_color_stop_rgb(1, *[c * 0.9 for c in base])
    ctx.set_source(grad)
    ctx.fill_preserve()
    ctx.set_source_rgba(0, 0, 0, 0.18)
    ctx.set_line_width(2)
    ctx.stroke()

    # collar rib
    ctx.set_source_rgb(*dark)
    ctx.set_line_width(14)
    cx = W / 2
    ctx.move_to(cx - 65 * wide, 218)
    ctx.curve_to(cx - 40 * wide, 268, cx + 40 * wide, 268, cx + 65 * wide, 218)
    ctx.stroke()

    if kind == "hoodie":
        ctx.set_source_rgba(0, 0, 0, 0.12)
        ctx.move_to(330, 690)
        ctx.line_to(570, 690)
        ctx.line_to(610, 830)
        ctx.line_to(290, 830)
        ctx.close_path()
        ctx.fill()
        ctx.set_source_rgb(*[c / 255 for c in shade(rgb, 1.15)])
        ctx.set_line_width(4)
        for dx in (-30, 30):
            ctx.move_to(cx + dx, 262)
            ctx.line_to(cx + dx * 1.2, 380)
            ctx.stroke()

    return surf


def draw_poster(color):
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    ctx = cairo.Context(surf)
    ctx.set_source_rgb(*[c / 255 for c in BG])
    ctx.paint()
    ctx.set_source_rgba(0, 0, 0, 0.15)
    ctx.rectangle(178, 148, 560, 800)
    ctx.fill()
    ctx.set_source_rgb(1, 1, 1)
    ctx.rectangle(160, 130, 580, 820)
    ctx.fill()
    ctx.set_source_rgb(*[c / 255 for c in hex_rgb(color)])
    ctx.rectangle(190, 160, 520, 760)
    ctx.fill()
    return surf


def draw_tote(color):
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    ctx = cairo.Context(surf)
    ctx.set_source_rgb(*[c / 255 for c in BG])
    ctx.paint()
    rgb = [c / 255 for c in hex_rgb(color)]
    ctx.set_line_width(26)
    ctx.set_source_rgb(*[c * 0.85 for c in rgb])
    for x in (330, 570):
        ctx.move_to(x - 60, 330)
        ctx.curve_to(x - 60, 120, x + 60, 120, x + 60, 330)
        ctx.stroke()
    ctx.move_to(220, 320)
    ctx.line_to(680, 320)
    ctx.line_to(700, 1000)
    ctx.line_to(200, 1000)
    ctx.close_path()
    ctx.set_source_rgb(*rgb)
    ctx.fill_preserve()
    ctx.set_source_rgba(0, 0, 0, 0.15)
    ctx.set_line_width(2)
    ctx.stroke()
    return surf


def surf_to_pil(surf):
    buf = io.BytesIO()
    surf.write_to_png(buf)
    buf.seek(0)
    return Image.open(buf).convert("RGBA")


# ---------- prints (PIL) ----------

def fit_font(path, text, max_w, start):
    size = start
    while size > 10:
        f = ImageFont.truetype(path, size)
        if f.getbbox(text)[2] - f.getbbox(text)[0] <= max_w:
            return f
        size -= 2
    return ImageFont.truetype(path, size)


def tinted_logo(ink, width):
    logo = Image.open(os.path.join(ROOT, "public", "brand", "logo-black.png")).convert("RGBA")
    ratio = width / logo.width
    logo = logo.resize((int(logo.width * ratio), int(logo.height * ratio)), Image.LANCZOS)
    solid = Image.new("RGBA", logo.size, hex_rgb(ink) + (255,))
    solid.putalpha(logo.getchannel("A"))
    return solid


def render_print(p, width):
    """Return an RGBA image of the artwork, `width` px wide."""
    ink = hex_rgb(p["ink"])
    style = p["style"]
    l1, l2 = p["lines"]
    h = int(width * 1.05)
    img = Image.new("RGBA", (width, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if style == "logo":
        lg = tinted_logo(p["ink"], int(width * 0.92))
        img.alpha_composite(lg, ((width - lg.width) // 2, int(h * 0.12)))
        f = fit_font(MONT, "ULTIMATE MASS WEAR", int(width * 0.7), int(width * 0.07))
        d.text((width / 2, lg.height + int(h * 0.2)), "ULTIMATE MASS WEAR", font=f, fill=ink, anchor="mm")
        return img
    if style == "stack":
        f1 = fit_font(ANTON, l1, int(width * 0.95), int(width * 0.42))
        f2 = fit_font(ANTON, l2, int(width * 0.95), int(width * 0.42))
        y = int(h * 0.08)
        d.text((width / 2, y), l1, font=f1, fill=ink, anchor="mt")
        y += f1.getbbox(l1)[3] + int(width * 0.04)
        d.rectangle([width * 0.1, y, width * 0.9, y + max(4, width // 60)], fill=ink)
        y += int(width * 0.06)
        d.text((width / 2, y), l2, font=f2, fill=ink, anchor="mt")
        y += f2.getbbox(l2)[3] + int(width * 0.05)
        f3 = ImageFont.truetype(MONT, max(10, width // 22))
        d.text((width / 2, y), "COOL MACHA  •  KL", font=f3, fill=ink, anchor="mt")
        return img
    if style == "ticket":
        pad = int(width * 0.04)
        lw = max(4, width // 70)
        box = [pad, int(h * 0.12), width - pad, int(h * 0.78)]
        d.rounded_rectangle(box, radius=width // 18, outline=ink, width=lw)
        r = width // 16
        midy = (box[1] + box[3]) // 2
        for x in (box[0], box[2]):
            d.ellipse([x - r, midy - r, x + r, midy + r], fill=(0, 0, 0, 0), outline=ink, width=lw)
            d.pieslice([x - r + lw, midy - r + lw, x + r - lw, midy + r - lw], 0, 360, fill=(0, 0, 0, 0))
        f0 = ImageFont.truetype(MONT, max(10, width // 20))
        d.text((width / 2, box[1] + width * 0.08), "ADMIT ONE  •  SEAT M-01", font=f0, fill=ink, anchor="mm")
        f1 = fit_font(ANTON, l1, int(width * 0.78), int(width * 0.22))
        f2 = fit_font(ANTON, l2, int(width * 0.78), int(width * 0.22))
        d.text((width / 2, midy - width * 0.02), l1, font=f1, fill=ink, anchor="mb")
        d.text((width / 2, midy + width * 0.02), l2, font=f2, fill=ink, anchor="mt")
        d.text((width / 2, box[3] - width * 0.07), "COOL MACHA TALKIES", font=f0, fill=ink, anchor="mm")
        return img
    # badge
    lw = max(4, width // 60)
    c = width / 2
    R = width * 0.46
    cy = h * 0.47
    d.ellipse([c - R, cy - R, c + R, cy + R], outline=ink, width=lw)
    d.ellipse([c - R * 0.86, cy - R * 0.86, c + R * 0.86, cy + R * 0.86], outline=ink, width=max(2, lw // 2))
    f1 = fit_font(ANTON, l1, int(R * 1.4), int(width * 0.2))
    f2 = fit_font(ANTON, l2, int(R * 1.3), int(width * 0.18))
    d.text((c, cy - width * 0.01), l1, font=f1, fill=ink, anchor="mb")
    d.text((c, cy + width * 0.03), l2, font=f2, fill=ink, anchor="mt")
    f3 = ImageFont.truetype(MONT, max(10, width // 24))
    d.text((c, cy - R * 0.62), "•  EST. 2026  •", font=f3, fill=ink, anchor="mm")
    return img


def product_images(p, kind):
    color = p["color"][1]
    if kind == "poster":
        base = surf_to_pil(draw_poster(color))
        art = render_print(p, 440)
        base.alpha_composite(art, (int(W / 2 - art.width / 2), 260))
    elif kind == "tote":
        base = surf_to_pil(draw_tote(color))
        art = render_print(p, 320)
        base.alpha_composite(art, (int(W / 2 - art.width / 2), 430))
    else:
        wide = 1.12 if p["category"] == "oversized-tees" else 1.0
        base = surf_to_pil(draw_garment(kind, color, wide))
        aw = 270 if kind != "hoodie" else 250
        art = render_print(p, aw)
        y = 320 if kind != "hoodie" else 360
        base.alpha_composite(art, (int(W / 2 - art.width / 2), y))
    # close-up
    detail = Image.new("RGBA", (W, H), hex_rgb(color) + (255,))
    art = render_print(p, 720)
    detail.alpha_composite(art, (int(W / 2 - art.width / 2), int(H / 2 - art.height / 2)))
    return base.convert("RGB"), detail.convert("RGB")


def main():
    with open(os.path.join(ROOT, "data", "catalog.json")) as f:
        cat = json.load(f)
    kinds = {c["slug"]: c["kind"] for c in cat["categories"]}
    os.makedirs(OUT, exist_ok=True)
    only = set(sys.argv[1:])
    for p in cat["products"]:
        if only and p["slug"] not in only:
            continue
        front, detail = product_images(p, kinds[p["category"]])
        front.save(os.path.join(OUT, f"{p['slug']}-1.webp"), quality=82)
        detail.save(os.path.join(OUT, f"{p['slug']}-2.webp"), quality=82)
        print("ok", p["slug"])


if __name__ == "__main__":
    main()
