import json
import os
import re
import subprocess
from pathlib import Path
from PIL import Image

ROOT = Path(r"D:\Antigravity_file\atelier-vault")
PUBLIC_MEDIA = ROOT / "public" / "collections"
OUT_TS = ROOT / "src" / "data" / "seedCatalog.ts"
PUBLIC_MEDIA.mkdir(parents=True, exist_ok=True)
OUT_TS.parent.mkdir(parents=True, exist_ok=True)

DECKS = [
    {
        "id": "zodiac-v3",
        "code": "DECK 01",
        "titleZh": "十二生肖 · 灵兽典藏",
        "titleEn": "CHINESE ZODIAC V3",
        "subtitle": "统一 6-LoRA 典藏系列 · 十二灵兽气韵",
        "accent": "#D4A359",
        "spineTag": "XII ZODIAC",
        "srcDir": Path(r"D:\Antigravity_file\Krea2_生肖星座_统一6LoRA突出人脸V3\01_十二生肖_统一6LoRA"),
        "filter": lambda fn: fn.lower().endswith((".jpg", ".jpeg", ".png", ".webp")),
        "liveMap": {},
    },
    {
        "id": "constellation-v3",
        "code": "DECK 02",
        "titleZh": "十二星座 · 星穹塔罗",
        "titleEn": "CELESTIAL TAROT V3",
        "subtitle": "黄道十二星宫 · 统一 6-LoRA 塔罗人像",
        "accent": "#7BA8E8",
        "spineTag": "XII ASTRAL",
        "srcDir": Path(r"D:\Antigravity_file\Krea2_生肖星座_统一6LoRA突出人脸V3\02_十二星座_统一6LoRA"),
        "filter": lambda fn: fn.lower().endswith((".jpg", ".jpeg", ".png", ".webp")),
        "liveMap": {},
    },
    {
        "id": "seasons-live",
        "code": "DECK 03",
        "titleZh": "春夏秋冬 · 魔法微动",
        "titleEn": "FOUR SEASONS LIVE",
        "subtitle": "3:4 正脸特写 × 2K 微动 Live Photo",
        "accent": "#6EC9A8",
        "spineTag": "LIVE PHOTO",
        "srcDir": Path(r"D:\Antigravity_file\Krea2_春夏秋冬_正脸高特征_3比4"),
        "filter": lambda fn: fn.lower().endswith((".jpg", ".jpeg", ".png", ".webp")),
        "liveMap": {
            "01_春_绿野晶蝶_正脸特写.jpg": Path(r"D:\Antigravity_file\Krea2_春夏秋冬_微动MP4_2K高清\01_春_绿野晶蝶_2K高清.mp4"),
            "02_夏_淡蓝汽水_正脸特写.jpg": Path(r"D:\Antigravity_file\Krea2_春夏秋冬_微动MP4_2K高清\02_夏_淡蓝汽水_2K高清.mp4"),
            "03_秋_秋叶萌橘_正脸特写.jpg": Path(r"D:\Antigravity_file\Krea2_春夏秋冬_微动MP4_2K高清\03_秋_秋叶萌橘_2K高清.mp4"),
            "04_冬_初雪冰玫_高冷A.jpg": Path(r"D:\Antigravity_file\Krea2_春夏秋冬_微动MP4_2K高清\04_冬_初雪冰玫_高冷A_2K高清.mp4"),
        },
    },
    {
        "id": "prism-portraits",
        "code": "DECK 04",
        "titleZh": "碎钻星蝶 · 光影大片",
        "titleEn": "PRISM PORTRAITS",
        "subtitle": "棱镜碎钻、鎏金琴房与哥特光束",
        "accent": "#B48CE8",
        "spineTag": "EDITORIAL",
        "srcDir": Path(r"D:\Antigravity_file\Krea2_抖音8张成图"),
        "filter": lambda fn: fn.lower().endswith((".jpg", ".jpeg", ".png", ".webp")) and fn[:2] in {"01", "02", "03", "04", "05", "06", "07", "08"},
        "liveMap": {},
    },
    {
        "id": "lora-alchemy",
        "code": "DECK 05",
        "titleZh": "多风格 LoRA · 实验集",
        "titleEn": "LORA ALCHEMY LAB",
        "subtitle": "白垩厚涂、电影逆光、和纸水彩与复古旧漫",
        "accent": "#E08963",
        "spineTag": "MULTI-LORA",
        "srcDir": Path(r"D:\Antigravity_file\Krea2_创意36张图库\03_多风格LoRA创意实验"),
        "filter": lambda fn: fn.lower().endswith((".jpg", ".jpeg", ".png", ".webp")),
        "liveMap": {},
    },
    {
        "id": "oil-wallpapers",
        "code": "DECK 06",
        "titleZh": "4K 巨幅油画 · 壁纸册",
        "titleEn": "4K IMPASTO CANVASES",
        "subtitle": "横幅 4K 电影厚涂油画风景典藏",
        "accent": "#76B8D6",
        "spineTag": "4K CANVAS",
        "srcDir": Path(r"D:\Antigravity_file\Krea2_4K电脑油画壁纸"),
        "filter": lambda fn: fn.lower().endswith((".jpg", ".jpeg", ".png", ".webp")),
        "liveMap": {},
    },
    {
        "id": "miku-collection",
        "code": "DECK 07",
        "titleZh": "初音未来 · 葱光超跑",
        "titleEn": "HATSUNE MIKU 01",
        "subtitle": "超跑张力构图与霓虹碎光棱镜特写",
        "accent": "#39C5BB",
        "spineTag": "MIKU 01",
        "srcDir": Path(r"D:\Antigravity_file\Krea2_初音未来_超跑与棱镜"),
        "filter": lambda fn: fn.lower().endswith((".jpg", ".jpeg", ".png", ".webp")),
        "liveMap": {},
    },
]


