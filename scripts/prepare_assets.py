import ast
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

SCRATCH_9B2C = Path(r"C:\Users\yaoch\.gemini\antigravity\brain\9b2c7f3a-7814-4e0b-a95f-385fbd93002c\scratch")

# Clean human-readable short names for Krea 2 LoRAs
def short_lora_label(fname: str, weight: float) -> str:
    stem = fname.replace(".safetensors", "")
    stem = re.sub(r"^Krea2_\d+_", "", stem)
    stem = re.sub(r"^Krea2_", "", stem)
    return f"{stem} ({weight:.2f})"


def load_real_recipes() -> dict[str, dict]:
    """Extract real prompts, LoRAs, and seeds from local Krea2 manifests & generation scripts."""
    recipes_by_key: dict[str, dict] = {}

    # 1) V3 Zodiac & Constellation manifest + prompts
    v3_manifest_path = Path(r"D:\Antigravity_file\Krea2_生肖星座_统一6LoRA突出人脸V3\manifest.json")
    v3_seeds: dict[str, int] = {}
    if v3_manifest_path.exists():
        for entry in json.loads(v3_manifest_path.read_text(encoding="utf-8")):
            if "name" in entry and "seed" in entry:
                v3_seeds[entry["name"]] = entry["seed"]

    v3_script = SCRATCH_9B2C / "run_zodiac_constellation_v3.py"
    if v3_script.exists():
        tree = ast.parse(v3_script.read_text(encoding="utf-8", errors="ignore"))
        unified_loras: list[str] = []
        jobs_v3 = []
        for node in tree.body:
            if isinstance(node, ast.Assign) and len(node.targets) == 1 and isinstance(node.targets[0], ast.Name):
                if node.targets[0].id == "UNIFIED_6_LORAS":
                    raw_loras = ast.literal_eval(node.value)
                    unified_loras = [short_lora_label(n, w) for n, w in raw_loras]
                elif node.targets[0].id == "JOBS_V3":
                    jobs_v3 = ast.literal_eval(node.value)
        for item in jobs_v3:
            if isinstance(item, (list, tuple)) and len(item) >= 3:
                _, stem, prompt = item[0], item[1], item[2]
                recipes_by_key[stem] = {
                    "model": "krea2_turbo_bf16.safetensors",
                    "loras": unified_loras,
                    "sampler": "exponential/ddim · bong_tangent",
                    "steps": 10,
                    "cfg": 1.0,
                    "seed": v3_seeds.get(stem),
                    "prompt": prompt,
                }

    # 2) Creative 36 manifest + prompts (for lora-alchemy)
    c36_manifest = Path(r"D:\Antigravity_file\Krea2_创意36张图库\manifest.json")
    c36_meta: dict[str, dict] = {}
    if c36_manifest.exists():
        for entry in json.loads(c36_manifest.read_text(encoding="utf-8")):
            c36_meta[entry["name"]] = entry

    c36_script = SCRATCH_9B2C / "run_creative_36.py"
    if c36_script.exists():
        tree = ast.parse(c36_script.read_text(encoding="utf-8", errors="ignore"))
        recipe_defs: dict[str, list[str]] = {}
        jobs_36 = []
        for node in tree.body:
            if isinstance(node, ast.Assign) and len(node.targets) == 1 and isinstance(node.targets[0], ast.Name):
                if node.targets[0].id == "RECIPES":
                    raw = ast.literal_eval(node.value)
                    for rk, rv in raw.items():
                        recipe_defs[rk] = [short_lora_label(n, w) for n, w in rv.get("loras", [])]
                elif node.targets[0].id in ("JOBS", "ITEMS", "ALL_JOBS"):
                    try:
                        jobs_36 = ast.literal_eval(node.value)
                    except Exception:
                        pass
        for item in jobs_36:
            if isinstance(item, (list, tuple)) and len(item) >= 4:
                _, stem, rkey, prompt = item[0], item[1], item[2], item[3]
                meta = c36_meta.get(stem, {})
                recipes_by_key[stem] = {
                    "model": "krea2_turbo_bf16.safetensors",
                    "loras": recipe_defs.get(rkey, [meta.get("recipe_label", "Multi-LoRA")]),
                    "sampler": "exponential/ddim · bong_tangent",
                    "steps": 10,
                    "cfg": 1.0,
                    "seed": meta.get("seed"),
                    "prompt": prompt,
                }
        # Fallback if JOBS wasn't literal-evaluable: at least attach manifest recipe_label & seed
        for stem, meta in c36_meta.items():
            if stem not in recipes_by_key:
                recipes_by_key[stem] = {
                    "model": "krea2_turbo_bf16.safetensors",
                    "loras": [meta.get("recipe_label", "Krea 2 Multi-LoRA")],
                    "sampler": "exponential/ddim · bong_tangent",
                    "steps": 10,
                    "cfg": 1.0,
                    "seed": meta.get("seed"),
                }

    # 3) Seasons V2 + Winter Aloof prompts
    season_loras = [
        "极光旧梦逆光光影_auroraV1.3 (0.75)",
        "神作美学增强_masterpiecesV51 (0.45)",
        "Niji动漫风_NIJISIS_V2 (0.45)",
        "白垩光_画师si_wooupp (0.40)",
        "万能细节增强_Detailer (0.30)",
    ]
    for sfn in ("run_krea2_seasons_v2.py", "run_winter_aloof.py"):
        sp = SCRATCH_9B2C / sfn
        if not sp.exists():
            continue
        tree = ast.parse(sp.read_text(encoding="utf-8", errors="ignore"))
        for node in tree.body:
            if isinstance(node, ast.Assign) and len(node.targets) == 1 and isinstance(node.targets[0], ast.Name):
                if node.targets[0].id in ("SEASON_PROMPTS_V2", "PROMPTS", "WINTER_PROMPTS"):
                    try:
                        entries = ast.literal_eval(node.value)
                        for stem, prompt in entries:
                            recipes_by_key[stem] = {
                                "model": "krea2_turbo_bf16.safetensors",
                                "loras": season_loras,
                                "sampler": "exponential/ddim · bong_tangent",
                                "steps": 10,
                                "cfg": 1.0,
                                "prompt": prompt,
                            }
                    except Exception:
                        pass

    # 4) Douyin 8 prism portraits
    batch_script = SCRATCH_9B2C / "run_krea2_batch.py"
    if batch_script.exists():
        tree = ast.parse(batch_script.read_text(encoding="utf-8", errors="ignore"))
        b_loras: list[str] = []
        b_prompts = []
        for node in tree.body:
            if isinstance(node, ast.Assign) and len(node.targets) == 1 and isinstance(node.targets[0], ast.Name):
                if node.targets[0].id == "LORAS":
                    b_loras = [short_lora_label(n, w) for n, w in ast.literal_eval(node.value)]
                elif node.targets[0].id == "PROMPTS":
                    b_prompts = ast.literal_eval(node.value)
        for item in b_prompts:
            if isinstance(item, (list, tuple)) and len(item) >= 2:
                stem, prompt = item[0], item[1]
                recipes_by_key[stem] = {
                    "model": "krea2_turbo_bf16.safetensors",
                    "loras": b_loras,
                    "sampler": "exponential/ddim · bong_tangent",
                    "steps": 10,
                    "cfg": 1.0,
                    "prompt": prompt,
                }

    # 5) 4K Oil Wallpapers
    oil_script = SCRATCH_9B2C / "run_oil_wallpapers.py"
    if oil_script.exists():
        tree = ast.parse(oil_script.read_text(encoding="utf-8", errors="ignore"))
        o_loras: list[str] = []
        o_prompts = []
        for node in tree.body:
            if isinstance(node, ast.Assign) and len(node.targets) == 1 and isinstance(node.targets[0], ast.Name):
                if node.targets[0].id == "OIL_WALLPAPER_LORAS":
                    o_loras = [short_lora_label(n, w) for n, w in ast.literal_eval(node.value)]
                elif node.targets[0].id in ("OIL_PROMPTS", "PROMPTS", "WALLPAPERS"):
                    try:
                        o_prompts = ast.literal_eval(node.value)
                    except Exception:
                        pass
        for item in o_prompts:
            if isinstance(item, (list, tuple)) and len(item) >= 2:
                stem, prompt = item[0], item[1]
                recipes_by_key[stem] = {
                    "model": "krea2_turbo_bf16.safetensors",
                    "loras": o_loras,
                    "sampler": "exponential/ddim · bong_tangent",
                    "steps": 10,
                    "cfg": 1.0,
                    "prompt": prompt,
                }

    return recipes_by_key


