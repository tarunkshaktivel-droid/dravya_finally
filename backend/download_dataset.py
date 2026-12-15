"""
Download a clean, verified 7-spice + hard-negative ('other') image dataset into
backend/dataset/ using filtered Bing dry-spice queries (no farm crops / sabzi).

Usage:
    py backend/download_dataset.py
    py backend/download_dataset.py --target 50
"""

from __future__ import annotations

import argparse
import hashlib
import io
import logging
import subprocess
import sys
import threading
from pathlib import Path

import numpy as np
from PIL import Image


DATASET_DIR = Path(__file__).resolve().parent / "dataset"

SPICE_EXCLUSIONS = (
    "-plant -tree -bush -vine -field -garden -crop -sabzi -curry -biryani "
    "-pulao -rice -dal -soup -tea -recipe -cooked -plate -packaging -packet "
    "-bottle -jar -pouch -label -illustration -vector -clipart -cartoon -logo"
)

BLOCKED_URL_TERMS = (
    "shutterstock",
    "dreamstime",
    "istockphoto",
    "alamy",
    "123rf",
    "depositphotos",
    "vecteezy",
    "gettyimages",
    "pngtree",
    "cleanpng",
    "clipart",
    "vector",
)

CLASS_QUERIES: dict[str, list[str]] = {
    "black-pepper": [
        f"whole black peppercorns spice isolated {SPICE_EXCLUSIONS}",
        f"kali mirch black pepper seeds pile {SPICE_EXCLUSIONS}",
    ],
    "green-cardamom": [
        f"dried green cardamom pods spice {SPICE_EXCLUSIONS}",
        f"choti elaichi green cardamom seeds whole {SPICE_EXCLUSIONS}",
    ],
    "black-cardamom": [
        f"dried black cardamom pods badi elaichi spice {SPICE_EXCLUSIONS}",
        f"amomum subulatum black cardamom spice pods {SPICE_EXCLUSIONS}",
    ],
    "tejpata": [
        f"dried indian bay leaf tej patta spice -tree -branch -bush -curry -biryani -rice -recipe -illustration -vector",
        f"dried bay leaves pile spice -tree -branch -garden -curry -soup -recipe -illustration -vector",
    ],
    "kala-jeera": [
        f"shahi jeera black cumin seeds dried spice {SPICE_EXCLUSIONS}",
        f"kala jeera bunium persicum seeds pile {SPICE_EXCLUSIONS}",
    ],
    "turmeric": [
        f"dried turmeric root fingers haldi spice {SPICE_EXCLUSIONS}",
        f"turmeric powder and dried rhizome spice {SPICE_EXCLUSIONS}",
    ],
    "long-pepper": [
        f"dried indian long pepper pippali piper longum spice {SPICE_EXCLUSIONS}",
        f"pippali long pepper dried spikes spice {SPICE_EXCLUSIONS}",
    ],
    "other": [
        "yellow rice pulao lemon rice cooked bowl photo",
        "indian sabzi vegetable curry plate cooked food photo",
        "cinnamon sticks cloves star anise spice photo",
        "coffee mug laptop notebook wooden desk photo",
        "fresh tomatoes onions apples fruits market photo",
        "indoor houseplant wooden chair room photo",
    ],
}


def _ensure_icrawler():
    try:
        from icrawler.builtin import BingImageCrawler
        from icrawler.downloader import ImageDownloader
        return BingImageCrawler, ImageDownloader
    except ImportError:
        print("Installing icrawler so DravyaAI can fetch spice images...")
        subprocess.check_call([sys.executable, "-m", "pip", "install", "icrawler"])
        from icrawler.builtin import BingImageCrawler
        from icrawler.downloader import ImageDownloader
        return BingImageCrawler, ImageDownloader


def _url_is_blocked(url: str) -> bool:
    low = (url or "").lower()
    return any(term in low for term in BLOCKED_URL_TERMS)


def _to_white_rgb(img: Image.Image) -> Image.Image:
    if img.mode in ("RGBA", "LA") or (img.mode == "P" and "transparency" in img.info):
        rgba = img.convert("RGBA")
        bg = Image.new("RGBA", rgba.size, (255, 255, 255, 255))
        return Image.alpha_composite(bg, rgba).convert("RGB")
    return img.convert("RGB")


