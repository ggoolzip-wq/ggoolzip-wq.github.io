#!/usr/bin/env bash
# Cloudflare Pages 배포용 폴더(_site) — 사이트에 필요한 파일만 (server/, tests/ 등 제외)
set -e
cd "$(dirname "$0")/.."
rm -rf _site && mkdir _site
for f in index.html feed.json prices.json sunday.png favicon.png apple-touch-icon.png robots.txt sitemap.xml og.png epicbeam_sprite.webp epicbeam_s720.webp epicbeam_static.png; do [ -f "$f" ] && cp "$f" _site/; done
[ -d ocr ] && cp -r ocr _site/  # b283: 화면 자동 기록 OCR (tesseract.js·kor, Apache-2.0)
[ -d fonts ] && cp -r fonts _site/  # b343: Paperlogy 글꼴 (b340에서 배포 누락)
[ -d sise ] && cp -r sise _site/  # b477: 챌섭 시세 사진 생성기(소유자 창에서만 불러옴)
[ -d data ] && mkdir -p _site/data && cp data/bosses_auto.json data/ar_guide_*.webp _site/data/ 2>/dev/null || true  # b251 + b294 안내 예시 이미지
printf '/*\n  Cache-Control: no-cache\n' > _site/_headers
echo "_site: $(ls _site | tr '\n' ' ')"