DECKS = [
    {
        "id": "zodiac-v3",
        "code": "NO.01",
        "titleZh": "十二生肖",
        "titleEn": "CHINESE ZODIAC",
        "subtitle": "用同一套 6-LoRA 画完十二只，脸统一了，神气各不一样",
        "accent": "#D4A359",
        "spineTag": "已集齐",
        "targetCount": 12,
        "srcDir": Path(r"D:\Antigravity_file\Krea2_生肖星座_统一6LoRA突出人脸V3\01_十二生肖_统一6LoRA"),
        "filter": lambda fn: fn.lower().endswith((".jpg", ".jpeg", ".png", ".webp")),
        "liveMap": {},
        "fallbackLoras": [
            "极光旧梦_auroraV1.3 (0.75)",
            "神作美学_masterpiecesV51 (0.45)",
            "Niji动漫风_NIJISIS_V2 (0.40)",
            "白垩光_si_wooupp (0.40)",
            "万能细节_Detailer (0.30)",
            "光影亮度滑块 (0.20)",
        ],
    },
    {
        "id": "constellation-v3",
        "code": "NO.02",
        "titleZh": "十二星座",
        "titleEn": "TWELVE SIGNS",
        "subtitle": "十二张塔罗构图的人像，把每个星座的脾气画进光里",
        "accent": "#7BA8E8",
        "spineTag": "已集齐",
        "targetCount": 12,
        "srcDir": Path(r"D:\Antigravity_file\Krea2_生肖星座_统一6LoRA突出人脸V3\02_十二星座_统一6LoRA"),
        "filter": lambda fn: fn.lower().endswith((".jpg", ".jpeg", ".png", ".webp")),
        "liveMap": {},
        "fallbackLoras": [
            "极光旧梦_auroraV1.3 (0.75)",
            "神作美学_masterpiecesV51 (0.45)",
            "Niji动漫风_NIJISIS_V2 (0.40)",
            "白垩光_si_wooupp (0.40)",
            "万能细节_Detailer (0.30)",
            "光影亮度滑块 (0.20)",
        ],
    },
    {
        "id": "seasons-live",
        "code": "NO.03",
        "titleZh": "四季微动",
        "titleEn": "FOUR SEASONS",
        "subtitle": "春夏秋冬正脸特写配上 2K 微动，风、光和雪都在动",
        "accent": "#6EC9A8",
        "spineTag": "含微动",
        "targetCount": 6,
        "srcDir": Path(r"D:\Antigravity_file\Krea2_春夏秋冬_正脸高特征_3比4"),
        "filter": lambda fn: fn.lower().endswith((".jpg", ".jpeg", ".png", ".webp")),
        "liveMap": {
            "01_春_绿野晶蝶_正脸特写.jpg": Path(r"D:\Antigravity_file\Krea2_春夏秋冬_微动MP4_2K高清\01_春_绿野晶蝶_2K高清.mp4"),
            "02_夏_淡蓝汽水_正脸特写.jpg": Path(r"D:\Antigravity_file\Krea2_春夏秋冬_微动MP4_2K高清\02_夏_淡蓝汽水_2K高清.mp4"),
            "03_秋_秋叶萌橘_正脸特写.jpg": Path(r"D:\Antigravity_file\Krea2_春夏秋冬_微动MP4_2K高清\03_秋_秋叶萌橘_2K高清.mp4"),
            "04_冬_初雪冰玫_高冷A.jpg": Path(r"D:\Antigravity_file\Krea2_春夏秋冬_微动MP4_2K高清\04_冬_初雪冰玫_高冷A_2K高清.mp4"),
        },
        "fallbackLoras": [
            "极光旧梦_auroraV1.3 (0.75)",
            "Niji动漫风_NIJISIS_V2 (0.45)",
            "神作美学_masterpiecesV51 (0.45)",
            "白垩光_si_wooupp (0.40)",
        ],
    },
    {
        "id": "prism-portraits",
        "code": "NO.04",
        "titleZh": "光影人像八张",
        "titleEn": "LIGHT STUDIES",
        "subtitle": "最早试水发抖音的八张成图，偏爱碎钻、琴房和逆光",
        "accent": "#B48CE8",
        "spineTag": "已集齐",
        "targetCount": 8,
        "srcDir": Path(r"D:\Antigravity_file\Krea2_抖音8张成图"),
        "filter": lambda fn: fn.lower().endswith((".jpg", ".jpeg", ".png", ".webp")) and fn[:2] in {"01", "02", "03", "04", "05", "06", "07", "08"},
        "liveMap": {},
        "fallbackLoras": [
            "极光旧梦_auroraV1.3 (0.75)",
            "神作美学_masterpiecesV51 (0.45)",
            "白垩光_si_wooupp (0.40)",
            "万能细节_Detailer (0.30)",
        ],
    },
    {
        "id": "lora-alchemy",
        "code": "NO.05",
        "titleZh": "LoRA 风格实验",
        "titleEn": "STYLE TESTS",
        "subtitle": "白垩厚涂、电影逆光、胶片雨夜、和纸水彩，十二种不同画风",
        "accent": "#E08963",
        "spineTag": "已集齐",
        "targetCount": 12,
        "srcDir": Path(r"D:\Antigravity_file\Krea2_创意36张图库\03_多风格LoRA创意实验"),
        "filter": lambda fn: fn.lower().endswith((".jpg", ".jpeg", ".png", ".webp")),
        "liveMap": {},
        "fallbackLoras": ["Krea 2 Multi-LoRA 实验配方"],
    },
    {
        "id": "oil-wallpapers",
        "code": "NO.06",
        "titleZh": "4K 油画壁纸",
        "titleEn": "DESKTOP OIL",
        "subtitle": "专门裁给电脑桌面的横幅厚涂风景，放大看笔触很过瘾",
        "accent": "#76B8D6",
        "spineTag": "持续收集",
        "targetCount": 6,
        "srcDir": Path(r"D:\Antigravity_file\Krea2_4K电脑油画壁纸"),
        "filter": lambda fn: fn.lower().endswith((".jpg", ".jpeg", ".png", ".webp")),
        "liveMap": {},
        "fallbackLoras": [
            "白垩光_厚涂WLOP (0.55)",
            "白垩光_KREA_MI (0.50)",
            "极光旧梦_auroraV1.3 (0.55)",
            "神作美学_masterpiecesV51 (0.45)",
            "万能细节_Detailer (0.35)",
        ],
    },
    {
        "id": "miku-collection",
        "code": "NO.07",
        "titleZh": "初音与超跑",
        "titleEn": "HATSUNE MIKU",
        "subtitle": "调了一晚上跑车透视和棱镜反光，留下来最顺眼的几张初音",
        "accent": "#39C5BB",
        "spineTag": "持续收集",
        "targetCount": 10,
        "srcDir": Path(r"D:\Antigravity_file\Krea2_初音未来_超跑与棱镜"),
        "filter": lambda fn: fn.lower().endswith((".jpg", ".jpeg", ".png", ".webp")),
        "liveMap": {},
        "fallbackLoras": [
            "白垩光_初音御用Rella (0.45)",
            "白垩光_画师z3zz4 (0.55)",
            "极光旧梦_auroraV1.3 (0.55)",
            "霓虹晶体动漫_NeonCrystalArt (0.40)",
            "万能细节_Detailer (0.35)",
        ],
    },
]

