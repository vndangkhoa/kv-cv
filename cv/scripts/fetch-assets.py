#!/usr/bin/env python3
"""
Download and optimize curated fonts and portfolio artwork for Khoa Vo's
AI Creative Manager Portfolio & Executive CV PDF.

Contains NO credentials — fetches only verified public asset URLs and local
portfolio images.
"""

import io
import os
import re
import subprocess
import sys
import tempfile
import urllib.parse
from pathlib import Path

import requests
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
IMG_DIR = ROOT / "assets" / "images"
FONT_DIR = ROOT / "assets" / "fonts"
FONTS_CSS = ROOT / "src" / "fonts.css"

IMG_DIR.mkdir(parents=True, exist_ok=True)
FONT_DIR.mkdir(parents=True, exist_ok=True)
FONTS_CSS.parent.mkdir(parents=True, exist_ok=True)

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
        "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
    )
}

GOOGLE_FONTS_URL = (
    "https://fonts.googleapis.com/css2?"
    "family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,400;1,600&"
    "family=Be+Vietnam+Pro:wght@400;500;600;700&"
    "family=JetBrains+Mono:wght@400;500&display=swap"
)

LOCAL_FILES = [
    ("ref-vu-tran.jpg", "/mnt/data/Projects/kv-cv/public/testimonials/vu-tran.webp", 450, 90),
    ("ref-dung-bui.jpg", "/mnt/data/Projects/kv-cv/public/testimonials/dung-bui.webp", 450, 90),
    ("eco-kvos-apps.jpg", "/mnt/data/Projects/kv-trimui/apps/website/public/images/kv-os/kvos_apps_v25.webp", 1200, 92),
    ("it-kvos-home.jpg", "/mnt/data/Projects/kv-trimui/apps/website/public/images/kv-os/kvos_home_v25.webp", 1200, 92),
    ("it-kvos-settings.jpg", "/mnt/data/Projects/kv-trimui/apps/website/public/images/kv-os/settings_light.png", 1200, 92),
    ("it-kvos-portmaster.jpg", "/mnt/data/Projects/kv-trimui/apps/website/public/images/kv-os/tab_portmaster.png", 1200, 92),
]

