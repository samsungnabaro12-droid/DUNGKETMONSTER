#!/usr/bin/env python3
"""
둥켓몬 카드게임 — Android 런처 아이콘 / 스플래시 이미지 생성 스크립트

아이콘/포스터를 바꾸고 싶을 때:
  1) 아래 파일을 교체합니다.
       - icon.png                  (런처 아이콘 원본, 정사각형 권장)
       - assets/dungket-title.png  (타이틀/스플래시 포스터 원본)
  2) 이 스크립트를 실행합니다.  python3 scripts/make_branding.py
  3) android-res/ 폴더가 갱신되고, 커밋 후 APK 워크플로가 빌드 시 이를 res 폴더에 덮어씁니다.

필요 패키지: Python 3 + Pillow (pip install pillow)
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageOps

ROOT = Path(__file__).resolve().parent.parent
ICON_SRC = ROOT / "icon.png"
POSTER_SRC = ROOT / "assets" / "dungket-title.png"
OUT = ROOT / "android-res"

BG_COLOR = (16, 18, 22)      # 앱 배경 #101216 (index.html theme-color)
SPLASH_BG = (255, 255, 255)  # 타이틀 화면과 같은 순백 배경

LAUNCHER_SIZES = {
    "mipmap-mdpi": 48,
    "mipmap-hdpi": 72,
    "mipmap-xhdpi": 96,
    "mipmap-xxhdpi": 144,
    "mipmap-xxxhdpi": 192,
}
# Capacitor 7 안드로이드 템플릿의 스플래시 해상도
SPLASH_SIZES = {
    "drawable/splash.png": (480, 320),
    "drawable-land-mdpi/splash.png": (480, 320),
    "drawable-land-hdpi/splash.png": (800, 480),
    "drawable-land-xhdpi/splash.png": (1280, 720),
    "drawable-land-xxhdpi/splash.png": (1600, 960),
    "drawable-land-xxxhdpi/splash.png": (1920, 1280),
    "drawable-port-mdpi/splash.png": (320, 480),
    "drawable-port-hdpi/splash.png": (480, 800),
    "drawable-port-xhdpi/splash.png": (720, 1280),
    "drawable-port-xxhdpi/splash.png": (960, 1600),
    "drawable-port-xxxhdpi/splash.png": (1280, 1920),
}


def square_crop(img: Image.Image) -> Image.Image:
    """가운데 기준으로 가장 큰 정사각형으로 자릅니다."""
    w, h = img.size
    side = min(w, h)
    left = (w - side) // 2
    top = (h - side) // 2
    return img.crop((left, top, left + side, top + side))


def rounded_mask(size: int, radius_ratio: float, ss: int = 4) -> Image.Image:
    big = size * ss
    mask = Image.new("L", (big, big), 0)
    d = ImageDraw.Draw(mask)
    r = int(big * radius_ratio)
    d.rounded_rectangle([0, 0, big - 1, big - 1], radius=r, fill=255)
    return mask.resize((size, size), Image.LANCZOS)


def circle_mask(size: int, ss: int = 4) -> Image.Image:
    big = size * ss
    mask = Image.new("L", (big, big), 0)
    d = ImageDraw.Draw(mask)
    d.ellipse([0, 0, big - 1, big - 1], fill=255)
    return mask.resize((size, size), Image.LANCZOS)


def make_icons():
    src = Image.open(ICON_SRC).convert("RGB")
    sq = square_crop(src)
    for folder, px in LAUNCHER_SIZES.items():
        d = OUT / folder
        d.mkdir(parents=True, exist_ok=True)
        icon = sq.resize((px, px), Image.LANCZOS).convert("RGBA")

        # 일반 런처 아이콘 (둥근 사각형 마스크)
        sq_icon = Image.new("RGBA", (px, px), (0, 0, 0, 0))
        sq_icon.paste(icon, (0, 0), rounded_mask(px, 0.18))
        sq_icon.save(d / "ic_launcher.png")

        # 원형 런처 아이콘
        rd_icon = Image.new("RGBA", (px, px), (0, 0, 0, 0))
        rd_icon.paste(icon, (0, 0), circle_mask(px))
        rd_icon.save(d / "ic_launcher_round.png")

        # 어댑티브 아이콘 전경(108dp 캔버스, 가운데 66dp 세이프존 안에 아이콘 배치)
        fg_px = round(px * 108 / 48)
        fg = Image.new("RGBA", (fg_px, fg_px), (0, 0, 0, 0))
        inner = round(fg_px * 66 / 108)
        inner_img = sq.resize((inner, inner), Image.LANCZOS).convert("RGBA")
        off = (fg_px - inner) // 2
        mask = Image.new("L", (inner, inner), 0)
        mask.paste(circle_mask(inner), (0, 0))
        fg.paste(inner_img, (off, off), mask)
        fg.save(d / "ic_launcher_foreground.png")


def make_splashes():
    poster = Image.open(POSTER_SRC).convert("RGB")
    for rel, (w, h) in SPLASH_SIZES.items():
        canvas = Image.new("RGB", (w, h), SPLASH_BG)
        # 화면 안에 포스터 전체가 들어오도록 비율 유지하며 축소 (레터박스)
        scale = min(w / poster.width, h / poster.height)
        pw, ph = max(1, round(poster.width * scale)), max(1, round(poster.height * scale))
        resized = poster.resize((pw, ph), Image.LANCZOS)
        canvas.paste(resized, ((w - pw) // 2, (h - ph) // 2))
        path = OUT / rel
        path.parent.mkdir(parents=True, exist_ok=True)
        # 사진을 담은 PNG 는 그대로 저장하면 2MB 를 넘어서, 256색 팔레트로 줄여 저장합니다.
        canvas.quantize(colors=256, method=Image.Quantize.MEDIANCUT,
                        dither=Image.Dither.FLOYDSTEINBERG).save(path, "PNG", optimize=True)


def make_values():
    d = OUT / "values"
    d.mkdir(parents=True, exist_ok=True)
    (d / "ic_launcher_background.xml").write_text(
        '<?xml version="1.0" encoding="utf-8"?>\n'
        '<resources>\n'
        '    <color name="ic_launcher_background">#101216</color>\n'
        '</resources>\n',
        encoding="utf-8",
    )


if __name__ == "__main__":
    if not ICON_SRC.exists() or not POSTER_SRC.exists():
        raise SystemExit("icon.png 또는 assets/dungket-title.png 가 없습니다.")
    make_icons()
    make_splashes()
    make_values()
    print("android-res/ 생성 완료 (아이콘 + 스플래시)")