# Natural, varied-length human titles & notes for special items
CUSTOM_ITEM_TITLES: dict[str, tuple[str, str]] = {
    "01_极光雪原孤灯铁道_4K油画壁纸": ("极光雪原上的孤灯铁道", "冬夜 16:9 厚涂风景壁纸"),
    "02_云海花丘风车晴空_4K油画壁纸": ("云海花丘与白风车", "晴空 16:9 厚涂风景壁纸"),
    "01_暗夜超跑_霓虹雨夜": ("暗夜黑金超跑", "雨夜霓虹侧身透视"),
    "02_薄荷超跑_浅绿晴空": ("薄荷绿晴空超跑", "浅色系清透光影"),
    "03_虹光超跑_白垩流光": ("白垩虹光超跑", "珠光车身与彩虹晕光"),
    "04_海岸超跑_碧波白绿": ("海风白绿超跑", "海岸公路逆光构图"),
    "05_晶体棱镜_霓虹特写": ("手握棱镜的初音", "近景碎光星瞳特写"),
    "06_碎光棱镜_星芒典藏": ("碎光棱镜参考稿", "星芒霓虹高光调色参考"),
}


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
        if all(abs(r - cr) + abs(g - cg) + abs(b - cb) > 46 for cr, cg, cb in colors):
            colors.append((r, g, b))
        if len(colors) >= 5:
            break
    while len(colors) < 5:
        colors.append((120, 110, 100))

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
    if stem in CUSTOM_ITEM_TITLES:
        return CUSTOM_ITEM_TITLES[stem]
    cleaned = re.sub(r"^\d+_", "", stem)
    parts = [p for p in cleaned.split("_") if p]
    if len(parts) >= 2:
        # Join naturally with varied length
        if len(parts[0]) <= 2 and len(parts) == 2:
            return f"{parts[0]} · {parts[1]}", ""
        return parts[0], " · ".join(parts[1:])
    return cleaned, ""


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
    real_recipes = load_real_recipes()
    print(f"[info] Loaded {len(real_recipes)} authentic ComfyUI recipes from local Krea2 scripts")
    catalog_decks = []

    for deck in DECKS:
        deck_dir = PUBLIC_MEDIA / deck["id"]
        deck_dir.mkdir(parents=True, exist_ok=True)
        src_dir: Path = deck["srcDir"]
        files = sorted([fn for fn in os.listdir(src_dir) if deck["filter"](fn)])

        items = []
        for idx, fn in enumerate(files, start=1):
            src_file = src_dir / fn
            stem = Path(fn).stem
            base_slug = f"{idx:02d}"
            full_name = f"{base_slug}_full.webp"
            thumb_name = f"{base_slug}_thumb.webp"
            full_dst = deck_dir / full_name
            thumb_dst = deck_dir / thumb_name

            with Image.open(src_file) as im:
                orig_w, orig_h = im.size
                palette, ambient = extract_palette(im)

                # Skip re-encoding if already processed cleanly
                if not full_dst.exists() or full_dst.stat().st_size < 10_000:
                    max_edge = 2200 if deck["id"] == "oil-wallpapers" else 1560
                    im_full = im.convert("RGB").copy()
                    im_full.thumbnail((max_edge, max_edge), Image.Resampling.LANCZOS)
                    im_full.save(full_dst, "WEBP", quality=88, method=5)

                if not thumb_dst.exists() or thumb_dst.stat().st_size < 3_000:
                    im_thumb = im.convert("RGB").copy()
                    im_thumb.thumbnail((560, 560), Image.Resampling.LANCZOS)
                    im_thumb.save(thumb_dst, "WEBP", quality=82, method=5)

            live_url = None
            if fn in deck["liveMap"] and deck["liveMap"][fn].exists():
                vid_name = f"{base_slug}_live.mp4"
                transcode_live_mp4(deck["liveMap"][fn], deck_dir / vid_name)
                live_url = f"./collections/{deck['id']}/{vid_name}"

            title, subtitle = parse_title(fn)
            rec = real_recipes.get(stem)
            if not rec:
                rec = {
                    "model": "krea2_turbo_bf16.safetensors",
                    "loras": deck["fallbackLoras"],
                    "sampler": "exponential/ddim · bong_tangent",
                    "steps": 10,
                    "cfg": 1.0,
                }
            # Clean None values from recipe
            clean_rec = {k: v for k, v in rec.items() if v is not None}

            default_note = (
                clean_rec.get("prompt")
                if clean_rec.get("prompt")
                else f"收录于「{deck['titleZh']}」· {title}{'，' + subtitle if subtitle else ''}。"
            )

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
                    "defaultNote": default_note,
                    "recipe": clean_rec,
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
                "targetCount": deck["targetCount"],
                "isBuiltIn": True,
                "items": items,
            }
        )
        print(f"[ok] {deck['id']}: {len(items)}/{deck['targetCount']} cards ({sum(1 for x in items if x['recipe'].get('prompt'))} prompts)")

    ts_content = (
        "import type { SeedDeck } from '../types/vault'\n\n"
        f"export const SEED_DECKS: SeedDeck[] = {json.dumps(catalog_decks, ensure_ascii=False, indent=2)}\n"
    )
    OUT_TS.write_text(ts_content, encoding="utf-8")
    print(f"[done] Wrote {OUT_TS}")


if __name__ == "__main__":
    main()