def rgb_to_hex(r: int, g: int, b: int) -> str:
    return f"#{r:02X}{g:02X}{b:02X}"


def extract_palette(img: Image.Image) -> tuple[list[str], str]:
    small = img.convert("RGB").resize((96, 96), Image.Resampling.LANCZOS)
    quant = small.quantize(colors=8, method=Image.Quantize.MEDIANCUT)
    pal = quant.getpalette()
    counts = sorted(quant.getcolors() or [], reverse=True)
    colors: list[tuple[int, int, int]] = []
    for _, idx in counts:
        r, g, b = pal[idx * 3 : idx * 3 + 3]
        # Avoid near-duplicate swatches
        if all(abs(r - cr) + abs(g - cg) + abs(b - cb) > 46 for cr, cg, cb in colors):
            colors.append((r, g, b))
        if len(colors) >= 5:
            break
    while len(colors) < 5:
        colors.append((120, 110, 100))

    # Pick most expressive vibrant mid-tone color as ambient glow
    def vibe_score(c: tuple[int, int, int]) -> float:
        r, g, b = c
        mx, mn = max(r, g, b), min(r, g, b)
        sat = (mx - mn) / max(1, mx)
        lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255.0
        lum_weight = 1.0 - abs(lum - 0.54) * 1.45
        return sat * 1.4 + max(0.05, lum_weight)

    best = max(colors, key=vibe_score)
    return [rgb_to_hex(*c) for c in colors], rgb_to_hex(*best)


def parse_title(filename: str) -> tuple[str, str]:
    stem = Path(filename).stem
    stem = re.sub(r"^\d+_", "", stem)
    parts = [p for p in stem.split("_") if p]
    if len(parts) >= 2:
        return parts[0], " · ".join(parts[1:])
    return stem, ""


def transcode_live_mp4(src: Path, dst: Path) -> None:
    if dst.exists() and dst.stat().st_size > 100_000:
        return
    cmd = [
        "ffmpeg", "-y", "-i", str(src),
        "-an",
        "-vf", "scale='min(840,iw)':-2",
        "-c:v", "libx264", "-preset", "medium", "-crf", "24",
        "-pix_fmt", "yuv420p",
        "-movflags", "+faststart",
        str(dst),
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def main() -> None:
    catalog_decks = []

    for deck in DECKS:
        deck_dir = PUBLIC_MEDIA / deck["id"]
        deck_dir.mkdir(parents=True, exist_ok=True)
        src_dir: Path = deck["srcDir"]
        files = sorted([fn for fn in os.listdir(src_dir) if deck["filter"](fn)])

        items = []
        for idx, fn in enumerate(files, start=1):
            src_file = src_dir / fn
            base_slug = f"{idx:02d}"
            full_name = f"{base_slug}_full.webp"
            thumb_name = f"{base_slug}_thumb.webp"
            full_dst = deck_dir / full_name
            thumb_dst = deck_dir / thumb_name

            with Image.open(src_file) as im:
                orig_w, orig_h = im.size
                palette, ambient = extract_palette(im)

                # High-res display WebP (up to 1600px long edge, 2200px for 4K wallpapers)
                max_edge = 2200 if deck["id"] == "oil-wallpapers" else 1560
                im_rgb = im.convert("RGB")
                im_full = im_rgb.copy()
                im_full.thumbnail((max_edge, max_edge), Image.Resampling.LANCZOS)
                im_full.save(full_dst, "WEBP", quality=88, method=5)

                im_thumb = im_rgb.copy()
                im_thumb.thumbnail((560, 560), Image.Resampling.LANCZOS)
                im_thumb.save(thumb_dst, "WEBP", quality=82, method=5)

            live_url = None
            if fn in deck["liveMap"] and deck["liveMap"][fn].exists():
                vid_name = f"{base_slug}_live.mp4"
                transcode_live_mp4(deck["liveMap"][fn], deck_dir / vid_name)
                live_url = f"./collections/{deck['id']}/{vid_name}"

            title, subtitle = parse_title(fn)
            items.append(
                {
                    "id": f"{deck['id']}-{base_slug}",
                    "deckId": deck["id"],
                    "title": title,
                    "subtitle": subtitle or deck["titleZh"],
                    "imageUrl": f"./collections/{deck['id']}/{full_name}",
                    "thumbUrl": f"./collections/{deck['id']}/{thumb_name}",
                    "liveVideoUrl": live_url,
                    "width": orig_w,
                    "height": orig_h,
                    "palette": palette,
                    "ambientHex": ambient,
                    "defaultNote": f"Krea 2 典藏作品 · {deck['titleZh']} · {title}{' · ' + subtitle if subtitle else ''}",
                    "isBuiltIn": True,
                }
            )

        catalog_decks.append(
            {
                "id": deck["id"],
                "code": deck["code"],
                "titleZh": deck["titleZh"],
                "titleEn": deck["titleEn"],
                "subtitle": deck["subtitle"],
                "accent": deck["accent"],
                "spineTag": deck["spineTag"],
                "isBuiltIn": True,
                "items": items,
            }
        )
        print(f"[ok] {deck['id']}: {len(items)} cards ({sum(1 for x in items if x['liveVideoUrl'])} live)")

    ts_content = (
        "import type { SeedDeck } from '../types/vault'\n\n"
        f"export const SEED_DECKS: SeedDeck[] = {json.dumps(catalog_decks, ensure_ascii=False, indent=2)}\n"
    )
    OUT_TS.write_text(ts_content, encoding="utf-8")
    print(f"[done] Wrote {OUT_TS}")


if __name__ == "__main__":
    main()
