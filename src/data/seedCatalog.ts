import type { SeedDeck } from '../types/vault'

export const SEED_DECKS: SeedDeck[] = [
  {
    "id": "zodiac-v3",
    "code": "NO.01",
    "titleZh": "十二生肖",
    "titleEn": "CHINESE ZODIAC",
    "subtitle": "用同一套 6-LoRA 画完十二只，脸统一了，神气各不一样",
    "accent": "#D4A359",
    "spineTag": "已集齐",
    "targetCount": 12,
    "isBuiltIn": true,
    "items": [
      {
        "id": "zodiac-v3-01",
        "deckId": "zodiac-v3",
        "title": "子鼠 · 招财灵鼠",
        "subtitle": "十二生肖",
        "imageUrl": "./collections/zodiac-v3/01_full.webp",
        "thumbUrl": "./collections/zodiac-v3/01_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 2730,
        "palette": [
          "#666671",
          "#EFE4E5",
          "#354A5D",
          "#717F92",
          "#1B262B"
        ],
        "ambientHex": "#717F92",
        "defaultNote": "NijiSIS, masterpiece, very aesthetic, a close-up head-and-shoulders portrait focusing prominently on the exquisite front-facing face of a clever young Chinese fantasy anime woman representing the Year of the Rat, her luminous crystalline moon-blue eyes, glossy parted lips, and delicate features filling the main focal center of the frame, wispy silver-white bangs with tiny fluffy white mouse-ear hairpieces and intricate silver-pearl chandelier earrings casting crisp shadows on her neck, an adorable fluffy snow-white little mouse clutching a miniature gleaming gold yuanbao ingot held closely right beside her chin in the soft foreground, dramatic sharp moonlight-and-lantern-gold light splitting cleanly across her cheek with prismatic rainbow starburst flares and glowing floating gold coins against a twilight pavilion behind, ultra-crisp fine painterly anime illustration.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "Niji动漫风_NIJISIS_V2 (0.45)",
            "神作美学增强_masterpiecesV51 (0.40)",
            "光影亮度滑块_LightSlider (0.25)",
            "万能细节增强_Detailer (0.20)",
            "白垩光_画师si_wooupp (0.40)",
            "极光旧梦逆光光影_auroraV1.3 (1.00)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "seed": 5674317255258,
          "prompt": "NijiSIS, masterpiece, very aesthetic, a close-up head-and-shoulders portrait focusing prominently on the exquisite front-facing face of a clever young Chinese fantasy anime woman representing the Year of the Rat, her luminous crystalline moon-blue eyes, glossy parted lips, and delicate features filling the main focal center of the frame, wispy silver-white bangs with tiny fluffy white mouse-ear hairpieces and intricate silver-pearl chandelier earrings casting crisp shadows on her neck, an adorable fluffy snow-white little mouse clutching a miniature gleaming gold yuanbao ingot held closely right beside her chin in the soft foreground, dramatic sharp moonlight-and-lantern-gold light splitting cleanly across her cheek with prismatic rainbow starburst flares and glowing floating gold coins against a twilight pavilion behind, ultra-crisp fine painterly anime illustration."
        },
        "isBuiltIn": true
      },
      {
        "id": "zodiac-v3-02",
        "deckId": "zodiac-v3",
        "title": "丑牛 · 丰年青牛",
        "subtitle": "十二生肖",
        "imageUrl": "./collections/zodiac-v3/02_full.webp",
        "thumbUrl": "./collections/zodiac-v3/02_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 2730,
        "palette": [
          "#0F160E",
          "#303726",
          "#4E6C59",
          "#8A785A",
          "#ECE2CE"
        ],
        "ambientHex": "#8A785A",
        "defaultNote": "NijiSIS, masterpiece, very aesthetic, a close-up head-and-shoulders portrait focusing prominently on the serene aristocratic front-facing face of a young Chinese fantasy anime maiden representing the Year of the Ox, her clear luminous amber-jade eyes, fine eyelashes, and poised features filling the central focal area, flowing glossy ink-black hair with celadon jade hairpins and dangling gold earrings, wearing the ornate collar of an emerald-and-gold silk hanfu, golden harvest wheat stalks catching warm sparks near her chin while the sculpted noble horned head of a majestic dark-jade Chinese water buffalo draped with festive red silk ribbons sits clearly right beside her shoulder in close frame, dramatic sharp golden sunrise light slicing diagonally down the center of her face with rainbow prism glints and misty green mountain light behind, ultra-crisp fine painterly anime illustration.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "Niji动漫风_NIJISIS_V2 (0.45)",
            "神作美学增强_masterpiecesV51 (0.40)",
            "光影亮度滑块_LightSlider (0.25)",
            "万能细节增强_Detailer (0.20)",
            "白垩光_画师si_wooupp (0.40)",
            "极光旧梦逆光光影_auroraV1.3 (1.00)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "seed": 575282906435268,
          "prompt": "NijiSIS, masterpiece, very aesthetic, a close-up head-and-shoulders portrait focusing prominently on the serene aristocratic front-facing face of a young Chinese fantasy anime maiden representing the Year of the Ox, her clear luminous amber-jade eyes, fine eyelashes, and poised features filling the central focal area, flowing glossy ink-black hair with celadon jade hairpins and dangling gold earrings, wearing the ornate collar of an emerald-and-gold silk hanfu, golden harvest wheat stalks catching warm sparks near her chin while the sculpted noble horned head of a majestic dark-jade Chinese water buffalo draped with festive red silk ribbons sits clearly right beside her shoulder in close frame, dramatic sharp golden sunrise light slicing diagonally down the center of her face with rainbow prism glints and misty green mountain light behind, ultra-crisp fine painterly anime illustration."
        },
        "isBuiltIn": true
      },
      {
        "id": "zodiac-v3-03",
        "deckId": "zodiac-v3",
        "title": "寅虎 · 山君白虎",
        "subtitle": "十二生肖",
        "imageUrl": "./collections/zodiac-v3/03_full.webp",
        "thumbUrl": "./collections/zodiac-v3/03_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 2730,
        "palette": [
          "#655247",
          "#422E24",
          "#F7E7D7",
          "#150D09",
          "#A16846"
        ],
        "ambientHex": "#A16846",
        "defaultNote": "NijiSIS, masterpiece, very aesthetic, a close-up head-and-shoulders portrait focusing prominently on the striking fierce front-facing face of a charismatic young Chinese fantasy anime woman representing the Year of the Tiger, her piercing glowing golden-amber eyes, crisp aristocratic eyeliner, and confident gaze filling the central focal area, voluminous windswept white-and-black streaked hair adorned with gilded tiger-claw pins and sharp filigree earrings, white fur trim along her crimson-gold collar, the powerful detailed head of a fierce striped white-and-gold tiger with glowing amber eyes and whiskers framed closely right beside her cheek, dramatic fiery sunset sunlight slicing sharply across the center of her face in bold warm-cool chiaroscuro with explosive starburst flares and swirling red maple embers, ultra-crisp fine painterly anime illustration.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "Niji动漫风_NIJISIS_V2 (0.45)",
            "神作美学增强_masterpiecesV51 (0.40)",
            "光影亮度滑块_LightSlider (0.25)",
            "万能细节增强_Detailer (0.20)",
            "白垩光_画师si_wooupp (0.40)",
            "极光旧梦逆光光影_auroraV1.3 (1.00)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "seed": 389898341472035,
          "prompt": "NijiSIS, masterpiece, very aesthetic, a close-up head-and-shoulders portrait focusing prominently on the striking fierce front-facing face of a charismatic young Chinese fantasy anime woman representing the Year of the Tiger, her piercing glowing golden-amber eyes, crisp aristocratic eyeliner, and confident gaze filling the central focal area, voluminous windswept white-and-black streaked hair adorned with gilded tiger-claw pins and sharp filigree earrings, white fur trim along her crimson-gold collar, the powerful detailed head of a fierce striped white-and-gold tiger with glowing amber eyes and whiskers framed closely right beside her cheek, dramatic fiery sunset sunlight slicing sharply across the center of her face in bold warm-cool chiaroscuro with explosive starburst flares and swirling red maple embers, ultra-crisp fine painterly anime illustration."
        },
        "isBuiltIn": true
      },
      {
        "id": "zodiac-v3-04",
        "deckId": "zodiac-v3",
        "title": "卯兔 · 月宫玉兔",
        "subtitle": "十二生肖",
        "imageUrl": "./collections/zodiac-v3/04_full.webp",
        "thumbUrl": "./collections/zodiac-v3/04_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 2730,
        "palette": [
          "#F9EBE3",
          "#79777A",
          "#6E5A53",
          "#A79B9A",
          "#E7D7D0"
        ],
        "ambientHex": "#6E5A53",
        "defaultNote": "NijiSIS, masterpiece, very aesthetic, a close-up head-and-shoulders portrait focusing prominently on the ethereal sweet front-facing face of a gentle young Chinese fantasy anime woman representing the Year of the Rabbit, her luminous clear ruby-rose eyes, long feathery backlit eyelashes, and soft smile filling the central focal area, billowing pearl-white hair with long silky white rabbit ears, golden osmanthus pins, and pearl drop earrings, cuddling a super cute fluffy snow-white red-eyed rabbit tucked right up against her chin and cheek in the foreground, a luminous full moon and drifting sparkling golden osmanthus blossoms glowing behind her, sharp silvery moonlight and warm gold rim light slicing cleanly across her face with rainbow prism sparkles, ultra-crisp fine painterly anime illustration.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "Niji动漫风_NIJISIS_V2 (0.45)",
            "神作美学增强_masterpiecesV51 (0.40)",
            "光影亮度滑块_LightSlider (0.25)",
            "万能细节增强_Detailer (0.20)",
            "白垩光_画师si_wooupp (0.40)",
            "极光旧梦逆光光影_auroraV1.3 (1.00)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "seed": 170172716710214,
          "prompt": "NijiSIS, masterpiece, very aesthetic, a close-up head-and-shoulders portrait focusing prominently on the ethereal sweet front-facing face of a gentle young Chinese fantasy anime woman representing the Year of the Rabbit, her luminous clear ruby-rose eyes, long feathery backlit eyelashes, and soft smile filling the central focal area, billowing pearl-white hair with long silky white rabbit ears, golden osmanthus pins, and pearl drop earrings, cuddling a super cute fluffy snow-white red-eyed rabbit tucked right up against her chin and cheek in the foreground, a luminous full moon and drifting sparkling golden osmanthus blossoms glowing behind her, sharp silvery moonlight and warm gold rim light slicing cleanly across her face with rainbow prism sparkles, ultra-crisp fine painterly anime illustration."
        },
        "isBuiltIn": true
      },
      {
        "id": "zodiac-v3-05",
        "deckId": "zodiac-v3",
        "title": "辰龙 · 苍穹青龙",
        "subtitle": "十二生肖",
        "imageUrl": "./collections/zodiac-v3/05_full.webp",
        "thumbUrl": "./collections/zodiac-v3/05_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 2730,
        "palette": [
          "#172C2B",
          "#366C72",
          "#1E4348",
          "#D8CFC0",
          "#0C1918"
        ],
        "ambientHex": "#366C72",
        "defaultNote": "NijiSIS, masterpiece, very aesthetic, a breathtaking majestic close-up portrait of a noble Chinese fantasy anime empress personifying the Zodiac Dragon, cascading glossy midnight-cyan hair crowned with translucent glowing aquamarine crystal dragon horns entwined with fine gold filigree and floating azure energy ribbons, piercing luminous turquoise-gold eyes gazing regally straight at the viewer, wearing an opulent imperial blue-and-gold cloud-embroidered silk collar, a radiant luminous dragon pearl glowing in the soft foreground sending dazzling cyan and rainbow starburst flares across her face, dramatic celestial sunlight slicing through storm clouds behind, ultra-crisp Chinese fantasy anime illustration.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "国风仙侠汉服_DreamWeaveHanfu (0.60)",
            "极光旧梦逆光光影_auroraV1.3 (0.75)",
            "神作美学增强_masterpiecesV51 (0.40)",
            "Niji动漫风_NIJISIS_V2 (0.35)",
            "万能细节增强_Detailer (0.25)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "seed": 667558584958119,
          "prompt": "NijiSIS, masterpiece, very aesthetic, a breathtaking majestic close-up portrait of a noble Chinese fantasy anime empress personifying the Zodiac Dragon, cascading glossy midnight-cyan hair crowned with translucent glowing aquamarine crystal dragon horns entwined with fine gold filigree and floating azure energy ribbons, piercing luminous turquoise-gold eyes gazing regally straight at the viewer, wearing an opulent imperial blue-and-gold cloud-embroidered silk collar, a radiant luminous dragon pearl glowing in the soft foreground sending dazzling cyan and rainbow starburst flares across her face, dramatic celestial sunlight slicing through storm clouds behind, ultra-crisp Chinese fantasy anime illustration."
        },
        "isBuiltIn": true
      },
      {
        "id": "zodiac-v3-06",
        "deckId": "zodiac-v3",
        "title": "巳蛇 · 青玉灵蛇",
        "subtitle": "十二生肖",
        "imageUrl": "./collections/zodiac-v3/06_full.webp",
        "thumbUrl": "./collections/zodiac-v3/06_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 2730,
        "palette": [
          "#4B5548",
          "#090C09",
          "#D1D7D4",
          "#2C4D3C",
          "#12251A"
        ],
        "ambientHex": "#2C4D3C",
        "defaultNote": "NijiSIS, masterpiece, very aesthetic, a close-up head-and-shoulders portrait focusing prominently on the alluring aloof front-facing face of a mysterious young Chinese fantasy anime beauty representing the Year of the Snake, her sharp luminous jade-green eyes, cool unsmiling glossy lips, and pale porcelain skin filling the central focal area, glossy raven-black wispy bangs and jade-crystal drop earrings casting fine shadows on her neck, an elegant shimmering emerald-jade spiritual serpent with iridescent crystalline scales coiled gracefully along her collarbone with its finely sculpted snake head raised closely beside her cheek, razor-sharp moonlit bamboo leaf shadows slicing cleanly across the center of her front face with emerald prism sparks and glowing green fireflies, ultra-crisp fine painterly anime illustration.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "Niji动漫风_NIJISIS_V2 (0.45)",
            "神作美学增强_masterpiecesV51 (0.40)",
            "光影亮度滑块_LightSlider (0.25)",
            "万能细节增强_Detailer (0.20)",
            "白垩光_画师si_wooupp (0.40)",
            "极光旧梦逆光光影_auroraV1.3 (1.00)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "seed": 973637354671348,
          "prompt": "NijiSIS, masterpiece, very aesthetic, a close-up head-and-shoulders portrait focusing prominently on the alluring aloof front-facing face of a mysterious young Chinese fantasy anime beauty representing the Year of the Snake, her sharp luminous jade-green eyes, cool unsmiling glossy lips, and pale porcelain skin filling the central focal area, glossy raven-black wispy bangs and jade-crystal drop earrings casting fine shadows on her neck, an elegant shimmering emerald-jade spiritual serpent with iridescent crystalline scales coiled gracefully along her collarbone with its finely sculpted snake head raised closely beside her cheek, razor-sharp moonlit bamboo leaf shadows slicing cleanly across the center of her front face with emerald prism sparks and glowing green fireflies, ultra-crisp fine painterly anime illustration."
        },
        "isBuiltIn": true
      },
      {
        "id": "zodiac-v3-07",
        "deckId": "zodiac-v3",
        "title": "午马 · 赤霞烈驹",
        "subtitle": "十二生肖",
        "imageUrl": "./collections/zodiac-v3/07_full.webp",
        "thumbUrl": "./collections/zodiac-v3/07_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 2730,
        "palette": [
          "#5A4942",
          "#2E120A",
          "#5C2011",
          "#A52511",
          "#C07E52"
        ],
        "ambientHex": "#A52511",
        "defaultNote": "NijiSIS, masterpiece, very aesthetic, a close-up head-and-shoulders portrait focusing prominently on the radiant spirited front-facing face of a heroic young Chinese fantasy anime maiden representing the Year of the Horse, her bright sunlit amber eyes, windswept bangs, and confident smile filling the central focal area, high chestnut-crimson ponytail with streaming scarlet-gold silk tassels and intricate gold earrings, the proud noble sculpted head of a fiery chestnut-red steed with blazing windswept mane and ornate red-gold bridle resting affectionately right beside her cheek and shoulder, dramatic fiery golden sunset light slicing cleanly across the center of her face in vivid warm-cool chiaroscuro with sparkling dust motes and rainbow lens flares, ultra-crisp fine painterly anime illustration.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "Niji动漫风_NIJISIS_V2 (0.45)",
            "神作美学增强_masterpiecesV51 (0.40)",
            "光影亮度滑块_LightSlider (0.25)",
            "万能细节增强_Detailer (0.20)",
            "白垩光_画师si_wooupp (0.40)",
            "极光旧梦逆光光影_auroraV1.3 (1.00)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "seed": 938081345041984,
          "prompt": "NijiSIS, masterpiece, very aesthetic, a close-up head-and-shoulders portrait focusing prominently on the radiant spirited front-facing face of a heroic young Chinese fantasy anime maiden representing the Year of the Horse, her bright sunlit amber eyes, windswept bangs, and confident smile filling the central focal area, high chestnut-crimson ponytail with streaming scarlet-gold silk tassels and intricate gold earrings, the proud noble sculpted head of a fiery chestnut-red steed with blazing windswept mane and ornate red-gold bridle resting affectionately right beside her cheek and shoulder, dramatic fiery golden sunset light slicing cleanly across the center of her face in vivid warm-cool chiaroscuro with sparkling dust motes and rainbow lens flares, ultra-crisp fine painterly anime illustration."
        },
        "isBuiltIn": true
      },
      {
        "id": "zodiac-v3-08",
        "deckId": "zodiac-v3",
        "title": "未羊 · 祥云瑞羊",
        "subtitle": "十二生肖",
        "imageUrl": "./collections/zodiac-v3/08_full.webp",
        "thumbUrl": "./collections/zodiac-v3/08_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 2730,
        "palette": [
          "#CB9881",
          "#F2CDB7",
          "#A09794",
          "#F9E2D1",
          "#E9B49B"
        ],
        "ambientHex": "#CB9881",
        "defaultNote": "NijiSIS, masterpiece, very aesthetic, a close-up head-and-shoulders portrait focusing prominently on the serene tender front-facing face of a gentle young Chinese fantasy anime woman representing the Year of the Goat, her luminous rose-gold eyes, feathery backlit lashes, and gentle expression filling the central focal area, airy curly cream-white hair adorned with dainty pearl-ivory curled horn ornaments, pink blossoms, and pearl chandelier earrings, nuzzling an adorable fluffy snow-white curly-fleeced little lamb with cute small golden horns and a tiny red-ribbon bell nestled right beside her cheek in the foreground, sharp pastel peach-gold morning sunlight slicing across her face with shimmering prism sparkles and sunlit clouds behind, ultra-crisp fine painterly anime illustration.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "Niji动漫风_NIJISIS_V2 (0.45)",
            "神作美学增强_masterpiecesV51 (0.40)",
            "光影亮度滑块_LightSlider (0.25)",
            "万能细节增强_Detailer (0.20)",
            "白垩光_画师si_wooupp (0.40)",
            "极光旧梦逆光光影_auroraV1.3 (1.00)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "seed": 185484333082712,
          "prompt": "NijiSIS, masterpiece, very aesthetic, a close-up head-and-shoulders portrait focusing prominently on the serene tender front-facing face of a gentle young Chinese fantasy anime woman representing the Year of the Goat, her luminous rose-gold eyes, feathery backlit lashes, and gentle expression filling the central focal area, airy curly cream-white hair adorned with dainty pearl-ivory curled horn ornaments, pink blossoms, and pearl chandelier earrings, nuzzling an adorable fluffy snow-white curly-fleeced little lamb with cute small golden horns and a tiny red-ribbon bell nestled right beside her cheek in the foreground, sharp pastel peach-gold morning sunlight slicing across her face with shimmering prism sparkles and sunlit clouds behind, ultra-crisp fine painterly anime illustration."
        },
        "isBuiltIn": true
      },
      {
        "id": "zodiac-v3-09",
        "deckId": "zodiac-v3",
        "title": "申猴 · 灵猴献桃",
        "subtitle": "十二生肖",
        "imageUrl": "./collections/zodiac-v3/09_full.webp",
        "thumbUrl": "./collections/zodiac-v3/09_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 2730,
        "palette": [
          "#DD945C",
          "#4D2D16",
          "#F8E2CC",
          "#9B4721",
          "#A26946"
        ],
        "ambientHex": "#9B4721",
        "defaultNote": "NijiSIS, masterpiece, very aesthetic, a close-up head-and-shoulders portrait focusing prominently on the lively enchanting front-facing face of a bright young Chinese fantasy anime woman representing the Year of the Monkey, her sparkling mischievous honey-amber eyes and playful radiant smile filling the central focal area, tousled golden-auburn hair woven with red coral beads and gilded cloud hairpins, an adorable fluffy little golden monkey wearing a tiny red silk scarf perched right on her shoulder leaning curiously beside her cheek toward a glowing translucent rosy-gold immortal peach held near her chin in the soft foreground, dramatic dappled peach-blossom sunlight cutting cleanly across her face with golden starbursts and rainbow prism glints, ultra-crisp fine painterly anime illustration.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "Niji动漫风_NIJISIS_V2 (0.45)",
            "神作美学增强_masterpiecesV51 (0.40)",
            "光影亮度滑块_LightSlider (0.25)",
            "万能细节增强_Detailer (0.20)",
            "白垩光_画师si_wooupp (0.40)",
            "极光旧梦逆光光影_auroraV1.3 (1.00)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "seed": 605295801816857,
          "prompt": "NijiSIS, masterpiece, very aesthetic, a close-up head-and-shoulders portrait focusing prominently on the lively enchanting front-facing face of a bright young Chinese fantasy anime woman representing the Year of the Monkey, her sparkling mischievous honey-amber eyes and playful radiant smile filling the central focal area, tousled golden-auburn hair woven with red coral beads and gilded cloud hairpins, an adorable fluffy little golden monkey wearing a tiny red silk scarf perched right on her shoulder leaning curiously beside her cheek toward a glowing translucent rosy-gold immortal peach held near her chin in the soft foreground, dramatic dappled peach-blossom sunlight cutting cleanly across her face with golden starbursts and rainbow prism glints, ultra-crisp fine painterly anime illustration."
        },
        "isBuiltIn": true
      },
      {
        "id": "zodiac-v3-10",
        "deckId": "zodiac-v3",
        "title": "酉鸡 · 金鸡报晓",
        "subtitle": "十二生肖",
        "imageUrl": "./collections/zodiac-v3/10_full.webp",
        "thumbUrl": "./collections/zodiac-v3/10_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 2730,
        "palette": [
          "#5B2316",
          "#BA5635",
          "#744B35",
          "#2D110C",
          "#FBE3BC"
        ],
        "ambientHex": "#BA5635",
        "defaultNote": "NijiSIS, masterpiece, very aesthetic, a close-up head-and-shoulders portrait focusing prominently on the dazzling regal front-facing face of a radiant young Chinese fantasy anime beauty representing the Year of the Rooster, her bright fiery amber eyes, refined red-gold makeup, and proud poised features filling the central focal area, flowing sunlit burgundy-gold hair crowned with ornate crimson-gold feather filigree hairpins and ruby crystal chandelier earrings, a splendid proud crimson-and-gold rooster with a vivid red comb and shimmering iridescent golden plumage perched closely right beside her cheek and shoulder, explosive golden dawn sunlight slicing sharply across her front face with floating glowing golden feathers and dazzling starburst flares, ultra-crisp fine painterly anime illustration.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "Niji动漫风_NIJISIS_V2 (0.45)",
            "神作美学增强_masterpiecesV51 (0.40)",
            "光影亮度滑块_LightSlider (0.25)",
            "万能细节增强_Detailer (0.20)",
            "白垩光_画师si_wooupp (0.40)",
            "极光旧梦逆光光影_auroraV1.3 (1.00)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "seed": 39774769847720,
          "prompt": "NijiSIS, masterpiece, very aesthetic, a close-up head-and-shoulders portrait focusing prominently on the dazzling regal front-facing face of a radiant young Chinese fantasy anime beauty representing the Year of the Rooster, her bright fiery amber eyes, refined red-gold makeup, and proud poised features filling the central focal area, flowing sunlit burgundy-gold hair crowned with ornate crimson-gold feather filigree hairpins and ruby crystal chandelier earrings, a splendid proud crimson-and-gold rooster with a vivid red comb and shimmering iridescent golden plumage perched closely right beside her cheek and shoulder, explosive golden dawn sunlight slicing sharply across her front face with floating glowing golden feathers and dazzling starburst flares, ultra-crisp fine painterly anime illustration."
        },
        "isBuiltIn": true
      },
      {
        "id": "zodiac-v3-11",
        "deckId": "zodiac-v3",
        "title": "戌狗 · 瑞雪福犬",
        "subtitle": "十二生肖",
        "imageUrl": "./collections/zodiac-v3/11_full.webp",
        "thumbUrl": "./collections/zodiac-v3/11_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 2730,
        "palette": [
          "#3E2E23",
          "#A4A2A7",
          "#DECDC3",
          "#FBF1E8",
          "#A87157"
        ],
        "ambientHex": "#A87157",
        "defaultNote": "NijiSIS, masterpiece, very aesthetic, a close-up head-and-shoulders portrait focusing prominently on the heartwarming cheerful front-facing face of a bright young Chinese fantasy anime woman representing the Year of the Dog, her sparkling warm hazel-gold eyes, rosy winter cheeks, and affectionate smile filling the central focal area, sunlit honey-brown wavy hair with crimson ribbon clasps and tiny golden bell earrings, white fur trim on her red winter hanfu collar, hugging a super fluffy smiling snow-white Samoyed dog wearing a lucky red braided cord and golden bell whose adorable fluffy face presses right up next to her cheek, crisp winter sunlight slicing across her face with falling glittering snowflakes, prism flares, and warm red lanterns behind, ultra-crisp fine painterly anime illustration.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "Niji动漫风_NIJISIS_V2 (0.45)",
            "神作美学增强_masterpiecesV51 (0.40)",
            "光影亮度滑块_LightSlider (0.25)",
            "万能细节增强_Detailer (0.20)",
            "白垩光_画师si_wooupp (0.40)",
            "极光旧梦逆光光影_auroraV1.3 (1.00)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "seed": 438066545515808,
          "prompt": "NijiSIS, masterpiece, very aesthetic, a close-up head-and-shoulders portrait focusing prominently on the heartwarming cheerful front-facing face of a bright young Chinese fantasy anime woman representing the Year of the Dog, her sparkling warm hazel-gold eyes, rosy winter cheeks, and affectionate smile filling the central focal area, sunlit honey-brown wavy hair with crimson ribbon clasps and tiny golden bell earrings, white fur trim on her red winter hanfu collar, hugging a super fluffy smiling snow-white Samoyed dog wearing a lucky red braided cord and golden bell whose adorable fluffy face presses right up next to her cheek, crisp winter sunlight slicing across her face with falling glittering snowflakes, prism flares, and warm red lanterns behind, ultra-crisp fine painterly anime illustration."
        },
        "isBuiltIn": true
      },
      {
        "id": "zodiac-v3-12",
        "deckId": "zodiac-v3",
        "title": "亥猪 · 福气萌猪",
        "subtitle": "十二生肖",
        "imageUrl": "./collections/zodiac-v3/12_full.webp",
        "thumbUrl": "./collections/zodiac-v3/12_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 2730,
        "palette": [
          "#926D61",
          "#F7DCD0",
          "#37291F",
          "#1C1710",
          "#E3AC9C"
        ],
        "ambientHex": "#926D61",
        "defaultNote": "NijiSIS, masterpiece, very aesthetic, a close-up head-and-shoulders portrait focusing prominently on the sweet auspicious front-facing face of a charming young Chinese fantasy anime woman representing the Year of the Pig, her bright joyful warm-brown eyes, rosy cheeks, and endearing smile filling the central focal area, softly curled rose-brown hair adorned with translucent pink crystal begonia flowers and gilded ruyi earrings, cuddling a super cute chubby pink little piglet wearing a tiny red flower wreath tucked right up beside her chin in the foreground, sparkling floating gold coins, drifting pink peach petals, and dramatic warm lantern-gold chiaroscuro lighting slicing cleanly across her face with dazzling rainbow prism sparkles, ultra-crisp fine painterly anime illustration.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "Niji动漫风_NIJISIS_V2 (0.45)",
            "神作美学增强_masterpiecesV51 (0.40)",
            "光影亮度滑块_LightSlider (0.25)",
            "万能细节增强_Detailer (0.20)",
            "白垩光_画师si_wooupp (0.40)",
            "极光旧梦逆光光影_auroraV1.3 (1.00)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "seed": 632246402896211,
          "prompt": "NijiSIS, masterpiece, very aesthetic, a close-up head-and-shoulders portrait focusing prominently on the sweet auspicious front-facing face of a charming young Chinese fantasy anime woman representing the Year of the Pig, her bright joyful warm-brown eyes, rosy cheeks, and endearing smile filling the central focal area, softly curled rose-brown hair adorned with translucent pink crystal begonia flowers and gilded ruyi earrings, cuddling a super cute chubby pink little piglet wearing a tiny red flower wreath tucked right up beside her chin in the foreground, sparkling floating gold coins, drifting pink peach petals, and dramatic warm lantern-gold chiaroscuro lighting slicing cleanly across her face with dazzling rainbow prism sparkles, ultra-crisp fine painterly anime illustration."
        },
        "isBuiltIn": true
      }
    ]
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
    "isBuiltIn": true,
    "items": [
      {
        "id": "constellation-v3-01",
        "deckId": "constellation-v3",
        "title": "白羊座",
        "subtitle": "炽焰冲锋",
        "imageUrl": "./collections/constellation-v3/01_full.webp",
        "thumbUrl": "./collections/constellation-v3/01_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 2730,
        "palette": [
          "#1E1717",
          "#4D1F18",
          "#514246",
          "#AA2917",
          "#FAD8A4"
        ],
        "ambientHex": "#AA2917",
        "defaultNote": "NijiSIS, masterpiece, very aesthetic, a close-up head-and-shoulders portrait focusing prominently on the fierce gorgeous front-facing face of a fearless young anime goddess embodying Aries, her piercing glowing ruby-amber eyes and bold poised expression filling the central focal area, voluminous windswept flame-red and sunlit-gold hair crowned with dramatic glowing golden curved ram horns and gold starburst chandelier earrings casting crisp shadows on her neck, a blazing translucent starlight spirit of a leaping golden ram glowing vividly right beside her shoulder in fiery sparks, against a deep twilight starry night sky where crisp glowing golden constellation star-map lines clearly connect bright stars forming the Aries constellation behind her head, razor-sharp sunset firelight slicing down the center of her front face with explosive diamond starbursts and rainbow prism flares, ultra-crisp fine painterly anime illustration.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "Niji动漫风_NIJISIS_V2 (0.45)",
            "神作美学增强_masterpiecesV51 (0.40)",
            "光影亮度滑块_LightSlider (0.25)",
            "万能细节增强_Detailer (0.20)",
            "白垩光_画师si_wooupp (0.40)",
            "极光旧梦逆光光影_auroraV1.3 (1.00)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "seed": 11670455327334,
          "prompt": "NijiSIS, masterpiece, very aesthetic, a close-up head-and-shoulders portrait focusing prominently on the fierce gorgeous front-facing face of a fearless young anime goddess embodying Aries, her piercing glowing ruby-amber eyes and bold poised expression filling the central focal area, voluminous windswept flame-red and sunlit-gold hair crowned with dramatic glowing golden curved ram horns and gold starburst chandelier earrings casting crisp shadows on her neck, a blazing translucent starlight spirit of a leaping golden ram glowing vividly right beside her shoulder in fiery sparks, against a deep twilight starry night sky where crisp glowing golden constellation star-map lines clearly connect bright stars forming the Aries constellation behind her head, razor-sharp sunset firelight slicing down the center of her front face with explosive diamond starbursts and rainbow prism flares, ultra-crisp fine painterly anime illustration."
        },
        "isBuiltIn": true
      },
      {
        "id": "constellation-v3-02",
        "deckId": "constellation-v3",
        "title": "金牛座",
        "subtitle": "丰饶玫瑰",
        "imageUrl": "./collections/constellation-v3/02_full.webp",
        "thumbUrl": "./collections/constellation-v3/02_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 2730,
        "palette": [
          "#111611",
          "#51543F",
          "#F0D3C6",
          "#925D39",
          "#26281F"
        ],
        "ambientHex": "#925D39",
        "defaultNote": "NijiSIS, masterpiece, very aesthetic, a close-up head-and-shoulders portrait focusing prominently on the serene stunning front-facing face of a graceful anime goddess embodying Taurus, her clear luminous emerald-green eyes, delicate feathery lashes, and poised tranquil expression filling the central focal area, lush chestnut-gold wavy hair crowned with sculpted burnished-gold bull horns entwined with velvet roses and emerald vines, dangling gold-emerald earrings, glowing crystal pink roses and golden wheat stalks rising closely near her chin in the soft foreground while a faint glowing golden starlight bull silhouette shines beside her shoulder, against a deep starry night sky where crisp glowing golden constellation star-map lines clearly form the V-shaped Taurus constellation behind her head, sharp golden sunlight splitting cleanly across her front face with sparkling rainbow prism caustics, ultra-crisp fine painterly anime illustration.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "Niji动漫风_NIJISIS_V2 (0.45)",
            "神作美学增强_masterpiecesV51 (0.40)",
            "光影亮度滑块_LightSlider (0.25)",
            "万能细节增强_Detailer (0.20)",
            "白垩光_画师si_wooupp (0.40)",
            "极光旧梦逆光光影_auroraV1.3 (1.00)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "seed": 964218642633899,
          "prompt": "NijiSIS, masterpiece, very aesthetic, a close-up head-and-shoulders portrait focusing prominently on the serene stunning front-facing face of a graceful anime goddess embodying Taurus, her clear luminous emerald-green eyes, delicate feathery lashes, and poised tranquil expression filling the central focal area, lush chestnut-gold wavy hair crowned with sculpted burnished-gold bull horns entwined with velvet roses and emerald vines, dangling gold-emerald earrings, glowing crystal pink roses and golden wheat stalks rising closely near her chin in the soft foreground while a faint glowing golden starlight bull silhouette shines beside her shoulder, against a deep starry night sky where crisp glowing golden constellation star-map lines clearly form the V-shaped Taurus constellation behind her head, sharp golden sunlight splitting cleanly across her front face with sparkling rainbow prism caustics, ultra-crisp fine painterly anime illustration."
        },
        "isBuiltIn": true
      },
      {
        "id": "constellation-v3-03",
        "deckId": "constellation-v3",
        "title": "双子座",
        "subtitle": "双生星影",
        "imageUrl": "./collections/constellation-v3/03_full.webp",
        "thumbUrl": "./collections/constellation-v3/03_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 2730,
        "palette": [
          "#8D919F",
          "#DBD2C5",
          "#F8E0D0",
          "#89746D",
          "#3E4751"
        ],
        "ambientHex": "#89746D",
        "defaultNote": "NijiSIS, masterpiece, very aesthetic, a tight symmetrical close-up portrait focusing prominently on the gorgeous cheek-to-cheek front-facing faces of TWO identical twin anime goddesses embodying Gemini duality filling the entire central frame: the left twin has sunlit golden-blonde wispy hair, luminous amber-gold eyes, and a bright playful smile; the right twin has moonlit silver-blue wispy hair, piercing sapphire eyes, and a cool enigmatic half-smile; sparkling crystal prisms and fine starlight threads shimmer between them in the close foreground, against a deep starry indigo sky where crisp glowing golden constellation star-map lines clearly form the twin-figure Gemini constellation with twin bright stars shining right above their heads, dramatic sharp warm-gold and icy-blue light dividing their faces with dazzling rainbow starburst flares, ultra-crisp fine painterly anime illustration.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "Niji动漫风_NIJISIS_V2 (0.45)",
            "神作美学增强_masterpiecesV51 (0.40)",
            "光影亮度滑块_LightSlider (0.25)",
            "万能细节增强_Detailer (0.20)",
            "白垩光_画师si_wooupp (0.40)",
            "极光旧梦逆光光影_auroraV1.3 (1.00)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "seed": 344897286869695,
          "prompt": "NijiSIS, masterpiece, very aesthetic, a tight symmetrical close-up portrait focusing prominently on the gorgeous cheek-to-cheek front-facing faces of TWO identical twin anime goddesses embodying Gemini duality filling the entire central frame: the left twin has sunlit golden-blonde wispy hair, luminous amber-gold eyes, and a bright playful smile; the right twin has moonlit silver-blue wispy hair, piercing sapphire eyes, and a cool enigmatic half-smile; sparkling crystal prisms and fine starlight threads shimmer between them in the close foreground, against a deep starry indigo sky where crisp glowing golden constellation star-map lines clearly form the twin-figure Gemini constellation with twin bright stars shining right above their heads, dramatic sharp warm-gold and icy-blue light dividing their faces with dazzling rainbow starburst flares, ultra-crisp fine painterly anime illustration."
        },
        "isBuiltIn": true
      },
      {
        "id": "constellation-v3-04",
        "deckId": "constellation-v3",
        "title": "巨蟹座",
        "subtitle": "银月珠贝",
        "imageUrl": "./collections/constellation-v3/04_full.webp",
        "thumbUrl": "./collections/constellation-v3/04_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 2730,
        "palette": [
          "#43515C",
          "#0F1316",
          "#E9E5E7",
          "#C5CBD4",
          "#A8A7AD"
        ],
        "ambientHex": "#43515C",
        "defaultNote": "masterpiece, very aesthetic, Anime illustration. A dreamy tender close-up portrait of a gentle lunar anime goddess embodying Cancer, flowing luminous pearl-silver wavy hair adorned with iridescent mother-of-pearl shells, glowing moonstone crescent pins, and cascading teardrop pearl earrings, clear watery silver-blue eyes gazing softly toward the viewer with quiet warmth, wearing a sheer opalescent white chiffon collar dusted with tiny star-pearls, cradling a glowing translucent pearl inside a crystal shell in the soft foreground, cool silver moonlight and shimmering ocean water caustics dancing gently across her face and hair strands with soft glowing moonlit mist behind, delicate semi-realistic 2.5D anime painting.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "半写实逆光_LumenV1.1 (0.65)",
            "极光旧梦逆光光影_auroraV1.3 (0.65)",
            "光影柔梦25D_Lumia (0.45)",
            "神作美学增强_masterpiecesV51 (0.40)",
            "万能细节增强_Detailer (0.25)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "seed": 328665283759569,
          "prompt": "masterpiece, very aesthetic, Anime illustration. A dreamy tender close-up portrait of a gentle lunar anime goddess embodying Cancer, flowing luminous pearl-silver wavy hair adorned with iridescent mother-of-pearl shells, glowing moonstone crescent pins, and cascading teardrop pearl earrings, clear watery silver-blue eyes gazing softly toward the viewer with quiet warmth, wearing a sheer opalescent white chiffon collar dusted with tiny star-pearls, cradling a glowing translucent pearl inside a crystal shell in the soft foreground, cool silver moonlight and shimmering ocean water caustics dancing gently across her face and hair strands with soft glowing moonlit mist behind, delicate semi-realistic 2.5D anime painting."
        },
        "isBuiltIn": true
      },
      {
        "id": "constellation-v3-05",
        "deckId": "constellation-v3",
        "title": "狮子座",
        "subtitle": "烈日金狮",
        "imageUrl": "./collections/constellation-v3/05_full.webp",
        "thumbUrl": "./collections/constellation-v3/05_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 2730,
        "palette": [
          "#604A3A",
          "#121626",
          "#FAECD7",
          "#E9C993",
          "#C39157"
        ],
        "ambientHex": "#C39157",
        "defaultNote": "NijiSIS, masterpiece, very aesthetic, a close-up head-and-shoulders portrait focusing prominently on the regal commanding front-facing face of a sovereign solar anime goddess embodying Leo, her piercing proud solar-gold eyes, crisp eyeliner, and aristocratic poise filling the central focal area, magnificent voluminous sunlit golden-blonde hair crowned with a blazing ornate golden sunburst diadem and solar-ray chandelier earrings casting crisp shadows on her neck, the majestic detailed head of a radiant golden lion with a flaming starlight mane positioned closely right beside her cheek and shoulder, against a deep royal-indigo night sky where crisp glowing golden constellation star-map lines clearly trace the sickle-shaped Leo constellation behind her head, razor-sharp blazing sunlight splitting cleanly down the center of her front face with explosive diamond starburst flares, ultra-crisp fine painterly anime illustration.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "Niji动漫风_NIJISIS_V2 (0.45)",
            "神作美学增强_masterpiecesV51 (0.40)",
            "光影亮度滑块_LightSlider (0.25)",
            "万能细节增强_Detailer (0.20)",
            "白垩光_画师si_wooupp (0.40)",
            "极光旧梦逆光光影_auroraV1.3 (1.00)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "seed": 247691386191539,
          "prompt": "NijiSIS, masterpiece, very aesthetic, a close-up head-and-shoulders portrait focusing prominently on the regal commanding front-facing face of a sovereign solar anime goddess embodying Leo, her piercing proud solar-gold eyes, crisp eyeliner, and aristocratic poise filling the central focal area, magnificent voluminous sunlit golden-blonde hair crowned with a blazing ornate golden sunburst diadem and solar-ray chandelier earrings casting crisp shadows on her neck, the majestic detailed head of a radiant golden lion with a flaming starlight mane positioned closely right beside her cheek and shoulder, against a deep royal-indigo night sky where crisp glowing golden constellation star-map lines clearly trace the sickle-shaped Leo constellation behind her head, razor-sharp blazing sunlight splitting cleanly down the center of her front face with explosive diamond starburst flares, ultra-crisp fine painterly anime illustration."
        },
        "isBuiltIn": true
      },
      {
        "id": "constellation-v3-06",
        "deckId": "constellation-v3",
        "title": "处女座",
        "subtitle": "圣翼金穗",
        "imageUrl": "./collections/constellation-v3/06_full.webp",
        "thumbUrl": "./collections/constellation-v3/06_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 2730,
        "palette": [
          "#8E7B85",
          "#191E29",
          "#6F6C7C",
          "#F9F0EC",
          "#E5D9D1"
        ],
        "ambientHex": "#8E7B85",
        "defaultNote": "NijiSIS, masterpiece, very aesthetic, a close-up head-and-shoulders portrait focusing prominently on the pure transcendent front-facing face of a holy anime goddess embodying Virgo, her clear serene pale-violet eyes, fine backlit lashes, and gentle composed expression filling the central focal area, silky platinum-blonde wispy hair crowned with white lilies and sparkling crystal buds, luminous translucent white angel wings glowing behind her shoulders, radiant golden wheat stalks and blooming crystal white lilies held closely near her chin in the soft foreground, against a deep starry twilight sky where crisp glowing golden constellation star-map lines clearly trace the Virgo constellation behind her head, dramatic pure morning sunlight slicing cleanly down the center of her front face with ethereal rainbow prism flares and sparkling pollen, ultra-crisp fine painterly anime illustration.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "Niji动漫风_NIJISIS_V2 (0.45)",
            "神作美学增强_masterpiecesV51 (0.40)",
            "光影亮度滑块_LightSlider (0.25)",
            "万能细节增强_Detailer (0.20)",
            "白垩光_画师si_wooupp (0.40)",
            "极光旧梦逆光光影_auroraV1.3 (1.00)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "seed": 219093934869514,
          "prompt": "NijiSIS, masterpiece, very aesthetic, a close-up head-and-shoulders portrait focusing prominently on the pure transcendent front-facing face of a holy anime goddess embodying Virgo, her clear serene pale-violet eyes, fine backlit lashes, and gentle composed expression filling the central focal area, silky platinum-blonde wispy hair crowned with white lilies and sparkling crystal buds, luminous translucent white angel wings glowing behind her shoulders, radiant golden wheat stalks and blooming crystal white lilies held closely near her chin in the soft foreground, against a deep starry twilight sky where crisp glowing golden constellation star-map lines clearly trace the Virgo constellation behind her head, dramatic pure morning sunlight slicing cleanly down the center of her front face with ethereal rainbow prism flares and sparkling pollen, ultra-crisp fine painterly anime illustration."
        },
        "isBuiltIn": true
      },
      {
        "id": "constellation-v3-07",
        "deckId": "constellation-v3",
        "title": "天秤座",
        "subtitle": "星辰金秤",
        "imageUrl": "./collections/constellation-v3/07_full.webp",
        "thumbUrl": "./collections/constellation-v3/07_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 2730,
        "palette": [
          "#534555",
          "#8A6D78",
          "#F4D7D4",
          "#161922",
          "#DFB9BA"
        ],
        "ambientHex": "#8A6D78",
        "defaultNote": "NijiSIS, masterpiece, very aesthetic, a close-up head-and-shoulders portrait focusing prominently on the poised symmetrical front-facing face of an aristocratic anime goddess embodying Libra, her calm crystalline pastel-lavender eyes, fine eyelashes, and graceful composed expression filling the central focal area, sleek windswept rose-champagne hair adorned with rose-gold star pins and crystal chandelier earrings, a finely detailed glowing golden balance scale held prominently right in front of her collarbone and chin with one crystal pan holding glowing stars and the other pan holding a radiant white feather in perfect balance, against a deep starry night sky where crisp glowing golden constellation star-map lines clearly form the diamond-shaped Libra constellation right behind her head, razor-sharp rose-gold and twilight-blue light splitting her symmetrical face with dazzling rainbow prism glints, ultra-crisp fine painterly anime illustration.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "Niji动漫风_NIJISIS_V2 (0.45)",
            "神作美学增强_masterpiecesV51 (0.40)",
            "光影亮度滑块_LightSlider (0.25)",
            "万能细节增强_Detailer (0.20)",
            "白垩光_画师si_wooupp (0.40)",
            "极光旧梦逆光光影_auroraV1.3 (1.00)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "seed": 318784297919950,
          "prompt": "NijiSIS, masterpiece, very aesthetic, a close-up head-and-shoulders portrait focusing prominently on the poised symmetrical front-facing face of an aristocratic anime goddess embodying Libra, her calm crystalline pastel-lavender eyes, fine eyelashes, and graceful composed expression filling the central focal area, sleek windswept rose-champagne hair adorned with rose-gold star pins and crystal chandelier earrings, a finely detailed glowing golden balance scale held prominently right in front of her collarbone and chin with one crystal pan holding glowing stars and the other pan holding a radiant white feather in perfect balance, against a deep starry night sky where crisp glowing golden constellation star-map lines clearly form the diamond-shaped Libra constellation right behind her head, razor-sharp rose-gold and twilight-blue light splitting her symmetrical face with dazzling rainbow prism glints, ultra-crisp fine painterly anime illustration."
        },
        "isBuiltIn": true
      },
      {
        "id": "constellation-v3-08",
        "deckId": "constellation-v3",
        "title": "天蝎座",
        "subtitle": "暗夜红蝎",
        "imageUrl": "./collections/constellation-v3/08_full.webp",
        "thumbUrl": "./collections/constellation-v3/08_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 2730,
        "palette": [
          "#221C25",
          "#150E0F",
          "#51343D",
          "#C5AAB1",
          "#511D25"
        ],
        "ambientHex": "#511D25",
        "defaultNote": "NijiSIS, masterpiece, very aesthetic, a close-up head-and-shoulders portrait focusing prominently on the alluring aloof front-facing face of a gothic anime goddess embodying Scorpio, her piercing glowing crimson eyes, sharp dark upper eyeliner, and enigmatic unsmiling cool-beauty expression filling the central focal area, long glossy raven-violet wispy hair with dark-silver crystal chandelier earrings casting sharp shadows on her neck, a strikingly clear glowing translucent ruby-red crystal scorpion with sharp pincers and a curved gleaming stinger tail hovering dramatically right beside her cheek and collarbone in crimson stardust, against a dark starry night sky where crisp glowing crimson-gold constellation star-map lines clearly trace the long J-curved tail of the Scorpius constellation behind her head, dramatic moonlight and ruby rim light slicing cleanly down her front face with sharp prismatic sparkles, ultra-crisp fine painterly anime illustration.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "Niji动漫风_NIJISIS_V2 (0.45)",
            "神作美学增强_masterpiecesV51 (0.40)",
            "光影亮度滑块_LightSlider (0.25)",
            "万能细节增强_Detailer (0.20)",
            "白垩光_画师si_wooupp (0.40)",
            "极光旧梦逆光光影_auroraV1.3 (1.00)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "seed": 974389188963967,
          "prompt": "NijiSIS, masterpiece, very aesthetic, a close-up head-and-shoulders portrait focusing prominently on the alluring aloof front-facing face of a gothic anime goddess embodying Scorpio, her piercing glowing crimson eyes, sharp dark upper eyeliner, and enigmatic unsmiling cool-beauty expression filling the central focal area, long glossy raven-violet wispy hair with dark-silver crystal chandelier earrings casting sharp shadows on her neck, a strikingly clear glowing translucent ruby-red crystal scorpion with sharp pincers and a curved gleaming stinger tail hovering dramatically right beside her cheek and collarbone in crimson stardust, against a dark starry night sky where crisp glowing crimson-gold constellation star-map lines clearly trace the long J-curved tail of the Scorpius constellation behind her head, dramatic moonlight and ruby rim light slicing cleanly down her front face with sharp prismatic sparkles, ultra-crisp fine painterly anime illustration."
        },
        "isBuiltIn": true
      },
      {
        "id": "constellation-v3-09",
        "deckId": "constellation-v3",
        "title": "射手座",
        "subtitle": "星弓流星",
        "imageUrl": "./collections/constellation-v3/09_full.webp",
        "thumbUrl": "./collections/constellation-v3/09_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 2730,
        "palette": [
          "#121627",
          "#F3DFD1",
          "#3F4164",
          "#2F2D3E",
          "#725C5D"
        ],
        "ambientHex": "#3F4164",
        "defaultNote": "NijiSIS, masterpiece, very aesthetic, a close-up head-and-shoulders portrait focusing prominently on the bold radiant front-facing face of a celestial anime archer goddess embodying Sagittarius, her bright adventurous starry gold-blue eyes, wispy midnight-indigo bangs, and confident spirited smile filling the central focal area, golden star-arrow hairpins and shimmering celestial feather earrings casting crisp shadows on her neck, a magnificent glowing golden celestial bow and a blazing starlight crystal arrow drawn closely across the foreground near her chin trailing dazzling comet sparks, against a deep starry night sky where crisp glowing golden constellation star-map lines clearly trace the Sagittarius constellation and streaks of shooting stars behind her head, sharp twilight comet light slicing cleanly across her front face with vivid indigo-and-gold prism flares, ultra-crisp fine painterly anime illustration.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "Niji动漫风_NIJISIS_V2 (0.45)",
            "神作美学增强_masterpiecesV51 (0.40)",
            "光影亮度滑块_LightSlider (0.25)",
            "万能细节增强_Detailer (0.20)",
            "白垩光_画师si_wooupp (0.40)",
            "极光旧梦逆光光影_auroraV1.3 (1.00)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "seed": 64592178758697,
          "prompt": "NijiSIS, masterpiece, very aesthetic, a close-up head-and-shoulders portrait focusing prominently on the bold radiant front-facing face of a celestial anime archer goddess embodying Sagittarius, her bright adventurous starry gold-blue eyes, wispy midnight-indigo bangs, and confident spirited smile filling the central focal area, golden star-arrow hairpins and shimmering celestial feather earrings casting crisp shadows on her neck, a magnificent glowing golden celestial bow and a blazing starlight crystal arrow drawn closely across the foreground near her chin trailing dazzling comet sparks, against a deep starry night sky where crisp glowing golden constellation star-map lines clearly trace the Sagittarius constellation and streaks of shooting stars behind her head, sharp twilight comet light slicing cleanly across her front face with vivid indigo-and-gold prism flares, ultra-crisp fine painterly anime illustration."
        },
        "isBuiltIn": true
      },
      {
        "id": "constellation-v3-10",
        "deckId": "constellation-v3",
        "title": "摩羯座",
        "subtitle": "山巅星羯",
        "imageUrl": "./collections/constellation-v3/10_full.webp",
        "thumbUrl": "./collections/constellation-v3/10_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 2730,
        "palette": [
          "#192127",
          "#475566",
          "#DFDEE0",
          "#373D43",
          "#A4A8B2"
        ],
        "ambientHex": "#475566",
        "defaultNote": "NijiSIS, masterpiece, very aesthetic, a close-up head-and-shoulders portrait focusing prominently on the aloof majestic front-facing face of a stoic regal anime goddess embodying Capricorn, her sharp composed icy-amber eyes, crisp eyeliner, and aristocratic cold-beauty expression filling the central focal area, flowing dark-slate silver wispy hair crowned with sculpted majestic curved dark-gold mountain-goat horns wrapped in starry gold chains, frosted white fur collar edge, glowing golden astrolabe rings and a translucent starlight sea-goat spirit with curved horns and luminous scaled fish tail shimmering clearly right beside her shoulder above snow-capped peaks, against a crisp starry night sky where glowing golden constellation star-map lines clearly form the V-triangle Capricornus constellation behind her head, razor-sharp freezing alpine moonlight splitting cleanly down her front face with diamond prism glints, ultra-crisp fine painterly anime illustration.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "Niji动漫风_NIJISIS_V2 (0.45)",
            "神作美学增强_masterpiecesV51 (0.40)",
            "光影亮度滑块_LightSlider (0.25)",
            "万能细节增强_Detailer (0.20)",
            "白垩光_画师si_wooupp (0.40)",
            "极光旧梦逆光光影_auroraV1.3 (1.00)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "seed": 299098956280667,
          "prompt": "NijiSIS, masterpiece, very aesthetic, a close-up head-and-shoulders portrait focusing prominently on the aloof majestic front-facing face of a stoic regal anime goddess embodying Capricorn, her sharp composed icy-amber eyes, crisp eyeliner, and aristocratic cold-beauty expression filling the central focal area, flowing dark-slate silver wispy hair crowned with sculpted majestic curved dark-gold mountain-goat horns wrapped in starry gold chains, frosted white fur collar edge, glowing golden astrolabe rings and a translucent starlight sea-goat spirit with curved horns and luminous scaled fish tail shimmering clearly right beside her shoulder above snow-capped peaks, against a crisp starry night sky where glowing golden constellation star-map lines clearly form the V-triangle Capricornus constellation behind her head, razor-sharp freezing alpine moonlight splitting cleanly down her front face with diamond prism glints, ultra-crisp fine painterly anime illustration."
        },
        "isBuiltIn": true
      },
      {
        "id": "constellation-v3-11",
        "deckId": "constellation-v3",
        "title": "水瓶座",
        "subtitle": "倾瓶星河",
        "imageUrl": "./collections/constellation-v3/11_full.webp",
        "thumbUrl": "./collections/constellation-v3/11_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 2730,
        "palette": [
          "#498AA1",
          "#DFDEE5",
          "#16334B",
          "#225672",
          "#081622"
        ],
        "ambientHex": "#498AA1",
        "defaultNote": "NijiSIS, masterpiece, very aesthetic, a close-up head-and-shoulders portrait focusing prominently on the visionary ethereal front-facing face of a celestial anime goddess embodying Aquarius, her clear jewel-like aquamarine eyes, fine luminous eyelashes, and serene composed expression filling the central focal area, flowing weightless aqua-silver hair woven with tiny floating water pearls and shimmering turquoise crystal chandelier earrings, an ornate translucent crystal amphora urn tilted closely in the lower foreground near her chin pouring a dazzling luminous waterfall of liquid glowing starlight and iridescent rainbow bubbles upward around her cheeks, against a deep electric-indigo starry night sky where crisp glowing cyan-gold constellation star-map lines clearly form the Aquarius constellation behind her head, razor-sharp cyan-white and indigo light splitting cleanly down her front face with explosive diamond sparkles, ultra-crisp fine painterly anime illustration.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "Niji动漫风_NIJISIS_V2 (0.45)",
            "神作美学增强_masterpiecesV51 (0.40)",
            "光影亮度滑块_LightSlider (0.25)",
            "万能细节增强_Detailer (0.20)",
            "白垩光_画师si_wooupp (0.40)",
            "极光旧梦逆光光影_auroraV1.3 (1.00)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "seed": 436429771037475,
          "prompt": "NijiSIS, masterpiece, very aesthetic, a close-up head-and-shoulders portrait focusing prominently on the visionary ethereal front-facing face of a celestial anime goddess embodying Aquarius, her clear jewel-like aquamarine eyes, fine luminous eyelashes, and serene composed expression filling the central focal area, flowing weightless aqua-silver hair woven with tiny floating water pearls and shimmering turquoise crystal chandelier earrings, an ornate translucent crystal amphora urn tilted closely in the lower foreground near her chin pouring a dazzling luminous waterfall of liquid glowing starlight and iridescent rainbow bubbles upward around her cheeks, against a deep electric-indigo starry night sky where crisp glowing cyan-gold constellation star-map lines clearly form the Aquarius constellation behind her head, razor-sharp cyan-white and indigo light splitting cleanly down her front face with explosive diamond sparkles, ultra-crisp fine painterly anime illustration."
        },
        "isBuiltIn": true
      },
      {
        "id": "constellation-v3-12",
        "deckId": "constellation-v3",
        "title": "双鱼座",
        "subtitle": "星海双鱼",
        "imageUrl": "./collections/constellation-v3/12_full.webp",
        "thumbUrl": "./collections/constellation-v3/12_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 2730,
        "palette": [
          "#0F171D",
          "#E6CAE0",
          "#657AA6",
          "#5B5C80",
          "#324867"
        ],
        "ambientHex": "#657AA6",
        "defaultNote": "NijiSIS, masterpiece, very aesthetic, a close-up head-and-shoulders portrait focusing prominently on the dreamy enchanting front-facing face of an ethereal anime goddess embodying Pisces, her watery glowing iridescent violet-blue eyes, long delicate backlit eyelashes, and tender expression filling the central focal area, flowing weightless pastel-lilac and sea-aqua wispy hair adorned with glistening pearls and translucent crystal fin earrings, TWO clearly distinct glowing translucent crystal koi-like celestial fish — one vivid sapphire-blue and one glowing rose-pink — circling head-to-tail right around her cheeks and chin in sparkling bubbles and a ribbon of starlight, against a deep starry night sky where crisp glowing silver-gold constellation star-map lines clearly form the V-shaped twin-cord Pisces constellation behind her head, sharp sunlit water caustics and rainbow prism flares slicing cleanly across her front face, ultra-crisp fine painterly anime illustration.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "Niji动漫风_NIJISIS_V2 (0.45)",
            "神作美学增强_masterpiecesV51 (0.40)",
            "光影亮度滑块_LightSlider (0.25)",
            "万能细节增强_Detailer (0.20)",
            "白垩光_画师si_wooupp (0.40)",
            "极光旧梦逆光光影_auroraV1.3 (1.00)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "seed": 248652342540010,
          "prompt": "NijiSIS, masterpiece, very aesthetic, a close-up head-and-shoulders portrait focusing prominently on the dreamy enchanting front-facing face of an ethereal anime goddess embodying Pisces, her watery glowing iridescent violet-blue eyes, long delicate backlit eyelashes, and tender expression filling the central focal area, flowing weightless pastel-lilac and sea-aqua wispy hair adorned with glistening pearls and translucent crystal fin earrings, TWO clearly distinct glowing translucent crystal koi-like celestial fish — one vivid sapphire-blue and one glowing rose-pink — circling head-to-tail right around her cheeks and chin in sparkling bubbles and a ribbon of starlight, against a deep starry night sky where crisp glowing silver-gold constellation star-map lines clearly form the V-shaped twin-cord Pisces constellation behind her head, sharp sunlit water caustics and rainbow prism flares slicing cleanly across her front face, ultra-crisp fine painterly anime illustration."
        },
        "isBuiltIn": true
      }
    ]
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
    "isBuiltIn": true,
    "items": [
      {
        "id": "seasons-live-01",
        "deckId": "seasons-live",
        "title": "春",
        "subtitle": "绿野晶蝶 · 正脸特写",
        "imageUrl": "./collections/seasons-live/01_full.webp",
        "thumbUrl": "./collections/seasons-live/01_thumb.webp",
        "liveVideoUrl": "./collections/seasons-live/01_live.mp4",
        "width": 2048,
        "height": 2730,
        "palette": [
          "#F4E7DD",
          "#486A53",
          "#1E3C28",
          "#5E9A77",
          "#6C755A"
        ],
        "ambientHex": "#5E9A77",
        "defaultNote": "NijiSIS, masterpiece, very aesthetic, a tight front-facing head-and-collar close-up portrait of a gorgeous young anime woman centered in frame, her full front face turned straight toward the camera with both luminous emerald-green eyes gazing directly at the viewer through delicate wispy sunlit bangs, glossy softly parted peach-pink lips with a gentle enchanting smile, intricate silver-and-emerald floral chandelier earrings casting crisp filigree shadows on her neck, only the top edge of a delicate ivory knit-and-lace turtleneck collar visible below, abundant glowing translucent crystal-green butterflies, sparkling emerald glass blossoms, and tender dew-beaded spring leaf vines densely woven around her voluminous windswept sunlit hair and hovering close to her cheeks, her blurred slender fingers in the extreme lower foreground holding a radiant crystal clover-and-spring-blossom glowing with intense starburst highlights and rainbow prism refractions, dramatic sharp diagonal spring sunlight slicing straight down the center of her front face into a bright sunlit half and a cool jade-shadowed half, explosive dazzling lens starbursts, rainbow light leaks, and vivid lush emerald-mint bokeh filling the entire frame, ultra-crisp fine painterly semi-realistic anime illustration.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "极光旧梦逆光光影_auroraV1.3 (0.75)",
            "神作美学增强_masterpiecesV51 (0.45)",
            "Niji动漫风_NIJISIS_V2 (0.45)",
            "白垩光_画师si_wooupp (0.40)",
            "万能细节增强_Detailer (0.30)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "prompt": "NijiSIS, masterpiece, very aesthetic, a tight front-facing head-and-collar close-up portrait of a gorgeous young anime woman centered in frame, her full front face turned straight toward the camera with both luminous emerald-green eyes gazing directly at the viewer through delicate wispy sunlit bangs, glossy softly parted peach-pink lips with a gentle enchanting smile, intricate silver-and-emerald floral chandelier earrings casting crisp filigree shadows on her neck, only the top edge of a delicate ivory knit-and-lace turtleneck collar visible below, abundant glowing translucent crystal-green butterflies, sparkling emerald glass blossoms, and tender dew-beaded spring leaf vines densely woven around her voluminous windswept sunlit hair and hovering close to her cheeks, her blurred slender fingers in the extreme lower foreground holding a radiant crystal clover-and-spring-blossom glowing with intense starburst highlights and rainbow prism refractions, dramatic sharp diagonal spring sunlight slicing straight down the center of her front face into a bright sunlit half and a cool jade-shadowed half, explosive dazzling lens starbursts, rainbow light leaks, and vivid lush emerald-mint bokeh filling the entire frame, ultra-crisp fine painterly semi-realistic anime illustration."
        },
        "isBuiltIn": true
      },
      {
        "id": "seasons-live-02",
        "deckId": "seasons-live",
        "title": "夏",
        "subtitle": "淡蓝汽水 · 正脸特写",
        "imageUrl": "./collections/seasons-live/02_full.webp",
        "thumbUrl": "./collections/seasons-live/02_thumb.webp",
        "liveVideoUrl": "./collections/seasons-live/02_live.mp4",
        "width": 2048,
        "height": 2730,
        "palette": [
          "#61A7C7",
          "#EFEBEA",
          "#EDD6CA",
          "#898A8F",
          "#90C6D8"
        ],
        "ambientHex": "#61A7C7",
        "defaultNote": "NijiSIS, masterpiece, very aesthetic, a tight front-facing head-and-collar close-up portrait of a gorgeous young anime woman centered in frame, her full front face facing straight toward the camera with both sparkling crystal sky-blue eyes looking directly at the viewer through fine wispy backlit bangs, radiant bright expression with softly parted glossy coral lips and dewy luminous skin, delicate translucent sea-glass and crystal droplet chandelier earrings casting crisp shadows on her neck, only the top rim of a sheer pale-blue-and-white summer lace collar visible below, her voluminous windswept pale-blonde hair tinted with glowing sky-blue light and densely framed by sparkling clear carbonated soda bubbles, fizzy white effervescent splashes, shimmering crystal ice cubes, and tiny translucent citrus-mint slices floating all around her head, her blurred fingers in the extreme lower foreground holding a frosty sparkling pale-blue glass soda bottle with bursting fizzy crystal bubbles catching dazzling white-cyan starburst flares and rainbow prism caustics, dramatic sharp summer sunlight slicing cleanly down the center of her front face into bright luminous sunlit skin and cool azure-blue shadow, dense glittering soda-bubble bokeh and icy pale-blue sky filling the entire frame, ultra-crisp fine painterly semi-realistic anime illustration.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "极光旧梦逆光光影_auroraV1.3 (0.75)",
            "神作美学增强_masterpiecesV51 (0.45)",
            "Niji动漫风_NIJISIS_V2 (0.45)",
            "白垩光_画师si_wooupp (0.40)",
            "万能细节增强_Detailer (0.30)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "prompt": "NijiSIS, masterpiece, very aesthetic, a tight front-facing head-and-collar close-up portrait of a gorgeous young anime woman centered in frame, her full front face facing straight toward the camera with both sparkling crystal sky-blue eyes looking directly at the viewer through fine wispy backlit bangs, radiant bright expression with softly parted glossy coral lips and dewy luminous skin, delicate translucent sea-glass and crystal droplet chandelier earrings casting crisp shadows on her neck, only the top rim of a sheer pale-blue-and-white summer lace collar visible below, her voluminous windswept pale-blonde hair tinted with glowing sky-blue light and densely framed by sparkling clear carbonated soda bubbles, fizzy white effervescent splashes, shimmering crystal ice cubes, and tiny translucent citrus-mint slices floating all around her head, her blurred fingers in the extreme lower foreground holding a frosty sparkling pale-blue glass soda bottle with bursting fizzy crystal bubbles catching dazzling white-cyan starburst flares and rainbow prism caustics, dramatic sharp summer sunlight slicing cleanly down the center of her front face into bright luminous sunlit skin and cool azure-blue shadow, dense glittering soda-bubble bokeh and icy pale-blue sky filling the entire frame, ultra-crisp fine painterly semi-realistic anime illustration."
        },
        "isBuiltIn": true
      },
      {
        "id": "seasons-live-03",
        "deckId": "seasons-live",
        "title": "秋",
        "subtitle": "秋叶萌橘 · 正脸特写",
        "imageUrl": "./collections/seasons-live/03_full.webp",
        "thumbUrl": "./collections/seasons-live/03_thumb.webp",
        "liveVideoUrl": "./collections/seasons-live/03_live.mp4",
        "width": 2048,
        "height": 2730,
        "palette": [
          "#DD7A2F",
          "#411C11",
          "#833B21",
          "#BC4017",
          "#F8D8AA"
        ],
        "ambientHex": "#DD7A2F",
        "defaultNote": "NijiSIS, masterpiece, very aesthetic, a tight front-facing head-and-collar close-up portrait of a gorgeous young anime woman centered in frame, her full front face facing straight toward the camera with both luminous warm honey-amber eyes gazing directly at the viewer through fine wispy golden-lit bangs, sweet warm smile on glossy apricot lips with soft autumn blush, intricate golden maple-leaf and amber crystal chandelier earrings casting delicate shadows on her neck, only the top edge of a cozy cream ribbed knit turtleneck collar visible below, abundant glowing translucent amber-orange maple leaves, bright golden ginkgo leaves, and sparkling honey-crystal blossoms densely woven into her voluminous windswept chestnut-orange hair and swirling tightly around her face, her blurred fingers in the extreme lower foreground holding two cute glossy bright-orange tangerines with fresh green leaves and glistening sunlit citrus droplets catching intense golden starburst highlights and rainbow prism refractions, dramatic sharp golden-hour autumn sunlight slicing cleanly down the center of her front face into fiery warm sunlit amber and cool twilight violet-brown shadow, dense glittering golden leaf bokeh and fiery orange light leaks filling the entire frame, ultra-crisp fine painterly semi-realistic anime illustration.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "极光旧梦逆光光影_auroraV1.3 (0.75)",
            "神作美学增强_masterpiecesV51 (0.45)",
            "Niji动漫风_NIJISIS_V2 (0.45)",
            "白垩光_画师si_wooupp (0.40)",
            "万能细节增强_Detailer (0.30)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "prompt": "NijiSIS, masterpiece, very aesthetic, a tight front-facing head-and-collar close-up portrait of a gorgeous young anime woman centered in frame, her full front face facing straight toward the camera with both luminous warm honey-amber eyes gazing directly at the viewer through fine wispy golden-lit bangs, sweet warm smile on glossy apricot lips with soft autumn blush, intricate golden maple-leaf and amber crystal chandelier earrings casting delicate shadows on her neck, only the top edge of a cozy cream ribbed knit turtleneck collar visible below, abundant glowing translucent amber-orange maple leaves, bright golden ginkgo leaves, and sparkling honey-crystal blossoms densely woven into her voluminous windswept chestnut-orange hair and swirling tightly around her face, her blurred fingers in the extreme lower foreground holding two cute glossy bright-orange tangerines with fresh green leaves and glistening sunlit citrus droplets catching intense golden starburst highlights and rainbow prism refractions, dramatic sharp golden-hour autumn sunlight slicing cleanly down the center of her front face into fiery warm sunlit amber and cool twilight violet-brown shadow, dense glittering golden leaf bokeh and fiery orange light leaks filling the entire frame, ultra-crisp fine painterly semi-realistic anime illustration."
        },
        "isBuiltIn": true
      },
      {
        "id": "seasons-live-04",
        "deckId": "seasons-live",
        "title": "冬",
        "subtitle": "初雪冰玫 · 正脸特写",
        "imageUrl": "./collections/seasons-live/04_full.webp",
        "thumbUrl": "./collections/seasons-live/04_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 2730,
        "palette": [
          "#E5DEEA",
          "#3C5072",
          "#686D8E",
          "#505F81",
          "#C4CCE0"
        ],
        "ambientHex": "#3C5072",
        "defaultNote": "NijiSIS, masterpiece, very aesthetic, a tight front-facing head-and-collar close-up portrait of a gorgeous young anime woman centered in frame, her full front face facing straight toward the camera with both serene jewel-like ice-blue eyes gazing directly at the viewer through fine wispy frosted silver-white bangs, long frost-dusted feminine eyelashes, rosy winter-flushed cheeks, and softly parted glossy rose lips, intricate silver snowflake chandelier earrings casting sharp filigree shadows along her neck, only the top edge of a chunky snow-white ribbed knit turtleneck collar and soft fluffy white fur trim visible below, dense sparkling ice-crystal snowflakes, translucent frosted glass blossoms, and glistening ice butterflies woven richly throughout her voluminous windswept silver-white hair, her blurred slender hand in the extreme lower foreground holding a large glowing faceted translucent ice-crystal rose radiating explosive diamond starburst highlights and holographic rainbow prism flares, dramatic sharp winter twilight sunlight slicing cleanly down the center of her front face into luminous pale sunlit snow-skin and cool deep ice-blue shadow, heavy glittering falling snow crystals and frosty sapphire-lavender bokeh filling the entire frame, ultra-crisp fine painterly semi-realistic anime illustration.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "极光旧梦逆光光影_auroraV1.3 (0.75)",
            "神作美学增强_masterpiecesV51 (0.45)",
            "Niji动漫风_NIJISIS_V2 (0.45)",
            "白垩光_画师si_wooupp (0.40)",
            "万能细节增强_Detailer (0.30)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "prompt": "NijiSIS, masterpiece, very aesthetic, a tight front-facing head-and-collar close-up portrait of a gorgeous young anime woman centered in frame, her full front face facing straight toward the camera with both serene jewel-like ice-blue eyes gazing directly at the viewer through fine wispy frosted silver-white bangs, long frost-dusted feminine eyelashes, rosy winter-flushed cheeks, and softly parted glossy rose lips, intricate silver snowflake chandelier earrings casting sharp filigree shadows along her neck, only the top edge of a chunky snow-white ribbed knit turtleneck collar and soft fluffy white fur trim visible below, dense sparkling ice-crystal snowflakes, translucent frosted glass blossoms, and glistening ice butterflies woven richly throughout her voluminous windswept silver-white hair, her blurred slender hand in the extreme lower foreground holding a large glowing faceted translucent ice-crystal rose radiating explosive diamond starburst highlights and holographic rainbow prism flares, dramatic sharp winter twilight sunlight slicing cleanly down the center of her front face into luminous pale sunlit snow-skin and cool deep ice-blue shadow, heavy glittering falling snow crystals and frosty sapphire-lavender bokeh filling the entire frame, ultra-crisp fine painterly semi-realistic anime illustration."
        },
        "isBuiltIn": true
      },
      {
        "id": "seasons-live-05",
        "deckId": "seasons-live",
        "title": "冬",
        "subtitle": "初雪冰玫 · 高冷A",
        "imageUrl": "./collections/seasons-live/05_full.webp",
        "thumbUrl": "./collections/seasons-live/05_thumb.webp",
        "liveVideoUrl": "./collections/seasons-live/05_live.mp4",
        "width": 2048,
        "height": 2730,
        "palette": [
          "#646B86",
          "#3B4869",
          "#E6E8F0",
          "#4A5C7C",
          "#CDD0DF"
        ],
        "ambientHex": "#4A5C7C",
        "defaultNote": "收录于「四季微动」· 冬，初雪冰玫 · 高冷A。",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "极光旧梦_auroraV1.3 (0.75)",
            "Niji动漫风_NIJISIS_V2 (0.45)",
            "神作美学_masterpiecesV51 (0.45)",
            "白垩光_si_wooupp (0.40)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0
        },
        "isBuiltIn": true
      },
      {
        "id": "seasons-live-06",
        "deckId": "seasons-live",
        "title": "冬",
        "subtitle": "初雪冰玫 · 高冷B",
        "imageUrl": "./collections/seasons-live/06_full.webp",
        "thumbUrl": "./collections/seasons-live/06_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 2730,
        "palette": [
          "#E7E8EF",
          "#34465D",
          "#253344",
          "#C4CDDC",
          "#141C25"
        ],
        "ambientHex": "#34465D",
        "defaultNote": "收录于「四季微动」· 冬，初雪冰玫 · 高冷B。",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "极光旧梦_auroraV1.3 (0.75)",
            "Niji动漫风_NIJISIS_V2 (0.45)",
            "神作美学_masterpiecesV51 (0.45)",
            "白垩光_si_wooupp (0.40)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0
        },
        "isBuiltIn": true
      }
    ]
  },
  {
    "id": "prism-portraits",
    "code": "NO.04",
    "titleZh": "光影人像",
    "titleEn": "LIGHT STUDIES",
    "subtitle": "偏爱碎钻、裂镜、琴房和逆光的一组光影人像",
    "accent": "#B48CE8",
    "spineTag": "已集齐",
    "targetCount": 10,
    "isBuiltIn": true,
    "items": [
      {
        "id": "prism-portraits-01",
        "deckId": "prism-portraits",
        "title": "碎钻星蝶",
        "subtitle": "银发棱镜",
        "imageUrl": "./collections/prism-portraits/01_full.webp",
        "thumbUrl": "./collections/prism-portraits/01_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 3614,
        "palette": [
          "#F0DCD4",
          "#9094B7",
          "#585F79",
          "#B5A1B0",
          "#837A92"
        ],
        "ambientHex": "#9094B7",
        "defaultNote": "masterpiece, very aesthetic, an intimate low-angle close-up portrait of an androgynous silver-white haired anime youth looking slightly downward with glassy pale blue-violet eyes partially veiled by wispy windswept bangs, delicate parted glossy lips, wearing a chunky cream ribbed knit turtleneck sweater and an intricate silver snowflake chandelier earring casting fine filigree shadows along the neck, translucent crystal butterflies and glass blossoms hovering around the silver hair catching dazzling starburst highlights, one slender hand in the soft-focus foreground holding a glowing iridescent crystal rose, dramatic late-afternoon twilight backlight splitting the face with crisp cool shadows and prismatic rainbow light flares, pale lavender-peach sky fading softly behind, fine painterly semi-realistic anime illustration with shimmering refraction, crisp hair strands, and delicate dreamy luminescence.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "Niji动漫风_NIJISIS_V2 (0.45)",
            "神作美学增强_masterpiecesV51 (0.40)",
            "光影亮度滑块_LightSlider (0.25)",
            "万能细节增强_Detailer (0.20)",
            "白垩光_画师si_wooupp (0.40)",
            "极光旧梦逆光光影_auroraV1.3 (1.00)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "prompt": "masterpiece, very aesthetic, an intimate low-angle close-up portrait of an androgynous silver-white haired anime youth looking slightly downward with glassy pale blue-violet eyes partially veiled by wispy windswept bangs, delicate parted glossy lips, wearing a chunky cream ribbed knit turtleneck sweater and an intricate silver snowflake chandelier earring casting fine filigree shadows along the neck, translucent crystal butterflies and glass blossoms hovering around the silver hair catching dazzling starburst highlights, one slender hand in the soft-focus foreground holding a glowing iridescent crystal rose, dramatic late-afternoon twilight backlight splitting the face with crisp cool shadows and prismatic rainbow light flares, pale lavender-peach sky fading softly behind, fine painterly semi-realistic anime illustration with shimmering refraction, crisp hair strands, and delicate dreamy luminescence."
        },
        "isBuiltIn": true
      },
      {
        "id": "prism-portraits-02",
        "deckId": "prism-portraits",
        "title": "琥珀碎光",
        "subtitle": "金发侧颜",
        "imageUrl": "./collections/prism-portraits/02_full.webp",
        "thumbUrl": "./collections/prism-portraits/02_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 3614,
        "palette": [
          "#6C6858",
          "#E6CFB7",
          "#213634",
          "#F3E4D7",
          "#9A7E5C"
        ],
        "ambientHex": "#9A7E5C",
        "defaultNote": "masterpiece, very aesthetic, an ethereal tilted close-up side profile of a young anime woman with tousled champagne-blonde hair spilling outward in luminous feathered strands, smiling softly with half-lidded golden-amber eyes and fine backlit eyelashes, delicate miniature pearl hairpins and a slender gold floral ear cuff glinting near her ear, resting beside a sunlit sheer white lace veil and soft-focus shimmering glass bubbles, intense warm golden-hour sunlight slicing diagonally across her cheekbone, nose bridge, and parted lips while leaving the surrounding space in cool muted slate-teal water shadow, floating warm dust motes and soft optical bokeh blooming around the edges, luminous semi-realistic 2.5D anime painting with delicate translucent skin highlights, airy brushwork, and tranquil nostalgic warmth.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "Niji动漫风_NIJISIS_V2 (0.45)",
            "神作美学增强_masterpiecesV51 (0.40)",
            "光影亮度滑块_LightSlider (0.25)",
            "万能细节增强_Detailer (0.20)",
            "白垩光_画师si_wooupp (0.40)",
            "极光旧梦逆光光影_auroraV1.3 (1.00)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "prompt": "masterpiece, very aesthetic, an ethereal tilted close-up side profile of a young anime woman with tousled champagne-blonde hair spilling outward in luminous feathered strands, smiling softly with half-lidded golden-amber eyes and fine backlit eyelashes, delicate miniature pearl hairpins and a slender gold floral ear cuff glinting near her ear, resting beside a sunlit sheer white lace veil and soft-focus shimmering glass bubbles, intense warm golden-hour sunlight slicing diagonally across her cheekbone, nose bridge, and parted lips while leaving the surrounding space in cool muted slate-teal water shadow, floating warm dust motes and soft optical bokeh blooming around the edges, luminous semi-realistic 2.5D anime painting with delicate translucent skin highlights, airy brushwork, and tranquil nostalgic warmth."
        },
        "isBuiltIn": true
      },
      {
        "id": "prism-portraits-03",
        "deckId": "prism-portraits",
        "title": "鎏金琴房",
        "subtitle": "墨绿礼服",
        "imageUrl": "./collections/prism-portraits/03_full.webp",
        "thumbUrl": "./collections/prism-portraits/03_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 3614,
        "palette": [
          "#A07053",
          "#12120C",
          "#3A3126",
          "#66695C",
          "#A1907D"
        ],
        "ambientHex": "#A07053",
        "defaultNote": "masterpiece, very aesthetic, a cinematic medium close-up of an elegant anime woman with voluminous wavy chestnut-auburn hair tied loosely with a dark emerald satin ribbon and crystal floral drop earrings, wearing a glossy deep-teal satin spaghetti-strap evening gown draped with a sheer embroidered white lace shawl, leaning gracefully beside a polished black grand piano while holding yellowed vintage sheet music pages in her slender fingers, looking toward the viewer with a gentle poised smile and luminous hazel eyes, warm late-afternoon sunlight pouring through tall arched conservatory windows behind her, illuminating her curling hair edges in glowing amber rim light and casting soft prismatic lens flares across the ornate gilded room and warm glowing crystal lamps, rich warm-cool chiaroscuro lighting, refined semi-realistic anime illustration with lush painterly highlights and shallow depth of field.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "Niji动漫风_NIJISIS_V2 (0.45)",
            "神作美学增强_masterpiecesV51 (0.40)",
            "光影亮度滑块_LightSlider (0.25)",
            "万能细节增强_Detailer (0.20)",
            "白垩光_画师si_wooupp (0.40)",
            "极光旧梦逆光光影_auroraV1.3 (1.00)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "prompt": "masterpiece, very aesthetic, a cinematic medium close-up of an elegant anime woman with voluminous wavy chestnut-auburn hair tied loosely with a dark emerald satin ribbon and crystal floral drop earrings, wearing a glossy deep-teal satin spaghetti-strap evening gown draped with a sheer embroidered white lace shawl, leaning gracefully beside a polished black grand piano while holding yellowed vintage sheet music pages in her slender fingers, looking toward the viewer with a gentle poised smile and luminous hazel eyes, warm late-afternoon sunlight pouring through tall arched conservatory windows behind her, illuminating her curling hair edges in glowing amber rim light and casting soft prismatic lens flares across the ornate gilded room and warm glowing crystal lamps, rich warm-cool chiaroscuro lighting, refined semi-realistic anime illustration with lush painterly highlights and shallow depth of field."
        },
        "isBuiltIn": true
      },
      {
        "id": "prism-portraits-04",
        "deckId": "prism-portraits",
        "title": "霜雪明暗",
        "subtitle": "银灰窗影",
        "imageUrl": "./collections/prism-portraits/04_full.webp",
        "thumbUrl": "./collections/prism-portraits/04_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 3614,
        "palette": [
          "#8E8486",
          "#0F1519",
          "#53565D",
          "#E6E2E3",
          "#69717C"
        ],
        "ambientHex": "#8E8486",
        "defaultNote": "masterpiece, very aesthetic, a dramatic high-contrast close-up portrait of a pale silver-grey short-haired anime youth wearing a thick off-white ribbed knit turtleneck, head tilted gently with calm half-lidded crystalline blue-grey eyes peering through finely detailed layered bangs and a faint composed smile on glossy pale peach lips, wearing a delicate silver snowflake earring and dark pearl stud, sharp shafts of cool winter sunlight cutting across the eyes and bridge of the nose while casting intricate lace-like leaf and lattice shadows across the lower cheek and sweater collar, subtle rainbow chromatic light leaks grazing the hair strands, deep charcoal-blue blurred winter foliage background speckled with faint sparkling light particles, crisp painterly anime illustration with luminous eye reflections and sculptural light-and-shadow contrast.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "Niji动漫风_NIJISIS_V2 (0.45)",
            "神作美学增强_masterpiecesV51 (0.40)",
            "光影亮度滑块_LightSlider (0.25)",
            "万能细节增强_Detailer (0.20)",
            "白垩光_画师si_wooupp (0.40)",
            "极光旧梦逆光光影_auroraV1.3 (1.00)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "prompt": "masterpiece, very aesthetic, a dramatic high-contrast close-up portrait of a pale silver-grey short-haired anime youth wearing a thick off-white ribbed knit turtleneck, head tilted gently with calm half-lidded crystalline blue-grey eyes peering through finely detailed layered bangs and a faint composed smile on glossy pale peach lips, wearing a delicate silver snowflake earring and dark pearl stud, sharp shafts of cool winter sunlight cutting across the eyes and bridge of the nose while casting intricate lace-like leaf and lattice shadows across the lower cheek and sweater collar, subtle rainbow chromatic light leaks grazing the hair strands, deep charcoal-blue blurred winter foliage background speckled with faint sparkling light particles, crisp painterly anime illustration with luminous eye reflections and sculptural light-and-shadow contrast."
        },
        "isBuiltIn": true
      },
      {
        "id": "prism-portraits-05",
        "deckId": "prism-portraits",
        "title": "琉璃花房",
        "subtitle": "暮光温室",
        "imageUrl": "./collections/prism-portraits/05_full.webp",
        "thumbUrl": "./collections/prism-portraits/05_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 3614,
        "palette": [
          "#E7CED1",
          "#4D5F7B",
          "#6A80A2",
          "#283D49",
          "#97899F"
        ],
        "ambientHex": "#6A80A2",
        "defaultNote": "masterpiece, very aesthetic, a dreamy close-up half-body portrait of a slender anime girl with long windswept pale-lilac silver hair adorned with tiny silver star hairpins and teardrop crystal earrings, wearing an off-shoulder translucent organza blouse with delicate silver embroidery, standing inside a twilight glass greenhouse covered in raindrop condensation, gently raising one hand toward a glowing pale-blue glass hydrangea, soft cool twilight blue ambient light contrasted with a sharp shaft of warm peach-gold sunset light slicing across her eyes, hair strands, and collarbones, sparkling rainbow caustics and soft circular bokeh glittering across the wet glass panes behind her, delicate semi-realistic anime illustration with airy translucent fabrics, finely rendered eyelashes, and luminous atmospheric depth.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "Niji动漫风_NIJISIS_V2 (0.45)",
            "神作美学增强_masterpiecesV51 (0.40)",
            "光影亮度滑块_LightSlider (0.25)",
            "万能细节增强_Detailer (0.20)",
            "白垩光_画师si_wooupp (0.40)",
            "极光旧梦逆光光影_auroraV1.3 (1.00)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "prompt": "masterpiece, very aesthetic, a dreamy close-up half-body portrait of a slender anime girl with long windswept pale-lilac silver hair adorned with tiny silver star hairpins and teardrop crystal earrings, wearing an off-shoulder translucent organza blouse with delicate silver embroidery, standing inside a twilight glass greenhouse covered in raindrop condensation, gently raising one hand toward a glowing pale-blue glass hydrangea, soft cool twilight blue ambient light contrasted with a sharp shaft of warm peach-gold sunset light slicing across her eyes, hair strands, and collarbones, sparkling rainbow caustics and soft circular bokeh glittering across the wet glass panes behind her, delicate semi-realistic anime illustration with airy translucent fabrics, finely rendered eyelashes, and luminous atmospheric depth."
        },
        "isBuiltIn": true
      },
      {
        "id": "prism-portraits-06",
        "deckId": "prism-portraits",
        "title": "月下碎星",
        "subtitle": "午夜露台",
        "imageUrl": "./collections/prism-portraits/06_full.webp",
        "thumbUrl": "./collections/prism-portraits/06_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 3614,
        "palette": [
          "#746D7A",
          "#0F1420",
          "#1F2433",
          "#283550",
          "#B4ABB1"
        ],
        "ambientHex": "#283550",
        "defaultNote": "masterpiece, very aesthetic, a cinematic close-up portrait of an enchanting anime woman with flowing midnight-navy hair catching shimmering silver-blue highlights, looking over her shoulder with clear jewel-like ice-blue eyes and softly parted glossy rose lips, wearing an off-shoulder sheer black-and-sapphire tulle gown scattered with tiny reflective rhinestones and a delicate silver crescent choker, standing on a quiet stone balcony beneath a dimly lit antique crystal chandelier, cool moonlight illuminating one side of her face and shoulder while warm golden candlelit bokeh glimmers softly in the deep indigo background, delicate sparkling dust motes and fine glass-like prism flares floating in the air, refined semi-realistic 2.5D anime painting with luminous skin gradients, fine windswept hair strands, and dramatic warm-cool contrast.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "Niji动漫风_NIJISIS_V2 (0.45)",
            "神作美学增强_masterpiecesV51 (0.40)",
            "光影亮度滑块_LightSlider (0.25)",
            "万能细节增强_Detailer (0.20)",
            "白垩光_画师si_wooupp (0.40)",
            "极光旧梦逆光光影_auroraV1.3 (1.00)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "prompt": "masterpiece, very aesthetic, a cinematic close-up portrait of an enchanting anime woman with flowing midnight-navy hair catching shimmering silver-blue highlights, looking over her shoulder with clear jewel-like ice-blue eyes and softly parted glossy rose lips, wearing an off-shoulder sheer black-and-sapphire tulle gown scattered with tiny reflective rhinestones and a delicate silver crescent choker, standing on a quiet stone balcony beneath a dimly lit antique crystal chandelier, cool moonlight illuminating one side of her face and shoulder while warm golden candlelit bokeh glimmers softly in the deep indigo background, delicate sparkling dust motes and fine glass-like prism flares floating in the air, refined semi-realistic 2.5D anime painting with luminous skin gradients, fine windswept hair strands, and dramatic warm-cool contrast."
        },
        "isBuiltIn": true
      },
      {
        "id": "prism-portraits-07",
        "deckId": "prism-portraits",
        "title": "水光焦散",
        "subtitle": "晴空碎光",
        "imageUrl": "./collections/prism-portraits/07_full.webp",
        "thumbUrl": "./collections/prism-portraits/07_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 3614,
        "palette": [
          "#91BEBF",
          "#BAAA8D",
          "#F5E8D7",
          "#E7CEB0",
          "#597865"
        ],
        "ambientHex": "#597865",
        "defaultNote": "masterpiece, very aesthetic, an airy close-up portrait of a youthful anime girl with softly curled honey-ash blonde hair drifting lightly around her cheeks, wearing a delicate sheer ivory chiffon collar and translucent pearl drop earrings, leaning gently over clear sunlit shallow water with shimmering turquoise-and-gold water caustics dancing across her cheek, jawline, and neck, looking softly toward the camera with sparkling watery aquamarine eyes and a quiet gentle expression, bright afternoon sunlight backlighting her translucent hair strands into glowing halos while tiny rising water droplets catch rainbow prism sparkles in the soft-focus foreground, blurred pale cerulean sky and shimmering water reflections behind, fresh painterly semi-realistic anime illustration with luminous glassy highlights and crisp fine brushwork.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "Niji动漫风_NIJISIS_V2 (0.45)",
            "神作美学增强_masterpiecesV51 (0.40)",
            "光影亮度滑块_LightSlider (0.25)",
            "万能细节增强_Detailer (0.20)",
            "白垩光_画师si_wooupp (0.40)",
            "极光旧梦逆光光影_auroraV1.3 (1.00)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "prompt": "masterpiece, very aesthetic, an airy close-up portrait of a youthful anime girl with softly curled honey-ash blonde hair drifting lightly around her cheeks, wearing a delicate sheer ivory chiffon collar and translucent pearl drop earrings, leaning gently over clear sunlit shallow water with shimmering turquoise-and-gold water caustics dancing across her cheek, jawline, and neck, looking softly toward the camera with sparkling watery aquamarine eyes and a quiet gentle expression, bright afternoon sunlight backlighting her translucent hair strands into glowing halos while tiny rising water droplets catch rainbow prism sparkles in the soft-focus foreground, blurred pale cerulean sky and shimmering water reflections behind, fresh painterly semi-realistic anime illustration with luminous glassy highlights and crisp fine brushwork."
        },
        "isBuiltIn": true
      },
      {
        "id": "prism-portraits-08",
        "deckId": "prism-portraits",
        "title": "绯红彩窗",
        "subtitle": "哥特光束",
        "imageUrl": "./collections/prism-portraits/08_full.webp",
        "thumbUrl": "./collections/prism-portraits/08_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 3614,
        "palette": [
          "#1D1716",
          "#6F403E",
          "#3C3030",
          "#956863",
          "#E1C4B9"
        ],
        "ambientHex": "#956863",
        "defaultNote": "masterpiece, very aesthetic, a dramatic cinematic close-up portrait of a graceful anime girl with long glossy raven-black hair cascading over a high-neck sheer white Victorian lace collar and dark velvet ribbon, wearing intricate filigree silver-and-garnet drop earrings, turning her head slightly toward the light with luminous amber-gold eyes and calm poised expression, vivid shafts of ruby-red, sapphire, and warm golden sunlight streaming through tall stained-glass cathedral windows behind her, cutting cleanly across her eyes and cheekbones while backlighting fine floating strands of hair in glowing crimson and gold, shimmering dust motes drifting through the colored sunbeams against shadowed Gothic stone arches, richly textured semi-realistic anime painting with dramatic chiaroscuro, luminous jewel-like highlights, and shallow depth of field.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "Niji动漫风_NIJISIS_V2 (0.45)",
            "神作美学增强_masterpiecesV51 (0.40)",
            "光影亮度滑块_LightSlider (0.25)",
            "万能细节增强_Detailer (0.20)",
            "白垩光_画师si_wooupp (0.40)",
            "极光旧梦逆光光影_auroraV1.3 (1.00)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "prompt": "masterpiece, very aesthetic, a dramatic cinematic close-up portrait of a graceful anime girl with long glossy raven-black hair cascading over a high-neck sheer white Victorian lace collar and dark velvet ribbon, wearing intricate filigree silver-and-garnet drop earrings, turning her head slightly toward the light with luminous amber-gold eyes and calm poised expression, vivid shafts of ruby-red, sapphire, and warm golden sunlight streaming through tall stained-glass cathedral windows behind her, cutting cleanly across her eyes and cheekbones while backlighting fine floating strands of hair in glowing crimson and gold, shimmering dust motes drifting through the colored sunbeams against shadowed Gothic stone arches, richly textured semi-realistic anime painting with dramatic chiaroscuro, luminous jewel-like highlights, and shallow depth of field."
        },
        "isBuiltIn": true
      },
      {
        "id": "prism-portraits-09",
        "deckId": "prism-portraits",
        "title": "碎镜红羽",
        "subtitle": "绯红礼裙与巴洛克裂镜",
        "imageUrl": "./collections/prism-portraits/09_full.webp",
        "thumbUrl": "./collections/prism-portraits/09_thumb.webp",
        "liveVideoUrl": null,
        "width": 1664,
        "height": 1248,
        "palette": [
          "#121112",
          "#32302C",
          "#524F4B",
          "#736F6A",
          "#AA988A"
        ],
        "ambientHex": "#AA988A",
        "defaultNote": "收录于「光影人像」· 碎镜红羽，绯红礼裙与巴洛克裂镜。",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "Niji动漫风_NIJISIS_V2 (0.45)",
            "神作美学增强_masterpiecesV51 (0.40)",
            "光影亮度滑块_LightSlider (0.25)",
            "万能细节增强_Detailer (0.20)",
            "白垩光_画师si_wooupp (0.40)",
            "极光旧梦逆光光影_auroraV1.3 (1.00)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0
        },
        "isBuiltIn": true
      },
      {
        "id": "prism-portraits-10",
        "deckId": "prism-portraits",
        "title": "星钻夜宴",
        "subtitle": "午夜蓝裙与紫晶星芒",
        "imageUrl": "./collections/prism-portraits/10_full.webp",
        "thumbUrl": "./collections/prism-portraits/10_thumb.webp",
        "liveVideoUrl": null,
        "width": 1184,
        "height": 1776,
        "palette": [
          "#0F1116",
          "#2A2C34",
          "#70758D",
          "#9093AA",
          "#4F556B"
        ],
        "ambientHex": "#70758D",
        "defaultNote": "收录于「光影人像」· 星钻夜宴，午夜蓝裙与紫晶星芒。",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "Niji动漫风_NIJISIS_V2 (0.45)",
            "神作美学增强_masterpiecesV51 (0.40)",
            "光影亮度滑块_LightSlider (0.25)",
            "万能细节增强_Detailer (0.20)",
            "白垩光_画师si_wooupp (0.40)",
            "极光旧梦逆光光影_auroraV1.3 (1.00)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0
        },
        "isBuiltIn": true
      }
    ]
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
    "isBuiltIn": true,
    "items": [
      {
        "id": "lora-alchemy-01",
        "deckId": "lora-alchemy",
        "title": "白垩光厚涂",
        "subtitle": "黄金钟楼羽翼",
        "imageUrl": "./collections/lora-alchemy/01_full.webp",
        "thumbUrl": "./collections/lora-alchemy/01_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 2730,
        "palette": [
          "#444131",
          "#78694D",
          "#C9BAA2",
          "#8C8066",
          "#AB9778"
        ],
        "ambientHex": "#8C8066",
        "defaultNote": "A breathtaking painterly fantasy illustration of a delicate young anime woman with flowing sunlit pale-gold hair standing high inside an antique gilded clock tower, large translucent glowing feathered wings unfolding softly behind her shoulders, wearing an intricate ivory and burnished-gold corset gown with sheer billowing sleeves, turning her face gently toward the viewer with luminous amber eyes, immense golden sunlight streaming through giant ornate clockface glass behind her casting dramatic chalky white rim light, floating golden dust motes, and lush textured oil-like brushwork with crisp metallic highlights.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "白垩光_画师z3zz4 (0.60)",
            "白垩光_初音御用Rella (0.40)",
            "白垩光_KREA_MI (0.50)",
            "白垩光_白艺术光影_light (0.35)",
            "白垩光_厚涂WLOP (0.25)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "seed": 764572629251539,
          "prompt": "A breathtaking painterly fantasy illustration of a delicate young anime woman with flowing sunlit pale-gold hair standing high inside an antique gilded clock tower, large translucent glowing feathered wings unfolding softly behind her shoulders, wearing an intricate ivory and burnished-gold corset gown with sheer billowing sleeves, turning her face gently toward the viewer with luminous amber eyes, immense golden sunlight streaming through giant ornate clockface glass behind her casting dramatic chalky white rim light, floating golden dust motes, and lush textured oil-like brushwork with crisp metallic highlights."
        },
        "isBuiltIn": true
      },
      {
        "id": "lora-alchemy-02",
        "deckId": "lora-alchemy",
        "title": "白垩光厚涂",
        "subtitle": "碎镜白蔷薇",
        "imageUrl": "./collections/lora-alchemy/02_full.webp",
        "thumbUrl": "./collections/lora-alchemy/02_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 2730,
        "palette": [
          "#3B484B",
          "#A8AAB0",
          "#6B7578",
          "#888C8D",
          "#1E2324"
        ],
        "ambientHex": "#888C8D",
        "defaultNote": "An exquisite atmospheric painterly anime illustration of a melancholic aristocratic silver-haired maiden surrounded by floating shards of antique silver mirrors and blooming pure-white roses, wearing a delicate layered white-and-slate gothic lace dress with flowing silk ribbons, looking softly toward the viewer with glassy pale-blue eyes, luminous misty chalk-white backlight illuminating her tousled hair edges and translucent flower petals against a shadowed cathedral hall, rich expressive semi-impasto brushstrokes, pearlescent highlights, and poetic theatrical composition.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "白垩光_画师z3zz4 (0.60)",
            "白垩光_初音御用Rella (0.40)",
            "白垩光_KREA_MI (0.50)",
            "白垩光_白艺术光影_light (0.35)",
            "白垩光_厚涂WLOP (0.25)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "seed": 207034193161177,
          "prompt": "An exquisite atmospheric painterly anime illustration of a melancholic aristocratic silver-haired maiden surrounded by floating shards of antique silver mirrors and blooming pure-white roses, wearing a delicate layered white-and-slate gothic lace dress with flowing silk ribbons, looking softly toward the viewer with glassy pale-blue eyes, luminous misty chalk-white backlight illuminating her tousled hair edges and translucent flower petals against a shadowed cathedral hall, rich expressive semi-impasto brushstrokes, pearlescent highlights, and poetic theatrical composition."
        },
        "isBuiltIn": true
      },
      {
        "id": "lora-alchemy-03",
        "deckId": "lora-alchemy",
        "title": "Lumen电影逆光",
        "subtitle": "夏末电车海风",
        "imageUrl": "./collections/lora-alchemy/03_full.webp",
        "thumbUrl": "./collections/lora-alchemy/03_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 2730,
        "palette": [
          "#A4A0A2",
          "#232424",
          "#343A3A",
          "#A88170",
          "#6F7A83"
        ],
        "ambientHex": "#A88170",
        "defaultNote": "masterpiece, very aesthetic, Anime illustration. A nostalgic cinematic medium close-up of a Japanese high-school anime girl with silky chestnut hair leaning gently beside an open coastal train window in late summer, sea breeze blowing crisp strands of hair across her smiling cheek, wearing a crisp white summer sailor blouse with a navy ribbon, looking softly toward the viewer with sparkling sunlit hazel eyes, intense warm late-afternoon sunlight pouring through the train window illuminating her hair in a glowing golden halo and casting crisp slatted window shadows across the seat while sparkling blue ocean waves blur brightly outside, shallow depth of field and vivid anime cinema lighting.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "半写实逆光_LumenV1.1 (0.75)",
            "Kieed画师风_kieedV2 (0.55)",
            "神作美学增强_masterpiecesV51 (0.40)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "seed": 599330511720164,
          "prompt": "masterpiece, very aesthetic, Anime illustration. A nostalgic cinematic medium close-up of a Japanese high-school anime girl with silky chestnut hair leaning gently beside an open coastal train window in late summer, sea breeze blowing crisp strands of hair across her smiling cheek, wearing a crisp white summer sailor blouse with a navy ribbon, looking softly toward the viewer with sparkling sunlit hazel eyes, intense warm late-afternoon sunlight pouring through the train window illuminating her hair in a glowing golden halo and casting crisp slatted window shadows across the seat while sparkling blue ocean waves blur brightly outside, shallow depth of field and vivid anime cinema lighting."
        },
        "isBuiltIn": true
      },
      {
        "id": "lora-alchemy-04",
        "deckId": "lora-alchemy",
        "title": "Lumen电影逆光",
        "subtitle": "书页斜阳图书馆",
        "imageUrl": "./collections/lora-alchemy/04_full.webp",
        "thumbUrl": "./collections/lora-alchemy/04_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 2730,
        "palette": [
          "#998973",
          "#2D2B28",
          "#83715C",
          "#373C3D",
          "#CCBCA4"
        ],
        "ambientHex": "#998973",
        "defaultNote": "masterpiece, very aesthetic, Anime illustration. A magical serene medium portrait of a slender anime girl with long wavy dark-blue hair standing in a grand sunlit antique library, delicate pages and glowing dust motes drifting softly through the air around her, wearing an ivory ruffled blouse and vintage dark-emerald vest, looking up gently toward the viewer with clear luminous turquoise eyes, towering arched windows behind her pouring diagonal beams of warm golden-hour sunlight through swaying tree leaves outside, casting crisp dappled leaf shadows across her face, books, and wooden shelves with rich warm-cool filmic contrast.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "半写实逆光_LumenV1.1 (0.75)",
            "Kieed画师风_kieedV2 (0.55)",
            "神作美学增强_masterpiecesV51 (0.40)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "seed": 982708599953835,
          "prompt": "masterpiece, very aesthetic, Anime illustration. A magical serene medium portrait of a slender anime girl with long wavy dark-blue hair standing in a grand sunlit antique library, delicate pages and glowing dust motes drifting softly through the air around her, wearing an ivory ruffled blouse and vintage dark-emerald vest, looking up gently toward the viewer with clear luminous turquoise eyes, towering arched windows behind her pouring diagonal beams of warm golden-hour sunlight through swaying tree leaves outside, casting crisp dappled leaf shadows across her face, books, and wooden shelves with rich warm-cool filmic contrast."
        },
        "isBuiltIn": true
      },
      {
        "id": "lora-alchemy-05",
        "deckId": "lora-alchemy",
        "title": "MJ胶片柔梦",
        "subtitle": "东京雨夜透明伞",
        "imageUrl": "./collections/lora-alchemy/05_full.webp",
        "thumbUrl": "./collections/lora-alchemy/05_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 2730,
        "palette": [
          "#646D71",
          "#4D4941",
          "#CFC4BB",
          "#1B2519",
          "#2D352E"
        ],
        "ambientHex": "#646D71",
        "defaultNote": "masterpiece, very aesthetic, vifilm, film grain, a romantic cinematic 2.5D anime film still of a beautiful young woman with windblown dark-brown hair holding a rain-beaded clear vinyl umbrella on a neon-lit Tokyo street at night, turning back over her shoulder toward the camera with glistening dark eyes and gentle parted lips, wearing a cozy cream trench coat and soft knit scarf, vibrant blurred magenta, cyan, and warm amber neon signage reflecting across wet raindrops on the umbrella and her face, subtle natural silver-halide film grain, soft optical halation glow, creamy shallow depth of field, and nostalgic Wong Kar-wai cinema mood.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "光影柔梦25D_Lumia (0.70)",
            "MJ影视柔光_CcMJ (0.60)",
            "电影胶片_TJFilmStyle (0.55)",
            "神作美学增强_masterpiecesV51 (0.40)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "seed": 432449731683784,
          "prompt": "masterpiece, very aesthetic, vifilm, film grain, a romantic cinematic 2.5D anime film still of a beautiful young woman with windblown dark-brown hair holding a rain-beaded clear vinyl umbrella on a neon-lit Tokyo street at night, turning back over her shoulder toward the camera with glistening dark eyes and gentle parted lips, wearing a cozy cream trench coat and soft knit scarf, vibrant blurred magenta, cyan, and warm amber neon signage reflecting across wet raindrops on the umbrella and her face, subtle natural silver-halide film grain, soft optical halation glow, creamy shallow depth of field, and nostalgic Wong Kar-wai cinema mood."
        },
        "isBuiltIn": true
      },
      {
        "id": "lora-alchemy-06",
        "deckId": "lora-alchemy",
        "title": "MJ胶片柔梦",
        "subtitle": "天台夕阳白衬衫",
        "imageUrl": "./collections/lora-alchemy/06_full.webp",
        "thumbUrl": "./collections/lora-alchemy/06_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 2730,
        "palette": [
          "#8C8E9F",
          "#49473E",
          "#DAAEA4",
          "#F6CEBA",
          "#293127"
        ],
        "ambientHex": "#8C8E9F",
        "defaultNote": "masterpiece, very aesthetic, vifilm, film grain, a nostalgic cinematic 2.5D anime film portrait of a graceful young woman with flowing sunlit black hair standing on a quiet school rooftop at golden-hour dusk, warm evening breeze lifting her oversized sheer white cotton shirt and loose hair strands, looking calmly toward the camera with warm luminous brown eyes against a vast glowing peach-orange and twilight-violet sky, delicate sunset rim light glowing along her silhouette and hair edges with dreamy lens flare halation, subtle authentic 35mm film grain, creamy bokeh, and tender bittersweet summer atmosphere.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "光影柔梦25D_Lumia (0.70)",
            "MJ影视柔光_CcMJ (0.60)",
            "电影胶片_TJFilmStyle (0.55)",
            "神作美学增强_masterpiecesV51 (0.40)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "seed": 826425017022459,
          "prompt": "masterpiece, very aesthetic, vifilm, film grain, a nostalgic cinematic 2.5D anime film portrait of a graceful young woman with flowing sunlit black hair standing on a quiet school rooftop at golden-hour dusk, warm evening breeze lifting her oversized sheer white cotton shirt and loose hair strands, looking calmly toward the camera with warm luminous brown eyes against a vast glowing peach-orange and twilight-violet sky, delicate sunset rim light glowing along her silhouette and hair edges with dreamy lens flare halation, subtle authentic 35mm film grain, creamy bokeh, and tender bittersweet summer atmosphere."
        },
        "isBuiltIn": true
      },
      {
        "id": "lora-alchemy-07",
        "deckId": "lora-alchemy",
        "title": "破壁实景融合",
        "subtitle": "涩谷霓虹雨夜",
        "imageUrl": "./collections/lora-alchemy/07_full.webp",
        "thumbUrl": "./collections/lora-alchemy/07_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 2730,
        "palette": [
          "#9894A9",
          "#5F6F86",
          "#24323D",
          "#3B4555",
          "#10161C"
        ],
        "ambientHex": "#5F6F86",
        "defaultNote": "Kani2reR, masterpiece, very aesthetic, solo, depth of field, blurry background, bokeh, photorealistic background, an eye-catching anime girl with shimmering silver-lilac twin-braided hair and jewel-like violet eyes wearing a stylish futuristic white cropped techwear jacket and glowing crystal headphones, standing casually on a hyper-realistic rain-slicked Shibuya crossing at night, looking playfully toward the camera, sharp real-world neon reflections and glittering prismatic rainbow sparkles catching on her hair and translucent umbrella while realistic Tokyo traffic lights and billboards melt into rich cinematic bokeh behind her.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "二次元实景融合_AnimeInReal (0.75)",
            "极光旧梦逆光光影_auroraV1.3 (0.55)",
            "霓虹晶体动漫_NeonCrystalArt (0.35)",
            "神作美学增强_masterpiecesV51 (0.40)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "seed": 878212726806350,
          "prompt": "Kani2reR, masterpiece, very aesthetic, solo, depth of field, blurry background, bokeh, photorealistic background, an eye-catching anime girl with shimmering silver-lilac twin-braided hair and jewel-like violet eyes wearing a stylish futuristic white cropped techwear jacket and glowing crystal headphones, standing casually on a hyper-realistic rain-slicked Shibuya crossing at night, looking playfully toward the camera, sharp real-world neon reflections and glittering prismatic rainbow sparkles catching on her hair and translucent umbrella while realistic Tokyo traffic lights and billboards melt into rich cinematic bokeh behind her."
        },
        "isBuiltIn": true
      },
      {
        "id": "lora-alchemy-08",
        "deckId": "lora-alchemy",
        "title": "破壁实景融合",
        "subtitle": "落日海礁水母",
        "imageUrl": "./collections/lora-alchemy/08_full.webp",
        "thumbUrl": "./collections/lora-alchemy/08_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 2730,
        "palette": [
          "#EAD0D6",
          "#7891AB",
          "#111B21",
          "#212A32",
          "#ACC4D9"
        ],
        "ambientHex": "#7891AB",
        "defaultNote": "Kani2reR, masterpiece, very aesthetic, solo, depth of field, blurry background, bokeh, photorealistic background, a luminous anime maiden with flowing pale-aqua hair and crystal-clear turquoise eyes wearing a fluttering white summer sundress, standing barefoot on realistic wet dark coastal rocks at twilight low tide, reaching softly toward glowing translucent bioluminescent crystal jellyfish floating above the real ocean waves, real golden-pink sunset sky and crashing sea spray rendered in photographic depth behind her while dazzling prism sparkles and sunset rim light tie her cleanly into the scene.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "二次元实景融合_AnimeInReal (0.75)",
            "极光旧梦逆光光影_auroraV1.3 (0.55)",
            "霓虹晶体动漫_NeonCrystalArt (0.35)",
            "神作美学增强_masterpiecesV51 (0.40)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "seed": 482443299779206,
          "prompt": "Kani2reR, masterpiece, very aesthetic, solo, depth of field, blurry background, bokeh, photorealistic background, a luminous anime maiden with flowing pale-aqua hair and crystal-clear turquoise eyes wearing a fluttering white summer sundress, standing barefoot on realistic wet dark coastal rocks at twilight low tide, reaching softly toward glowing translucent bioluminescent crystal jellyfish floating above the real ocean waves, real golden-pink sunset sky and crashing sea spray rendered in photographic depth behind her while dazzling prism sparkles and sunset rim light tie her cleanly into the scene."
        },
        "isBuiltIn": true
      },
      {
        "id": "lora-alchemy-09",
        "deckId": "lora-alchemy",
        "title": "和纸水彩薄雾",
        "subtitle": "紫藤花瀑少女",
        "imageUrl": "./collections/lora-alchemy/09_full.webp",
        "thumbUrl": "./collections/lora-alchemy/09_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 2730,
        "palette": [
          "#E8E6E3",
          "#B4ABBB",
          "#BFC1C9",
          "#9084A3",
          "#786E64"
        ],
        "ambientHex": "#9084A3",
        "defaultNote": "An ethereal translucent Japanese washi-paper watercolor illustration of a delicate young anime girl with flowing misty-lavender hair standing beneath cascading curtains of blooming wisteria flowers in soft morning fog, wearing a sheer pale-ivory summer kimono with silver-blue floral motifs, gently tilting her face toward the viewer with clear wistful violet eyes, delicate wet-on-wet pigment blooms, soft bleeding watercolor edges, shimmering pale sunbeams filtering through misty petals and floating water droplets, subtle white paper texture, misty anime cinematic style.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "唯美通透水彩_Iwano (0.75)",
            "薄雾电影动漫_MistyAnime (0.75)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "seed": 32220735330426,
          "prompt": "An ethereal translucent Japanese washi-paper watercolor illustration of a delicate young anime girl with flowing misty-lavender hair standing beneath cascading curtains of blooming wisteria flowers in soft morning fog, wearing a sheer pale-ivory summer kimono with silver-blue floral motifs, gently tilting her face toward the viewer with clear wistful violet eyes, delicate wet-on-wet pigment blooms, soft bleeding watercolor edges, shimmering pale sunbeams filtering through misty petals and floating water droplets, subtle white paper texture, misty anime cinematic style."
        },
        "isBuiltIn": true
      },
      {
        "id": "lora-alchemy-10",
        "deckId": "lora-alchemy",
        "title": "和纸水彩薄雾",
        "subtitle": "星夜莲灯锦鲤",
        "imageUrl": "./collections/lora-alchemy/10_full.webp",
        "thumbUrl": "./collections/lora-alchemy/10_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 2730,
        "palette": [
          "#9AABBF",
          "#CBCAC7",
          "#40567F",
          "#5F7A97",
          "#E5E2CD"
        ],
        "ambientHex": "#5F7A97",
        "defaultNote": "A poetic dreamlike translucent watercolor painting of a serene young anime girl with flowing ink-blue hair seated beside a misty lotus pond under a starry indigo night sky, glowing translucent golden-orange koi fish gliding gracefully through floating mist and shimmering water lilies around her, holding a warm glowing paper lotus lantern illuminating her gentle smiling face and flowing sheer sleeves, soft wet watercolor wash gradients, delicate sparkling gold-leaf paint splatters, luminous atmospheric depth, misty anime cinematic style.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "唯美通透水彩_Iwano (0.75)",
            "薄雾电影动漫_MistyAnime (0.75)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "seed": 919575847038873,
          "prompt": "A poetic dreamlike translucent watercolor painting of a serene young anime girl with flowing ink-blue hair seated beside a misty lotus pond under a starry indigo night sky, glowing translucent golden-orange koi fish gliding gracefully through floating mist and shimmering water lilies around her, holding a warm glowing paper lotus lantern illuminating her gentle smiling face and flowing sheer sleeves, soft wet watercolor wash gradients, delicate sparkling gold-leaf paint splatters, luminous atmospheric depth, misty anime cinematic style."
        },
        "isBuiltIn": true
      },
      {
        "id": "lora-alchemy-11",
        "deckId": "lora-alchemy",
        "title": "复古旧动漫",
        "subtitle": "90年代紫调磁带",
        "imageUrl": "./collections/lora-alchemy/11_full.webp",
        "thumbUrl": "./collections/lora-alchemy/11_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 2730,
        "palette": [
          "#3C2867",
          "#A87F9F",
          "#EABBBC",
          "#1F1429",
          "#5E4579"
        ],
        "ambientHex": "#3C2867",
        "defaultNote": "An iconic 1990s cel-shaded anime close-up portrait of a stylish young woman with fluffy voluminous dark-indigo bob hair wearing vintage silver over-ear headphones and a pastel-lavender oversized varsity jacket, leaning against a twilight city balcony railing overlooking glowing violet-and-pink retro Tokyo skyscrapers, looking coolly toward the viewer with expressive retro anime eyes, crisp hand-inked linework, dreamy pastel purple and magenta cel shading, sparkling 80s starburst lens glints on her earrings and city lights, soft analog VHS bloom, purple retro anime style.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "紫调复古旧动漫retroanime (0.90)",
            "霓虹晶体动漫_NeonCrystalArt (0.35)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "seed": 894792275818251,
          "prompt": "An iconic 1990s cel-shaded anime close-up portrait of a stylish young woman with fluffy voluminous dark-indigo bob hair wearing vintage silver over-ear headphones and a pastel-lavender oversized varsity jacket, leaning against a twilight city balcony railing overlooking glowing violet-and-pink retro Tokyo skyscrapers, looking coolly toward the viewer with expressive retro anime eyes, crisp hand-inked linework, dreamy pastel purple and magenta cel shading, sparkling 80s starburst lens glints on her earrings and city lights, soft analog VHS bloom, purple retro anime style."
        },
        "isBuiltIn": true
      },
      {
        "id": "lora-alchemy-12",
        "deckId": "lora-alchemy",
        "title": "复古旧动漫",
        "subtitle": "霓虹汽水咖啡馆",
        "imageUrl": "./collections/lora-alchemy/12_full.webp",
        "thumbUrl": "./collections/lora-alchemy/12_thumb.webp",
        "liveVideoUrl": null,
        "width": 2048,
        "height": 2730,
        "palette": [
          "#64427B",
          "#EAC5B1",
          "#2B1122",
          "#A95376",
          "#492356"
        ],
        "ambientHex": "#A95376",
        "defaultNote": "A charming nostalgic 1990s cel-shaded anime portrait of a cheerful young woman with glossy chestnut wavy hair and pearl hairclips sitting beside a neon-lit retro diner window at dusk, resting her chin lightly on one hand next to a tall sparkling violet-blue cream soda glass with a cherry and striped straw, looking warmly toward the viewer with bright vintage anime eyes, glowing neon pink and violet window reflections glinting across the glass and hair highlights, crisp classic anime cel shadows, delicate sparkle flares, purple retro anime style.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "紫调复古旧动漫retroanime (0.90)",
            "霓虹晶体动漫_NeonCrystalArt (0.35)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "seed": 437717387379952,
          "prompt": "A charming nostalgic 1990s cel-shaded anime portrait of a cheerful young woman with glossy chestnut wavy hair and pearl hairclips sitting beside a neon-lit retro diner window at dusk, resting her chin lightly on one hand next to a tall sparkling violet-blue cream soda glass with a cherry and striped straw, looking warmly toward the viewer with bright vintage anime eyes, glowing neon pink and violet window reflections glinting across the glass and hair highlights, crisp classic anime cel shadows, delicate sparkle flares, purple retro anime style."
        },
        "isBuiltIn": true
      }
    ]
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
    "isBuiltIn": true,
    "items": [
      {
        "id": "oil-wallpapers-01",
        "deckId": "oil-wallpapers",
        "title": "极光雪原上的孤灯铁道",
        "subtitle": "冬夜 16:9 厚涂风景壁纸",
        "imageUrl": "./collections/oil-wallpapers/01_full.webp",
        "thumbUrl": "./collections/oil-wallpapers/01_thumb.webp",
        "liveVideoUrl": null,
        "width": 3614,
        "height": 2048,
        "palette": [
          "#244C64",
          "#162533",
          "#6A7277",
          "#A3A793",
          "#786E64"
        ],
        "ambientHex": "#244C64",
        "defaultNote": "masterpiece, very aesthetic, an expansive widescreen impasto oil painting desktop wallpaper with thick expressive palette-knife brushstrokes and rich visible canvas texture, a vast quiet snow-dusted twilight valley and a gentle curving single-track railway receding toward a distant stone viaduct where a tiny warm-lit train glides across the horizon, an immense sweeping night sky painted in bold swirling impasto strokes of deep Prussian blue, luminous emerald-mint, turquoise, and hints of soft rose-gold aurora ribbons glowing above textured twilight clouds, in the far lower-left foreground beside a weathered vintage station lantern casting a warm amber pool of light onto the snow, a very small lone anime girl in a dark winter coat and fluttering scarf seen completely from behind (tiny figure in the grand landscape, no face visible) gazing peacefully toward the glowing aurora horizon, generous open painterly sky and snowfield with calm visual balance, rich warm-amber and cool-teal color harmony, museum-quality anime oil painting landscape.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "白垩光_厚涂WLOP (0.45)",
            "白垩光_KREA_MI (0.50)",
            "极光旧梦逆光光影_auroraV1.3 (0.60)",
            "神作美学增强_masterpiecesV51 (0.40)",
            "万能细节增强_Detailer (0.25)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "prompt": "masterpiece, very aesthetic, an expansive widescreen impasto oil painting desktop wallpaper with thick expressive palette-knife brushstrokes and rich visible canvas texture, a vast quiet snow-dusted twilight valley and a gentle curving single-track railway receding toward a distant stone viaduct where a tiny warm-lit train glides across the horizon, an immense sweeping night sky painted in bold swirling impasto strokes of deep Prussian blue, luminous emerald-mint, turquoise, and hints of soft rose-gold aurora ribbons glowing above textured twilight clouds, in the far lower-left foreground beside a weathered vintage station lantern casting a warm amber pool of light onto the snow, a very small lone anime girl in a dark winter coat and fluttering scarf seen completely from behind (tiny figure in the grand landscape, no face visible) gazing peacefully toward the glowing aurora horizon, generous open painterly sky and snowfield with calm visual balance, rich warm-amber and cool-teal color harmony, museum-quality anime oil painting landscape."
        },
        "isBuiltIn": true
      },
      {
        "id": "oil-wallpapers-02",
        "deckId": "oil-wallpapers",
        "title": "云海花丘与白风车",
        "subtitle": "晴空 16:9 厚涂风景壁纸",
        "imageUrl": "./collections/oil-wallpapers/02_full.webp",
        "thumbUrl": "./collections/oil-wallpapers/02_thumb.webp",
        "liveVideoUrl": null,
        "width": 3614,
        "height": 2048,
        "palette": [
          "#629FB0",
          "#E8D3AD",
          "#A79F89",
          "#222B22",
          "#417C91"
        ],
        "ambientHex": "#417C91",
        "defaultNote": "masterpiece, very aesthetic, an expansive widescreen impasto oil painting desktop wallpaper with bold thick palette-knife brushwork and luminous painterly color blocks, a breezy sunlit high-altitude meadow hillside blanketed in expressive strokes of wild lavender, golden sunflowers, and wind-swept emerald grass overlooking an endless breathtaking sea of billowing cream, cerulean, and butter-yellow cumulus clouds, a rustic weathered stone windmill turning quietly on a far grassy ridge with tiny distant white birds soaring across a vast clear azure and pastel-peach afternoon sky, tucked cleanly in the lower-right corner sitting on a mossy stone ledge seen completely from behind (small delicate figure in the grand landscape, no face visible), a lone anime girl in a fluttering white sundress and straw hat with a flowing ribbon watching the sunlit sea of clouds, crisp radiant daylight, airy open painterly composition with rich vibrant impasto oil texture and serene uplifting atmosphere.",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "白垩光_厚涂WLOP (0.45)",
            "白垩光_KREA_MI (0.50)",
            "极光旧梦逆光光影_auroraV1.3 (0.60)",
            "神作美学增强_masterpiecesV51 (0.40)",
            "万能细节增强_Detailer (0.25)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0,
          "prompt": "masterpiece, very aesthetic, an expansive widescreen impasto oil painting desktop wallpaper with bold thick palette-knife brushwork and luminous painterly color blocks, a breezy sunlit high-altitude meadow hillside blanketed in expressive strokes of wild lavender, golden sunflowers, and wind-swept emerald grass overlooking an endless breathtaking sea of billowing cream, cerulean, and butter-yellow cumulus clouds, a rustic weathered stone windmill turning quietly on a far grassy ridge with tiny distant white birds soaring across a vast clear azure and pastel-peach afternoon sky, tucked cleanly in the lower-right corner sitting on a mossy stone ledge seen completely from behind (small delicate figure in the grand landscape, no face visible), a lone anime girl in a fluttering white sundress and straw hat with a flowing ribbon watching the sunlit sea of clouds, crisp radiant daylight, airy open painterly composition with rich vibrant impasto oil texture and serene uplifting atmosphere."
        },
        "isBuiltIn": true
      }
    ]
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
    "isBuiltIn": true,
    "items": [
      {
        "id": "miku-collection-01",
        "deckId": "miku-collection",
        "title": "暗夜黑金超跑",
        "subtitle": "雨夜霓虹侧身透视",
        "imageUrl": "./collections/miku-collection/01_full.webp",
        "thumbUrl": "./collections/miku-collection/01_thumb.webp",
        "liveVideoUrl": null,
        "width": 1100,
        "height": 805,
        "palette": [
          "#7D8785",
          "#345058",
          "#090D0D",
          "#2F2D2C",
          "#C3C3B4"
        ],
        "ambientHex": "#345058",
        "defaultNote": "收录于「初音与超跑」· 暗夜黑金超跑，雨夜霓虹侧身透视。",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "白垩光_初音御用Rella (0.45)",
            "白垩光_画师z3zz4 (0.55)",
            "极光旧梦_auroraV1.3 (0.55)",
            "霓虹晶体动漫_NeonCrystalArt (0.40)",
            "万能细节_Detailer (0.35)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0
        },
        "isBuiltIn": true
      },
      {
        "id": "miku-collection-02",
        "deckId": "miku-collection",
        "title": "薄荷绿晴空超跑",
        "subtitle": "浅色系清透光影",
        "imageUrl": "./collections/miku-collection/02_full.webp",
        "thumbUrl": "./collections/miku-collection/02_thumb.webp",
        "liveVideoUrl": null,
        "width": 1664,
        "height": 1248,
        "palette": [
          "#E4F0EC",
          "#779A97",
          "#A8C6BE",
          "#5A6362",
          "#B4DDDD"
        ],
        "ambientHex": "#779A97",
        "defaultNote": "收录于「初音与超跑」· 薄荷绿晴空超跑，浅色系清透光影。",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "白垩光_初音御用Rella (0.45)",
            "白垩光_画师z3zz4 (0.55)",
            "极光旧梦_auroraV1.3 (0.55)",
            "霓虹晶体动漫_NeonCrystalArt (0.40)",
            "万能细节_Detailer (0.35)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0
        },
        "isBuiltIn": true
      },
      {
        "id": "miku-collection-03",
        "deckId": "miku-collection",
        "title": "白垩虹光超跑",
        "subtitle": "珠光车身与彩虹晕光",
        "imageUrl": "./collections/miku-collection/03_full.webp",
        "thumbUrl": "./collections/miku-collection/03_thumb.webp",
        "liveVideoUrl": null,
        "width": 1664,
        "height": 1248,
        "palette": [
          "#D5D4D5",
          "#6A919A",
          "#5C6E6D",
          "#9CBABF",
          "#E5EEE9"
        ],
        "ambientHex": "#6A919A",
        "defaultNote": "收录于「初音与超跑」· 白垩虹光超跑，珠光车身与彩虹晕光。",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "白垩光_初音御用Rella (0.45)",
            "白垩光_画师z3zz4 (0.55)",
            "极光旧梦_auroraV1.3 (0.55)",
            "霓虹晶体动漫_NeonCrystalArt (0.40)",
            "万能细节_Detailer (0.35)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0
        },
        "isBuiltIn": true
      },
      {
        "id": "miku-collection-04",
        "deckId": "miku-collection",
        "title": "海风白绿超跑",
        "subtitle": "海岸公路逆光构图",
        "imageUrl": "./collections/miku-collection/04_full.webp",
        "thumbUrl": "./collections/miku-collection/04_thumb.webp",
        "liveVideoUrl": null,
        "width": 1066,
        "height": 813,
        "palette": [
          "#97BAB8",
          "#CDCDC2",
          "#4D5D54",
          "#E4E7DF",
          "#6F8D83"
        ],
        "ambientHex": "#6F8D83",
        "defaultNote": "收录于「初音与超跑」· 海风白绿超跑，海岸公路逆光构图。",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "白垩光_初音御用Rella (0.45)",
            "白垩光_画师z3zz4 (0.55)",
            "极光旧梦_auroraV1.3 (0.55)",
            "霓虹晶体动漫_NeonCrystalArt (0.40)",
            "万能细节_Detailer (0.35)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0
        },
        "isBuiltIn": true
      },
      {
        "id": "miku-collection-05",
        "deckId": "miku-collection",
        "title": "手握棱镜的初音",
        "subtitle": "近景碎光星瞳特写",
        "imageUrl": "./collections/miku-collection/05_full.webp",
        "thumbUrl": "./collections/miku-collection/05_thumb.webp",
        "liveVideoUrl": null,
        "width": 1664,
        "height": 1248,
        "palette": [
          "#49838E",
          "#ECF1F2",
          "#D9C3BE",
          "#2B4F59",
          "#928685"
        ],
        "ambientHex": "#49838E",
        "defaultNote": "收录于「初音与超跑」· 手握棱镜的初音，近景碎光星瞳特写。",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "白垩光_初音御用Rella (0.45)",
            "白垩光_画师z3zz4 (0.55)",
            "极光旧梦_auroraV1.3 (0.55)",
            "霓虹晶体动漫_NeonCrystalArt (0.40)",
            "万能细节_Detailer (0.35)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0
        },
        "isBuiltIn": true
      },
      {
        "id": "miku-collection-07",
        "deckId": "miku-collection",
        "title": "星轨零重力",
        "subtitle": "地球轨道与碎钻棱镜",
        "imageUrl": "./collections/miku-collection/07_full.webp",
        "thumbUrl": "./collections/miku-collection/07_thumb.webp",
        "liveVideoUrl": null,
        "width": 1664,
        "height": 1248,
        "palette": [
          "#0F1113",
          "#2B3033",
          "#324A4F",
          "#516A70",
          "#8D8E90"
        ],
        "ambientHex": "#516A70",
        "defaultNote": "收录于「初音与超跑」· 星轨零重力，地球轨道与碎钻棱镜。",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "白垩光_初音御用Rella (0.45)",
            "白垩光_画师z3zz4 (0.55)",
            "极光旧梦_auroraV1.3 (0.55)",
            "霓虹晶体动漫_NeonCrystalArt (0.40)",
            "万能细节_Detailer (0.35)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0
        },
        "isBuiltIn": true
      },
      {
        "id": "miku-collection-08",
        "deckId": "miku-collection",
        "title": "虹晶凝望",
        "subtitle": "彩光棱镜近景特写",
        "imageUrl": "./collections/miku-collection/08_full.webp",
        "thumbUrl": "./collections/miku-collection/08_thumb.webp",
        "liveVideoUrl": null,
        "width": 1664,
        "height": 1248,
        "palette": [
          "#1A272A",
          "#334B4F",
          "#4D696D",
          "#F6F2F0",
          "#708C8E"
        ],
        "ambientHex": "#708C8E",
        "defaultNote": "收录于「初音与超跑」· 虹晶凝望，彩光棱镜近景特写。",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "白垩光_初音御用Rella (0.45)",
            "白垩光_画师z3zz4 (0.55)",
            "极光旧梦_auroraV1.3 (0.55)",
            "霓虹晶体动漫_NeonCrystalArt (0.40)",
            "万能细节_Detailer (0.35)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0
        },
        "isBuiltIn": true
      },
      {
        "id": "miku-collection-09",
        "deckId": "miku-collection",
        "title": "东京雨夜",
        "subtitle": "天桥透明伞与霓虹虚化",
        "imageUrl": "./collections/miku-collection/09_full.webp",
        "thumbUrl": "./collections/miku-collection/09_thumb.webp",
        "liveVideoUrl": null,
        "width": 1536,
        "height": 1024,
        "palette": [
          "#0C1214",
          "#18272D",
          "#314853",
          "#53748A",
          "#7191A8"
        ],
        "ambientHex": "#7191A8",
        "defaultNote": "收录于「初音与超跑」· 东京雨夜，天桥透明伞与霓虹虚化。",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "白垩光_初音御用Rella (0.45)",
            "白垩光_画师z3zz4 (0.55)",
            "极光旧梦_auroraV1.3 (0.55)",
            "霓虹晶体动漫_NeonCrystalArt (0.40)",
            "万能细节_Detailer (0.35)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0
        },
        "isBuiltIn": true
      },
      {
        "id": "miku-collection-10",
        "deckId": "miku-collection",
        "title": "温室蝶语",
        "subtitle": "玻璃花房与午后浅光",
        "imageUrl": "./collections/miku-collection/10_full.webp",
        "thumbUrl": "./collections/miku-collection/10_thumb.webp",
        "liveVideoUrl": null,
        "width": 1776,
        "height": 1184,
        "palette": [
          "#8E978B",
          "#AEB4AC",
          "#758675",
          "#48584D",
          "#D0D1CD"
        ],
        "ambientHex": "#758675",
        "defaultNote": "收录于「初音与超跑」· 温室蝶语，玻璃花房与午后浅光。",
        "recipe": {
          "model": "krea2_turbo_bf16.safetensors",
          "loras": [
            "白垩光_初音御用Rella (0.45)",
            "白垩光_画师z3zz4 (0.55)",
            "极光旧梦_auroraV1.3 (0.55)",
            "霓虹晶体动漫_NeonCrystalArt (0.40)",
            "万能细节_Detailer (0.35)"
          ],
          "sampler": "exponential/ddim · bong_tangent",
          "steps": 10,
          "cfg": 1.0
        },
        "isBuiltIn": true
      }
    ]
  }
]