REMOTE_IMAGES = [
    # Cover Monochrome Editorial Portrait (WP Media #3505, 1280x1280)
    ("portrait-khoa.jpg", "https://portfolio.khoavo.myds.me/wp-content/uploads/2025/08/IMG_20250519_204742.jpg", 1280, 92),
    # MV Pipeline Studio 2.0 (Post #3691)
    ("mv-hero-cover.jpg", "https://portfolio.khoavo.myds.me/wp-content/uploads/2026/11/00_mv_studio_hero_cover.jpg", 1600, 88),
    ("mv-ha99-lantern.jpg", "https://portfolio.khoavo.myds.me/wp-content/uploads/2026/11/HA99_scene_08_00001_.jpg", 1400, 88),
    ("mv-char-linh.jpg", "https://portfolio.khoavo.myds.me/wp-content/uploads/2026/11/HN02_char_linh_sheet-1.jpg", 1400, 90),
    ("mv-facerf-ha99.jpg", "https://portfolio.khoavo.myds.me/wp-content/uploads/2026/11/HA99_video08_facedetailer_comparison-1.png", 1400, 90, (0, 34, 1860, 540)),
    ("mv-storyboard.jpg", "https://portfolio.khoavo.myds.me/wp-content/uploads/2026/11/15_standalone_storyboard_previz-1.png", 1200, 90, (395, 425, 1515, 1020)),
    ("mv-18scenes.jpg", "https://portfolio.khoavo.myds.me/wp-content/uploads/2026/11/hn02_18_scenes_audit-1.jpg", 1400, 88),
    # FASHION Pipeline (Post #3531)
    ("fashion-copilot-nodes.jpg", "https://portfolio.khoavo.myds.me/wp-content/uploads/2026/04/60b396eb-38dc-4c6f-a7aa-4eb44d7596fe.jpg", 1400, 92, (20, 45, 1695, 760)),
    ("fashion-storyboard.jpg", "https://portfolio.khoavo.myds.me/wp-content/uploads/2026/04/Gemini_Generated_Image_vmk4e2vmk4e2vmk4-1-scaled.png", 1600, 90),
    # Commercial Brand Direction & AI Pre-Viz (Posts #3464, #3445, #3410, #3271)
    ("fineline-red.jpg", "https://portfolio.khoavo.myds.me/wp-content/uploads/2025/08/Delux-Perfume_red.png", 1100, 90),
    ("fineline-gold-wide.jpg", "https://portfolio.khoavo.myds.me/wp-content/uploads/2025/08/17549252309598257740887882782699.png", 1200, 90),
    ("fineline-deck-personas.jpg", "https://portfolio.khoavo.myds.me/wp-content/uploads/2025/08/17549252319971454141934376409580.png", 1200, 90, (15, 25, 1545, 785)),
    ("fineline-deck-skus.jpg", "https://portfolio.khoavo.myds.me/wp-content/uploads/2025/08/17549252347915231476279596503792.png", 1200, 92, (395, 255, 1530, 775)),
    ("ai-studio-editorial.jpg", "https://portfolio.khoavo.myds.me/wp-content/uploads/2025/07/img_0317.jpg", 900, 90),
    ("ai-studio-full.jpg", "https://portfolio.khoavo.myds.me/wp-content/uploads/2025/07/img_0314.png", 900, 90),
    ("ai-studio-profile.jpg", "https://portfolio.khoavo.myds.me/wp-content/uploads/2025/07/img_0315.png", 900, 90),
    ("veo3-skincare-hero.jpg", "https://portfolio.khoavo.myds.me/wp-content/uploads/2025/07/1a805a95-18b2-4440-8441-682df67d52804266246187775806008.jpeg", 1200, 90),
    ("veo3-bubbles.jpg", "https://portfolio.khoavo.myds.me/wp-content/uploads/2025/07/1b9812350a60e3f05810606057433798472-1024x576.jpg", 1100, 88),
    ("auto-bronze.jpg", "https://portfolio.khoavo.myds.me/wp-content/uploads/2025/07/2025-07-04_13-44-08-dreamshaperXL_v21TurboDPMSDE-605359190-min.png", 1000, 90),
    # Creative Standards & Team SOP (Posts #3507, #3494)
    ("hopper-glass-night.jpg", "https://portfolio.khoavo.myds.me/wp-content/uploads/2025/08/a006afe1180b94a3-1-1024x559.png", 1200, 90),
    ("hopper-rain-square.jpg", "https://portfolio.khoavo.myds.me/wp-content/uploads/2025/08/1fde9344d4058497.png", 1024, 90),
    ("flux-lora-sop-ui.jpg", "https://portfolio.khoavo.myds.me/wp-content/uploads/2025/08/537738924_24322563570763889_7352255525543091323_n.jpg", 1200, 92, (1025, 680, 2038, 1212)),
    # Heritage Commercial Track Record (2017-2025)
    ("pg-ecom-1.jpg", "https://portfolio.khoavo.myds.me/wp-content/uploads/2021/04/cpas_haircare_12.12_.webp", 1000, 88),
    ("pg-ecom-2.jpg", "https://vndangkhoa.wordpress.com/wp-content/uploads/2021/06/cpas_haircare_12.12_2.jpg?w=1024", 1000, 88),
    ("pg-ecom-3.jpg", "https://vndangkhoa.wordpress.com/wp-content/uploads/2021/06/cpas_haircare_12.12_3.jpg?w=1024", 1000, 88),
    ("navigator-vol1.jpg", "https://portfolio.khoavo.myds.me/wp-content/uploads/2020/10/navigator-vol1_page_001.webp", 1000, 90),
    ("navigator-vol2.jpg", "https://portfolio.khoavo.myds.me/wp-content/uploads/2021/02/navigator-vol2_page_001.webp", 900, 88),
    ("inn-production-brief.jpg", "https://vndangkhoa.wordpress.com/wp-content/uploads/2020/05/creative-production-brief_nhacc83n-chai-nut-milks-12.04_page_1.jpg", 1100, 92, (85, 35, 1570, 1730)),
    ("inn-nutmilk.jpg", "https://portfolio.khoavo.myds.me/wp-content/uploads/2020/05/94247423_1438688229636690_2263489318800588800_o.jpg", 900, 88),
    ("marriott-rtg.jpg", "https://portfolio.khoavo.myds.me/wp-content/uploads/2018/09/screen-16-9_1080p_1920x1080px_1.webp", 1100, 88),
    ("petrovietnam-id.jpg", "https://portfolio.khoavo.myds.me/wp-content/uploads/2017/04/cip_mockup2.png", 1100, 88),
    ("emg-orclub-led.jpg", "https://vndangkhoa.wordpress.com/wp-content/uploads/2019/04/or.club_led_1920x1080.jpg", 1200, 90),
    # IT Systems & Self-Hosted Infrastructure (WP Post #3593)
    ("it-syno-dash.jpg", "https://portfolio.khoavo.myds.me/wp-content/uploads/2026/08/kv-synology-01-dashboard.png", 1200, 92),
    ("it-kv-tube.jpg", "https://portfolio.khoavo.myds.me/wp-content/uploads/2026/08/kv-tube-01-home.png", 1200, 90),
]


