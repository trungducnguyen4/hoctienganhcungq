import json
import os
import zipfile
from pathlib import Path
from PIL import Image

ROOT = Path(r"c:\Users\Trung Duc\Downloads\hoctienganhcungq")
IMAGES_DIR = ROOT / "public" / "images"
VOCAB_SRC = ROOT / "src" / "data" / "vocabData.json"
VOCAB_PUB = ROOT / "public" / "vocab.json"
MANIFEST_PATH = IMAGES_DIR / "manifest.json"

UNIT_FOLDERS = {
    "UNIT 1": Path(r"D:\fresher\unit1-images"),
    "UNIT 2": Path(r"D:\fresher\Unit2-images"),
    "UNIT 3": Path(r"D:\fresher\Unit3-images"),
    "UNIT 4": Path(r"D:\fresher\Unit4-images"),
    "UNIT 5": Path(r"D:\fresher\Unit5-images"),
    "UNIT 6": Path(r"D:\fresher\Unit6-images"),
}

FP_SIZE = (32, 18)


def fingerprint(img: Image.Image):
    small = img.convert("RGB").resize(FP_SIZE, Image.Resampling.BILINEAR)
    return list(small.getdata())


def mse(fp1, fp2):
    total = 0.0
    for (r1, g1, b1), (r2, g2, b2) in zip(fp1, fp2):
        dr = r1 - r2
        dg = g1 - g2
        db = b1 - b2
        total += dr * dr + dg * dg + db * db
    return total / (len(fp1) * 3)


def main():
    items = json.loads(VOCAB_SRC.read_text(encoding="utf-8"))
    manifest = {"generatedAt": None, "images": {}}

    # Also check if Downloads\COB_2_Unit1_with_images.xlsx has larger Unit 1 images
    u1_xlsx = Path(r"C:\Users\Trung Duc\Downloads\COB_2_Unit1_with_images.xlsx")
    u1_xlsx_max = 0
    if u1_xlsx.exists():
        with zipfile.ZipFile(u1_xlsx) as zf:
            sizes = [i.file_size for i in zf.infolist() if i.filename.startswith("xl/media/")]
            if sizes:
                u1_xlsx_max = max(sizes)
    print(f"Downloads COB_2_Unit1_with_images.xlsx max media bytes: {u1_xlsx_max}")

    # Group items by unit
    by_unit = {}
    for it in items:
        by_unit.setdefault(it["unit"], []).append(it)

    upgraded_hd = 0
    kept_existing = 0

    for unit, unit_items in by_unit.items():
        folder = UNIT_FOLDERS.get(unit)
        candidates = []
        if folder and folder.exists():
            for p in sorted(folder.iterdir()):
                if p.is_file() and p.suffix.lower() in {".png", ".jpg", ".jpeg", ".webp"}:
                    try:
                        with Image.open(p) as im:
                            candidates.append({
                                "path": p,
                                "size": im.size,
                                "pixels": im.size[0] * im.size[1],
                                "fp": fingerprint(im),
                            })
                    except Exception as e:
                        print(f"  WARN: could not read {p}: {e}")

        # Build pairwise MSE list between unit items and candidate HD files
        item_fps = {}
        for it in unit_items:
            cur_rel = (it.get("imageUrl") or "").lstrip("/")
            cur_path = ROOT / "public" / cur_rel if cur_rel else None
            if cur_path and cur_path.exists():
                with Image.open(cur_path) as im:
                    item_fps[it["id"]] = {
                        "path": cur_path,
                        "size": im.size,
                        "pixels": im.size[0] * im.size[1],
                        "fp": fingerprint(im),
                    }

        pairs = []
        for it in unit_items:
            info = item_fps.get(it["id"])
            if not info:
                continue
            for c_idx, cand in enumerate(candidates):
                score = mse(info["fp"], cand["fp"])
                pairs.append((score, it["id"], c_idx))

        pairs.sort(key=lambda x: x[0])
        matched_item_to_cand = {}
        used_cands = set()

        for score, item_id, c_idx in pairs:
            if item_id in matched_item_to_cand or c_idx in used_cands:
                continue
            matched_item_to_cand[item_id] = (candidates[c_idx], score)
            used_cands.add(c_idx)

        max_mse_unit = 0.0
        for it in unit_items:
            item_id = it["id"]
            cur_info = item_fps.get(item_id)
            match = matched_item_to_cand.get(item_id)
            out_webp = IMAGES_DIR / f"{item_id}.webp"

            chosen_src = None
            is_hd = False

            if match and match[1] < 1200:
                cand, score = match
                max_mse_unit = max(max_mse_unit, score)
                # Use folder candidate if it has higher resolution than current thumbnail
                if not cur_info or cand["pixels"] >= cur_info["pixels"]:
                    chosen_src = cand["path"]
                    is_hd = cand["size"][0] >= 800
                else:
                    chosen_src = cur_info["path"]
            elif cur_info:
                chosen_src = cur_info["path"]

            if chosen_src and chosen_src.exists():
                with Image.open(chosen_src) as im:
                    im = im.convert("RGB")
                    w, h = im.size
                    if w > 1200:
                        new_h = int(round(h * (1200 / w)))
                        im = im.resize((1200, new_h), Image.Resampling.LANCZOS)
                    im.save(out_webp, "WEBP", quality=88, method=6)

                # Remove old .jpeg if we wrote .webp
                if cur_info and cur_info["path"].exists() and cur_info["path"] != out_webp:
                    try:
                        cur_info["path"].unlink()
                    except Exception:
                        pass

                it["imageUrl"] = f"/images/{item_id}.webp"
                manifest["images"][item_id] = it["imageUrl"]
                if is_hd:
                    upgraded_hd += 1
                else:
                    kept_existing += 1

        print(f"{unit}: {len(unit_items)} items matched (max MSE = {max_mse_unit:.1f})")

    from datetime import datetime, timezone
    manifest["generatedAt"] = datetime.now(timezone.utc).isoformat()

    MANIFEST_PATH.write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")
    VOCAB_SRC.write_text(json.dumps(items, indent=2, ensure_ascii=False), encoding="utf-8")
    VOCAB_PUB.write_text(json.dumps(items, indent=2, ensure_ascii=False), encoding="utf-8")

    total_mb = sum(p.stat().st_size for p in IMAGES_DIR.glob("*.webp")) / (1024 * 1024)
    print(f"\nDONE! Upgraded {upgraded_hd} items to crisp HD 1200px WebP, kept {kept_existing} items.")
    print(f"Total public/images/*.webp size: {total_mb:.2f} MB")


if __name__ == "__main__":
    main()
