#!/usr/bin/env python3
"""Trace official Maple town map renders into compact 8-bit banners (b449)."""
from __future__ import annotations
import os, io, base64
from PIL import Image, ImageDraw, ImageFont, ImageEnhance, ImageFilter, ImageChops

REF = '/tmp/maple_refs'
OUT = '/workspace/theme3/assets/towns'
REPORT = '/workspace/reward_report_1114/theme3'
os.makedirs(OUT, exist_ok=True)
os.makedirs(REPORT, exist_ok=True)

# Iconic crops chosen from official KMS 365 map renders (maplestory.io).
# Boxes are (x0,y0,x1,y1) on the full render.
CROPS = {
    # mushroom houses + park sign; skip repeating cobble
    'henesys': dict(src='henesys_ref.png', box=(0, 0, 5863, 920),
                    sky=((8,14,32),(24,42,72),(36,58,48)), name='헤네시스'),
    # mid treehouses + giant trunk
    'ellinia': dict(src='ellinia_ref.png', box=(0, 780, 1612, 1960),
                    sky=((6,16,16),(8,32,26),(10,28,22)), name='엘리니아'),
    # tents, rocks, totems, sanctuary (busy mid band)
    'perion': dict(src='perion_ref.png', box=(0, 420, 3078, 1680),
                   sky=((28,12,8),(58,30,16),(42,22,12)), name='페리온'),
    # cranes, Jazz neon, graffiti street
    'kerning': dict(src='kerning_ref.png', box=(0, 0, 3870, 1180),
                    sky=((6,6,16),(16,12,32),(22,14,28)), name='커닝시티'),
    # whale ship + palms + islands (harbor, not ship interior)
    'nautilus': dict(src='nautilus_dock_ref.png', box=(80, 0, 4000, 1339),
                     sky=((6,14,26),(8,28,44),(8,36,52)), name='노틸러스'),
}

W, H = 480, 96
W2, H2 = 960, 192
NCOLORS = 28


def gradient(size, top, mid, bot):
    w, h = size
    im = Image.new('RGB', size, top)
    px = im.load()
    for y in range(h):
        t = y / max(h-1, 1)
        if t < 0.55:
            u = t / 0.55
            c = tuple(int(top[i]*(1-u)+mid[i]*u) for i in range(3))
        else:
            u = (t-0.55)/0.45
            c = tuple(int(mid[i]*(1-u)+bot[i]*u) for i in range(3))
        for x in range(w):
            px[x, y] = c
    return im


def hills(im, color, y0_ratio=0.55, bumps=None):
    """Very simple 8-bit hill silhouettes (Henesys nature hint)."""
    w, h = im.size
    d = ImageDraw.Draw(im)
    y0 = int(h * y0_ratio)
    bumps = bumps or [(0.05, 0.22, 0.18), (0.28, 0.22, 0.14), (0.55, 0.28, 0.20), (0.82, 0.22, 0.16)]
    for cx, rw, rh in bumps:
        x0 = int((cx-rw)*w); x1 = int((cx+rw)*w)
        y1 = h
        ytop = int(y0 - rh*h)
        d.ellipse([x0, ytop, x1, y1+int(0.2*h)], fill=color)
    return im