def fetch_fonts(session: requests.Session) -> None:
    print("[fonts] Fetching Google Fonts stylesheet...")
    for old in FONT_DIR.glob("*.woff2"):
        old.unlink()
    resp = session.get(GOOGLE_FONTS_URL, headers=HEADERS, timeout=20)
    resp.raise_for_status()
    css_text = resp.text

    urls = sorted(set(re.findall(r"url\((https://[^)]+\.woff2)\)", css_text)))
    print(f"[fonts] Found {len(urls)} woff2 font slices.")

    url_map: dict[str, str] = {}
    for idx, font_url in enumerate(urls, 1):
        parsed = urllib.parse.urlparse(font_url)
        tail = Path(parsed.path).name
        # Prefix index to guarantee unique names across families
        local_name = f"{idx:02d}-{tail}"
        local_path = FONT_DIR / local_name
        if not local_path.exists() or local_path.stat().st_size == 0:
            r = session.get(font_url, headers=HEADERS, timeout=20)
            r.raise_for_status()
            local_path.write_bytes(r.content)
        url_map[font_url] = f"../assets/fonts/{local_name}"

    for remote_url, local_rel in url_map.items():
        css_text = css_text.replace(remote_url, local_rel)

    FONTS_CSS.write_text(css_text, encoding="utf-8")
    print(f"[fonts] Wrote {FONTS_CSS} ({len(urls)} local woff2 files)")


def save_optimized_jpeg(
    raw_bytes: bytes,
    dest: Path,
    max_dim: int,
    quality: int,
    crop_box: tuple[int, int, int, int] | None = None,
) -> tuple[int, int, int]:
    im = Image.open(io.BytesIO(raw_bytes))
    im = ImageOps.exif_transpose(im)
    if im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info):
        bg = Image.new("RGB", im.size, (255, 255, 255))
        rgba = im.convert("RGBA")
        bg.paste(rgba, mask=rgba.split()[3])
        im = bg
    elif im.mode != "RGB":
        im = im.convert("RGB")

    if crop_box is not None:
        im = im.crop(crop_box)

    if max(im.width, im.height) > max_dim:
        im.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)

    im.save(dest, format="JPEG", quality=quality, optimize=True, progressive=True)
    return im.width, im.height, dest.stat().st_size


def fetch_images(session: requests.Session) -> list[str]:
    failures: list[str] = []

    for filename, src_path, max_dim, quality in LOCAL_FILES:
        dest = IMG_DIR / filename
        raw = Path(src_path).read_bytes()
        w, h, sz = save_optimized_jpeg(raw, dest, max_dim, quality)
        print(f"[local] {filename:26s} {w:4d}x{h:<4d} ({sz/1024:6.1f} KB)")

    for entry in REMOTE_IMAGES:
        filename, url, max_dim, quality = entry[:4]
        crop_box = entry[4] if len(entry) > 4 else None
        dest = IMG_DIR / filename
        ok = False
        last_err = ""
        for attempt in range(3):
            try:
                req_headers = HEADERS if attempt == 0 else {"User-Agent": "curl/8.0"}
                r = session.get(url, headers=req_headers, timeout=20)
                if r.status_code == 200 and len(r.content) > 512:
                    w, h, sz = save_optimized_jpeg(r.content, dest, max_dim, quality, crop_box=crop_box)
                    print(f"[fetch] {filename:26s} {w:4d}x{h:<4d} ({sz/1024:6.1f} KB)")
                    ok = True
                    break
                last_err = f"HTTP {r.status_code}"
            except Exception as exc:
                last_err = str(exc)
        if not ok:
            failures.append(f"{filename}: {last_err} ({url})")
            print(f"[ERROR] {filename}: {last_err}", file=sys.stderr)

    return failures