def is_valid_spice_image_bytes(raw_bytes: bytes) -> tuple[bool, Image.Image | None, str]:
    try:
        with Image.open(io.BytesIO(raw_bytes)) as im:
            im.verify()
        with Image.open(io.BytesIO(raw_bytes)) as im:
            rgb = _to_white_rgb(im)
    except Exception:
        return False, None, ""

    w, h = rgb.size
    if min(w, h) < 120:
        return False, None, ""

    aspect = w / float(h)
    if aspect < 0.45 or aspect > 2.2:
        return False, None, ""

    arr = np.asarray(rgb, dtype=np.float32)
    if float(arr.std()) < 10.0:
        return False, None, ""

    digest = hashlib.sha256(rgb.tobytes()).hexdigest()
    return True, rgb, digest


def _load_existing_hashes(folder: Path) -> tuple[set[str], int]:
    seen_hashes: set[str] = set()
    kept = 0
    for img_path in sorted(folder.iterdir()):
        if not img_path.is_file():
            continue
        ok, _, digest = is_valid_spice_image_bytes(img_path.read_bytes())
        if not ok or digest in seen_hashes:
            img_path.unlink(missing_ok=True)
            continue
        seen_hashes.add(digest)
        kept += 1
    return seen_hashes, kept


def _clear_folder(folder: Path) -> None:
    for item in folder.iterdir():
        if item.is_file():
            item.unlink(missing_ok=True)


def _make_clean_downloader(ImageDownloaderBase, seen_hashes: set[str], lock: threading.Lock):
    class CleanSpiceDownloader(ImageDownloaderBase):
        def keep_file(self, task, response, min_size=None, max_size=None):
            if _url_is_blocked(task.get("file_url", "")):
                return False
            if not super().keep_file(task, response, min_size=min_size, max_size=max_size):
                return False
            ok, _, digest = is_valid_spice_image_bytes(response.content)
            if not ok:
                return False
            with lock:
                if digest in seen_hashes:
                    return False
                seen_hashes.add(digest)
            return True

    return CleanSpiceDownloader


def download_all(target: int, keep_existing: bool = False) -> None:
    BingImageCrawler, ImageDownloader = _ensure_icrawler()
    logging.getLogger("icrawler").setLevel(logging.WARNING)
    DATASET_DIR.mkdir(parents=True, exist_ok=True)

    print(f"Downloading clean 7-spice dataset into: {DATASET_DIR} (target={target}/spice)\n", flush=True)

    summary: dict[str, int] = {}
    for cls_name, queries in CLASS_QUERIES.items():
        cls_dir = DATASET_DIR / cls_name
        cls_dir.mkdir(parents=True, exist_ok=True)

        cls_target = max(target + 30, 80) if cls_name == "other" else target
        if not keep_existing:
            _clear_folder(cls_dir)
            seen_hashes: set[str] = set()
            count = 0
        else:
            seen_hashes, count = _load_existing_hashes(cls_dir)

        if count >= cls_target:
            summary[cls_name] = count
            print(f"[{cls_name}] Already has {count} clean images, skipping.", flush=True)
            continue

        print(f"[{cls_name}] Fetching clean photo dataset...", flush=True)
        lock = threading.Lock()
        CleanDownloader = _make_clean_downloader(ImageDownloader, seen_hashes, lock)
        per_query = max(15, (cls_target - count + len(queries) - 1) // len(queries) + 8)

        for query in queries:
            _, current_count = _load_existing_hashes(cls_dir)
            if current_count >= cls_target:
                break
            crawler = BingImageCrawler(
                downloader_cls=CleanDownloader,
                downloader_threads=4,
                storage={"root_dir": str(cls_dir)},
                log_level=logging.WARNING,
            )
            crawler.crawl(
                keyword=query,
                filters={"type": "photo", "color": "color"},
                max_num=min(per_query, cls_target - current_count + 8),
                min_size=(120, 120),
                file_idx_offset="auto",
                max_idle_time=25,
            )

        _, final_count = _load_existing_hashes(cls_dir)
        summary[cls_name] = final_count
        print(f"[{cls_name}] Ready: {final_count} clean unique images", flush=True)

    print("\nDataset preparation complete:", flush=True)
    for cls_name, count in summary.items():
        print(f"  - {cls_name}: {count} images", flush=True)
    print("\nNext step: Run 'py backend/train.py' to rebuild backend/models/dravya_mobilenetv2.pt", flush=True)


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Download a clean 7-spice + hard-negative dataset for DravyaAI."
    )
    parser.add_argument(
        "--target",
        type=int,
        default=50,
        help="Target clean images per spice class ('other' fetches ~80+). Default: 50.",
    )
    parser.add_argument(
        "--keep-existing",
        action="store_true",
        help="Keep existing images in backend/dataset instead of replacing them cleanly.",
    )
    args = parser.parse_args()
    download_all(target=max(20, args.target), keep_existing=args.keep_existing)


if __name__ == "__main__":
    main()