def water(im, y0_ratio=0.72, col=(8, 40, 64), highlight=(40, 90, 120)):
    w, h = im.size
    d = ImageDraw.Draw(im)
    y0 = int(h * y0_ratio)
    d.rectangle([0, y0, w, h], fill=col)
    # a few pixel wave lines
    step = max(2, h // 24)
    for i, y in enumerate(range(y0, h, step)):
        if i % 2 == 0:
            d.line([(0, y), (w, y)], fill=highlight)
    return im


def composite_crop(path, box, sky, kind):
    src = Image.open(path).convert('RGBA')
    crop = src.crop(box)
    # scale to 2x banner first (smooth-ish then we quantize)
    # Use BOX for slightly chunky downscale (area average)
    tmp_w, tmp_h = W2, H2
    # Fit crop into banner: cover
    cw, ch = crop.size
    scale = max(tmp_w / cw, tmp_h / ch)
    nw, nh = int(cw * scale + 0.5), int(ch * scale + 0.5)
    fitted = crop.resize((nw, nh), Image.Resampling.BOX)
    # center crop
    x0 = max(0, (nw - tmp_w)//2)
    y0 = max(0, (nh - tmp_h)//2)
    # bias slightly downward so feet/ground stay (except ellinia prefer mid)
    if kind == 'ellinia':
        y0 = max(0, min(nh-tmp_h, (nh-tmp_h)//2))
    elif kind in ('henesys', 'kerning', 'perion'):
        y0 = max(0, min(nh-tmp_h, int((nh-tmp_h)*0.35)))
    elif kind == 'nautilus':
        # contain by height so the whale ship stays fully visible, letterbox sides
        scale_h = tmp_h / ch
        nw2, nh2 = int(cw * scale_h + 0.5), tmp_h
        fitted = crop.resize((nw2, nh2), Image.Resampling.BOX)
        x0 = 0; y0 = 0
        # we'll paste centered later
    if kind != 'nautilus':
        fitted = fitted.crop((x0, y0, x0+tmp_w, y0+tmp_h))
    bg = gradient((tmp_w, tmp_h), *sky)
    if kind == 'henesys':
        hills(bg, (18, 48, 28), 0.62)
    if kind == 'nautilus':
        water(bg, 0.70, (8, 36, 58), (30, 80, 110))
        canvas = bg.convert('RGBA')
        xoff = max(0, (tmp_w - fitted.size[0])//2)
        yoff = max(0, (tmp_h - fitted.size[1])//2)
        canvas.alpha_composite(fitted.convert('RGBA'), (xoff, yoff))
        return canvas.convert('RGB')
    # paste with alpha
    out = bg.convert('RGBA')
    out.alpha_composite(fitted)
    return out.convert('RGB')


def to_8bit(im, kind):
    # slight contrast, then darken for dark UI, then quantize
    im = ImageEnhance.Contrast(im).enhance(1.12)
    im = ImageEnhance.Color(im).enhance(1.08)
    # Kerning: punch neon a bit
    if kind == 'kerning':
        im = ImageEnhance.Color(im).enhance(1.12)
        im = ImageEnhance.Brightness(im).enhance(0.82)
    elif kind == 'henesys':
        im = ImageEnhance.Brightness(im).enhance(0.88)
    elif kind == 'ellinia':
        im = ImageEnhance.Brightness(im).enhance(0.86)
    elif kind == 'perion':
        im = ImageEnhance.Brightness(im).enhance(0.92)
        rust = Image.new('RGB', im.size, (80, 28, 8))
        im = Image.blend(im, rust, 0.14)
    elif kind == 'nautilus':
        im = ImageEnhance.Brightness(im).enhance(1.05)
        im = ImageEnhance.Color(im).enhance(1.22)
        im = ImageEnhance.Contrast(im).enhance(1.15)
    # navy veil, stronger at top
    veil = Image.new('RGB', im.size, (8, 12, 24))
    mask = Image.linear_gradient('L').resize(im.size)
    # invert so top is more veiled? linear_gradient is black at top, white at bottom in PIL
    # We want slight overall veil + fade into navy at very top and bottom edges
    veil_amt=0.04 if kind=='nautilus' else 0.08
    im = Image.blend(im, veil, veil_amt)
    # very slight edge fade only (CSS also fades into the page)
    w, h = im.size
    fade = Image.new('L', (w, h), 0)
    fp = fade.load()
    band=max(4, int(h*0.06))
    for y in range(h):
        v=0
        if y < band:
            v = int(90 * (1 - y/band))
        if y > h-band:
            v = max(v, int(90 * ((y-(h-band))/band)))
        if v:
            for x in range(w):
                fp[x, y] = v
    im = Image.composite(veil, im, fade)
    # quantize
    q = im.quantize(colors=NCOLORS, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    rgb = q.convert('RGB')
    return rgb


def save_png(im, path, colors=NCOLORS):
    q = im.quantize(colors=colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    q.save(path, format='PNG', optimize=True)
    return os.path.getsize(path)


def make_all():
    arts = {}
    refs_for_cmp = {}
    for key, cfg in CROPS.items():
        src = os.path.join(REF, cfg['src'])
        raw = composite_crop(src, cfg['box'], cfg['sky'], key)
        bit = to_8bit(raw, key)
        # 2x (already 960x192) and 1x nearest
        p2 = os.path.join(OUT, f'{key}@2.png')
        p1 = os.path.join(OUT, f'{key}.png')
        sz2 = save_png(bit, p2)
        small = bit.resize((W, H), Image.Resampling.NEAREST)
        sz1 = save_png(small, p1)
        arts[key] = bit
        # reference crop (not 8bit) scaled for comparison
        src_im = Image.open(src).convert('RGBA')
        crop = src_im.crop(cfg['box'])
        # same cover geometry at 960x192 for fair compare, on a mid gray
        cw, ch = crop.size
        scale = max(W2/cw, H2/ch)
        nw, nh = int(cw*scale+0.5), int(ch*scale+0.5)
        fitted = crop.resize((nw, nh), Image.Resampling.BOX)
        x0 = max(0, (nw-W2)//2)
        y0 = max(0, (nh-H2)//2)
        if key == 'ellinia':
            y0 = max(0, min(nh-H2, (nh-H2)//2))
        elif key in ('henesys', 'kerning', 'perion'):
            y0 = max(0, min(nh-H2, int((nh-H2)*0.35)))
        elif key == 'nautilus':
            scale_h = H2 / ch
            nw2, nh2 = int(cw * scale_h + 0.5), H2
            fitted = crop.resize((nw2, nh2), Image.Resampling.BOX)
            paper = Image.new('RGBA', (W2, H2), (12, 16, 28, 255))
            paper.alpha_composite(fitted.convert('RGBA'), ((W2-nw2)//2, 0))
            refs_for_cmp[key] = paper.convert('RGB')
            print(f'{key:10} 1x={sz1/1024:.1f}KB 2x={sz2/1024:.1f}KB')
            continue
        fitted = fitted.crop((x0, y0, x0+W2, y0+H2))
        paper = Image.new('RGBA', (W2, H2), (12, 16, 28, 255))
        paper.alpha_composite(fitted)
        refs_for_cmp[key] = paper.convert('RGB')
        print(f'{key:10} 1x={sz1/1024:.1f}KB 2x={sz2/1024:.1f}KB')
    return arts, refs_for_cmp


def font(size, bold=False):
    path = '/tmp/Paperlogy-7Bold.ttf' if bold else '/tmp/Paperlogy-6SemiBold.ttf'
    if not os.path.exists(path):
        path = '/tmp/Paperlogy-4Regular.ttf'
    return ImageFont.truetype(path, size)


def collection(arts):
    # 5 rows, each town at 960x192, labels
    pad, gap, label_h = 24, 16, 36
    cols = 1
    rows = 5
    Wimg = W2
    Himg = H2
    width = pad*2 + Wimg
    height = pad + rows*(label_h + Himg + gap) + pad
    bg = Image.new('RGB', (width, height), (10, 14, 26))
    d = ImageDraw.Draw(bg)
    title = '마을 다섯 곳'
    ftitle = font(28, True)
    # title at top — add space
    # actually put title in first pad by expanding
    # redo with title
    title_h = 56
    height = title_h + pad + rows*(label_h + Himg + gap) + pad
    bg = Image.new('RGB', (width, height), (10, 14, 26))
    d = ImageDraw.Draw(bg)
    # gold frame 2px
    d.rectangle([1, 1, width-2, height-2], outline=(232, 197, 90))
    d.rectangle([3, 3, width-4, height-4], outline=(46, 58, 85))
    d.text((pad, 16), title, font=ftitle, fill=(232, 197, 90))
    y = title_h
    order = ['henesys', 'ellinia', 'kerning', 'perion', 'nautilus']
    flab = font(22, True)
    for key in order:
        name = CROPS[key]['name']
        d.text((pad, y), name, font=flab, fill=(232, 236, 244))
        y += label_h
        bg.paste(arts[key], (pad, y))
        # thin gold line under
        y += Himg + gap
    path = os.path.join(REPORT, '04_마을_5종.png')
    bg.save(path, optimize=True)
    print('collection', path, os.path.getsize(path)/1024)
    return path


def comparison(arts, refs):
    # 5 rows, two columns: 참조 원본 | 새로 그린 그림
    pad, gap, label_h, colgap = 24, 18, 32, 20
    cell_w, cell_h = W2, H2
    header_h = 64
    col_title_h = 36
    width = pad*2 + cell_w*2 + colgap
    height = header_h + col_title_h + 5*(label_h + cell_h + gap) + pad
    bg = Image.new('RGB', (width, height), (10, 14, 26))
    d = ImageDraw.Draw(bg)
    d.rectangle([1, 1, width-2, height-2], outline=(232, 197, 90))
    d.rectangle([3, 3, width-4, height-4], outline=(46, 58, 85))
    d.text((pad, 16), '참조 원본과 새로 그린 그림', font=font(28, True), fill=(232, 197, 90))
    # column titles
    x1, x2 = pad, pad + cell_w + colgap
    d.text((x1, header_h), '참조 원본', font=font(20, True), fill=(167, 139, 250))
    d.text((x2, header_h), '새로 그린 그림', font=font(20, True), fill=(232, 197, 90))
    y = header_h + col_title_h
    order = ['henesys', 'ellinia', 'kerning', 'perion', 'nautilus']
    for key in order:
        name = CROPS[key]['name']
        d.text((pad, y), name, font=font(20, True), fill=(232, 236, 244))
        y += label_h
        bg.paste(refs[key], (x1, y))
        bg.paste(arts[key], (x2, y))
        y += cell_h + gap
    path = os.path.join(REPORT, '05_참조_비교.png')
    bg.save(path, optimize=True)
    print('compare', path, os.path.getsize(path)/1024)
    return path


def css_data_uris():
    """Emit CSS custom properties with data URIs for test servers without assets copy issues."""
    lines = []
    for key in ('henesys', 'ellinia', 'kerning', 'perion', 'nautilus'):
        p = os.path.join(OUT, f'{key}@2.png')
        b = base64.b64encode(open(p, 'rb').read()).decode('ascii')
        lines.append(f'  --town-{key}:url(data:image/png;base64,{b});')
    return '\n'.join(lines)


if __name__ == '__main__':
    arts, refs = make_all()
    collection(arts)
    comparison(arts, refs)
    open('/tmp/town_uris.css', 'w').write(css_data_uris())
    print('wrote /tmp/town_uris.css', os.path.getsize('/tmp/town_uris.css'))