def fetch_grimma_exploded(session: requests.Session) -> None:
    """Extract clean t=4.0s exploded 3D cutaway from GRIMMA TVC clip (no AI text callouts)."""
    url = "https://portfolio.khoavo.myds.me/wp-content/uploads/2025/07/0fc6b5b9d5dd678d.mp4"
    dest = IMG_DIR / "grimma-exploded.jpg"
    r = session.get(url, headers=HEADERS, timeout=30)
    r.raise_for_status()
    with tempfile.TemporaryDirectory() as tmpdir:
        tmp = Path(tmpdir)
        mp4 = tmp / "grimma.mp4"
        frame = tmp / "frame.png"
        mp4.write_bytes(r.content)
        subprocess.run(
            ["ffmpeg", "-y", "-ss", "4.0", "-i", str(mp4), "-frames:v", "1", str(frame)],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        im = Image.open(frame).convert("RGB")
        cropped = im.crop((385, 65, 885, 645))
        cropped.save(dest, format="JPEG", quality=92, optimize=True, progressive=True)
        print(f"[video] {'grimma-exploded.jpg':26s} {cropped.width:4d}x{cropped.height:<4d} ({dest.stat().st_size/1024:6.1f} KB)")


def fetch_kv_tv_screenshot() -> None:
    """Capture live screenshot of KV-TV Store (https://tv.vndns.net) in headless Chrome."""
    url = "https://tv.vndns.net"
    dest = IMG_DIR / "eco-kv-tv.jpg"
    with tempfile.TemporaryDirectory() as tmpdir:
        png_path = Path(tmpdir) / "tv.png"
        subprocess.run(
            [
                "google-chrome",
                "--headless=new",
                "--disable-gpu",
                "--no-sandbox",
                "--hide-scrollbars",
                "--window-size=1280,780",
                "--virtual-time-budget=6000",
                f"--screenshot={png_path}",
                url,
            ],
            timeout=30,
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        if not png_path.exists() or png_path.stat().st_size <= 20_000:
            size = png_path.stat().st_size if png_path.exists() else 0
            raise RuntimeError(f"KV-TV screenshot capture failed or too small ({size} bytes) from {url}")
        raw_bytes = png_path.read_bytes()
        w, h, sz = save_optimized_jpeg(raw_bytes, dest, max_dim=1200, quality=92)
        print(f"[web]   {'eco-kv-tv.jpg':26s} {w:4d}x{h:<4d} ({sz/1024:6.1f} KB)")


def cleanup_stale_images() -> None:
    active = (
        {f for f, *_ in LOCAL_FILES}
        | {f for f, *_ in REMOTE_IMAGES}
        | {"grimma-exploded.jpg", "eco-kv-tv.jpg"}
    )
    for p in IMG_DIR.glob("*.jpg"):
        if p.name not in active:
            p.unlink()
            print(f"[clean] Removed unused image: {p.name}")


def main() -> int:
    session = requests.Session()
    fetch_fonts(session)
    failures = fetch_images(session)
    if failures:
        print(f"\nFailed {len(failures)} downloads:", file=sys.stderr)
        for f in failures:
            print(" -", f, file=sys.stderr)
        return 1
    fetch_grimma_exploded(session)
    fetch_kv_tv_screenshot()
    cleanup_stale_images()
    total_kb = sum(p.stat().st_size for p in IMG_DIR.glob("*.jpg")) / 1024
    print(f"\nAll assets ready. Total optimized images: {total_kb/1024:.2f} MB across {len(list(IMG_DIR.glob('*.jpg')))} files.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
