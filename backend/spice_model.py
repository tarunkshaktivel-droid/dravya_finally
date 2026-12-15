import io
import os
import numpy as np
from PIL import Image

from db import fetch_submission, update_submission_prediction

INPUT_SIZE = 224
MODEL_PATH = os.path.join(
    os.path.dirname(__file__), "models", "dravya_mobilenetv2.pt"
)

SPICE_CATALOG = {
    "black-pepper": {
        "id": "black-pepper",
        "name": "Black Pepper",
        "botanical": "Piper nigrum",
        "also_known_as": "Kali Mirch, Gol Mirch, Maricha",
        "region": "Malabar Coast, Western Ghats",
        "origin": (
            "Native to the Malabar Coast of Kerala and cultivated across the "
            "moist tropical slopes of the Western Ghats."
        ),
        "importance": (
            "Celebrated as the King of Spices, black pepper shaped ancient "
            "maritime spice routes and remains an essential daily spice."
        ),
        "characteristics": [
            "Sun-dried unripe berries that wrinkle and darken to charcoal-brown",
            "Distinctive pungency driven primarily by the alkaloid piperine",
            "Deeply wrinkled pericarp, distinguishing it from white peppercorns",
        ],
        "uses": [
            "Everyday tempering, rasam, soups, and regional curries",
            "Whole-spice base for garam masala and artisanal spice blends",
            "Pickles, marinades, and traditional herbal decoctions",
        ],
    },
    "green-cardamom": {
        "id": "green-cardamom",
        "name": "Green Cardamom",
        "botanical": "Elettaria cardamomum",
        "also_known_as": "Choti Elaichi, Elakkai",
        "region": "Western Ghats, Idukki and Coorg",
        "origin": (
            "Native to the misty evergreen rainforests of the Western Ghats "
            "across Kerala, Karnataka, and Tamil Nadu."
        ),
        "importance": (
            "Known as the Queen of Spices, valued equally in festive sweets, "
            "beverages, and savoury biryanis."
        ),
        "characteristics": [
            "Small, three-sided oblong pale-green pods housing dark seeds",
            "Sweet, floral, and camphoraceous aroma rich in volatile oils",
            "Kept whole inside pods until grinding to preserve aroma",
        ],
        "uses": [
            "Masala chai, filter coffee infusions, kheer, and payasam",
            "Biryani, pulao, and fragrant Mughlai gravies",
            "Traditional sweets and natural mouth fresheners",
        ],
    },
    "black-cardamom": {
        "id": "black-cardamom",
        "name": "Black Cardamom",
        "botanical": "Amomum subulatum",
        "also_known_as": "Badi Elaichi, Kali Elaichi",
        "region": "Eastern Himalayas, Sikkim and Darjeeling",
        "origin": (
            "Cultivated in the cool valleys of the Eastern Himalayas, where "
            "pods are traditionally cured over open wood fires."
        ),
        "importance": (
            "Provides a smoky depth to slow-cooked dishes and is never "
            "substituted for green cardamom in desserts."
        ),
        "characteristics": [
            "Large, dark brown, coarsely ridged oval pods",
            "Smoky, mildly camphor-like fragrance from fire drying",
            "Pods are lightly bruised before cooking and removed before serving",
        ],
        "uses": [
            "Slow-simmered dals, rajma, and winter stews",
            "Hyderabadi and Awadhi biryanis and meat curries",
            "Foundational warm spice in traditional garam masala",
        ],
    },
    "tejpata": {
        "id": "tejpata",
        "name": "Bay Leaf (Tejpata)",
        "botanical": "Cinnamomum tamala",
        "also_known_as": "Tejpata, Indian Bay Leaf, Tej Patta",
        "region": "Himalayan Foothills, Northeast India",
        "origin": (
            "Grown across the Himalayan foothills and Northeast India; "
            "botanically a cinnamon-family leaf distinct from Mediterranean bay."
        ),
        "importance": (
            "Imparts a gentle cinnamon-clove warmth to Indian rice and lentil "
            "dishes and prevents confusion with European bay leaves."
        ),
        "characteristics": [
            "Olive-brown dried leaves featuring three longitudinal veins",
            "Warm, sweet-spicy fragrance closer to cassia and clove",
            "Infused whole in hot ghee or oil and removed before plating",
        ],
        "uses": [
            "Fragrant tempering for pulao, biryani, and khichdi",
            "Lentil dals, chole, and slow-cooked vegetable gravies",
            "Regional panch phoron and North-East spice preparations",
        ],
    },
    "kala-jeera": {
        "id": "kala-jeera",
        "name": "Kala Jeera",
        "botanical": "Bunium persicum",
        "also_known_as": "Shahi Jeera, Kashmiri Black Cumin",
        "region": "Western Himalayas, Kashmir and Himachal",
        "origin": (
            "A high-altitude seed spice thriving in the dry temperate valleys "
            "of Kashmir, Himachal Pradesh, and Ladakh."
        ),
        "importance": (
            "A delicate cousin of regular cumin integral to Kashmiri Wazwan "
            "and Mughlai cuisine."
        ),
        "characteristics": [
            "Slender, dark brown, slightly curved seeds finer than cumin",
            "Refined, nutty, slightly sweet aroma when tempered in warm ghee",
            "Narrow ridges distinguish it from lighter jeera and black kalonji",
        ],
        "uses": [
            "Kashmiri yakhni, rogan josh, and saffron rice",
            "Artisanal naan, breads, and Mughlai kormas",
            "Finishing tadka where subtle warmth is preferred",
        ],
    },
    "turmeric": {
        "id": "turmeric",
        "name": "Turmeric",
        "botanical": "Curcuma longa",
        "also_known_as": "Haldi, Manjal, Haridra",
        "region": "Deccan and South India, Telangana and Tamil Nadu",
        "origin": (
            "Domesticated on the Indian subcontinent, with major growing belts "
            "in Erode, Nizamabad, Sangli, and Andhra Pradesh."
        ),
        "importance": (
            "Indispensable as both a culinary cornerstone and a vibrant natural "
            "pigment rich in curcumin."
        ),
        "characteristics": [
            "Knobbly cylindrical rhizomes with tan skin and orange-gold interior",
            "Cured fingers and powder exhibit an unmistakable saffron-yellow hue",
            "Earthy, slightly bitter, warm peppery flavour profile",
        ],
        "uses": [
            "Daily base spice in curries, dals, sambar, and stir-fries",
            "Golden milk (haldi doodh), pickles, and spiced rice",
            "Natural culinary colouring and wellness formulations",
        ],
    },
    "long-pepper": {
        "id": "long-pepper",
        "name": "Long Pepper",
        "botanical": "Piper longum",
        "also_known_as": "Pippali, Thippili, Pipli",
        "region": "Western Ghats, Assam and Northeast",
        "origin": (
            "Indigenous to the humid forests of the Indo-Malayan region, "
            "cultivated across Assam and the Western Ghats."
        ),
        "importance": (
            "Pre-dates round black pepper in classical Indian texts and offers "
            "a sharp heat with a sweet finish."
        ),
        "characteristics": [
            "Elongated, catkin-like cylindrical spikes of fused tiny berries",
            "Textured dark-brown surface resembling a miniature pine cone",
            "Complex warmth blending pepper heat with nutmeg notes",
        ],
        "uses": [
            "Traditional South Indian rasam, pickles, and spice powders",
            "Slow-braised stews, nihari, and heritage masalas",
            "Classical Ayurvedic Trikatu blends and herbal infusions",
        ],
    },
}

ALLOWED_SPICES = set(SPICE_CATALOG.keys())
DEFAULT_CONFIDENCE_THRESHOLD = 0.48

CLASS_DISPLAY_NAMES = {
    **{sid: info["name"] for sid, info in SPICE_CATALOG.items()},
    "other": "Other / Non-Spice",
}

_TORCH_CACHE = {"mtime": None, "bundle": None}


def _load_pytorch_bundle():
    if not os.path.exists(MODEL_PATH):
        raise FileNotFoundError(
            f"Trained AI model checkpoint not found at {MODEL_PATH}."
        )

    mtime = os.path.getmtime(MODEL_PATH)
    if _TORCH_CACHE["bundle"] is not None and _TORCH_CACHE["mtime"] == mtime:
        return _TORCH_CACHE["bundle"]

    import torch
    import torch.nn as nn
    from torchvision import models, transforms

    checkpoint = torch.load(MODEL_PATH, map_location="cpu", weights_only=False)
    classes = checkpoint["classes"]

    model = models.mobilenet_v2(weights=None)
    in_features = model.classifier[1].in_features
    model.classifier = nn.Sequential(
        nn.Dropout(p=0.25),
        nn.Linear(in_features, len(classes)),
    )
    model.load_state_dict(checkpoint["model_state_dict"])
    model.eval()

    norm = transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225],
    )
    squish_tfms = transforms.Compose(
        [transforms.Resize((INPUT_SIZE, INPUT_SIZE)), transforms.ToTensor(), norm]
    )
    crop_tfms = transforms.Compose(
        [
            transforms.Resize(256),
            transforms.CenterCrop(INPUT_SIZE),
            transforms.ToTensor(),
            norm,
        ]
    )

    bundle = {
        "torch": torch,
        "model": model,
        "classes": classes,
        "squish_tfms": squish_tfms,
        "crop_tfms": crop_tfms,
        "centroids": checkpoint.get("centroids", {}),
        "min_cosine": checkpoint.get("min_cosine", {}),
        "confidence_threshold": min(
            float(checkpoint.get("confidence_threshold", DEFAULT_CONFIDENCE_THRESHOLD)),
            0.50,
        ),
    }
    _TORCH_CACHE["mtime"] = mtime
    _TORCH_CACHE["bundle"] = bundle
    return bundle


def _to_white_rgb(image):
    if image.mode in ("RGBA", "LA") or (
        image.mode == "P" and "transparency" in image.info
    ):
        rgba = image.convert("RGBA")
        bg = Image.new("RGBA", rgba.size, (255, 255, 255, 255))
        return Image.alpha_composite(bg, rgba).convert("RGB")
    return image.convert("RGB")


def _tight_center_crop(image, ratio=0.72):
    w, h = image.size
    cw, ch = max(32, int(w * ratio)), max(32, int(h * ratio))
    left = (w - cw) // 2
    top = (h - ch) // 2
    return image.crop((left, top, left + cw, top + ch))


def _predict_with_pytorch(image, bundle):
    torch = bundle["torch"]
    model = bundle["model"]
    squish_tfms = bundle["squish_tfms"]
    crop_tfms = bundle["crop_tfms"]
    classes = bundle["classes"]

    flipped = image.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    tight = _tight_center_crop(image, ratio=0.72)
    batch = torch.stack(
        [
            squish_tfms(image),
            crop_tfms(image),
            crop_tfms(flipped),
            squish_tfms(tight),
        ]
    )

    with torch.no_grad():
        feat_map = model.features(batch)
        pooled = feat_map.mean(dim=[2, 3])
        emb = torch.nn.functional.normalize(pooled, dim=1).mean(dim=0)
        emb = torch.nn.functional.normalize(emb, dim=0)

        logits = model.classifier(pooled)
        probs = torch.softmax(logits, dim=1).mean(dim=0).cpu().numpy()

    scores = sorted(
        [
            {
                "id": classes[i],
                "name": CLASS_DISPLAY_NAMES.get(classes[i], classes[i]),
                "confidence": round(float(probs[i]), 4),
            }
            for i in range(len(classes))
        ],
        key=lambda item: item["confidence"],
        reverse=True,
    )

    top = scores[0]
    top_id = top["id"]
    top_conf = top["confidence"]
    second_conf = scores[1]["confidence"] if len(scores) > 1 else 0.0
    probs_map = {s["id"]: s["confidence"] for s in scores}
    other_conf = probs_map.get("other", 0.0)

    centroids = bundle["centroids"]
    cosine_sim = None
    if top_id in centroids:
        centroid_tensor = torch.tensor(centroids[top_id], dtype=emb.dtype)
        cosine_sim = round(float(torch.dot(emb, centroid_tensor).item()), 4)

    other_cos = None
    if "other" in centroids:
        other_tensor = torch.tensor(centroids["other"], dtype=emb.dtype)
        other_cos = round(float(torch.dot(emb, other_tensor).item()), 4)

    if top_id not in ALLOWED_SPICES:
        return False, "not_target_spice", scores[:5], cosine_sim

    if other_conf >= 0.38 or (top_conf - other_conf) < 0.08:
        return False, "ambiguous_non_spice", scores[:5], cosine_sim

    strong_prototype = (
        top_conf >= 0.35
        and cosine_sim is not None
        and cosine_sim >= 0.54
        and (other_cos is None or (cosine_sim - other_cos) >= 0.15)
    )

    if top_conf < bundle["confidence_threshold"] and not strong_prototype:
        return False, "low_confidence", scores[:5], cosine_sim

    if (top_conf - second_conf) < 0.06 and not strong_prototype:
        return False, "low_margin", scores[:5], cosine_sim

    if cosine_sim is not None:
        raw_gate = float(bundle["min_cosine"].get(top_id, 0.46))
        effective_gate = max(0.46, min(raw_gate, 0.50))
        if cosine_sim < effective_gate:
            return False, "ood_centroid_mismatch", scores[:5], cosine_sim

        if other_cos is not None and (cosine_sim - other_cos) < 0.10:
            return False, "ood_closer_to_other", scores[:5], cosine_sim

    return True, "ok", scores[:5], cosine_sim


def is_trained_model_loaded():
    return os.path.exists(MODEL_PATH)


def analyze_submission_from_db(submission_id):
    record = fetch_submission(submission_id)
    if not record:
        raise ValueError(f"Submission {submission_id} not found in PostgreSQL.")

    bundle = _load_pytorch_bundle()

    raw_image = Image.open(io.BytesIO(record["image_bytes"]))
    image = _to_white_rgb(raw_image)
    resized = image.resize((INPUT_SIZE, INPUT_SIZE), Image.Resampling.BILINEAR)
    rgb_arr = np.asarray(resized, dtype=np.float32) / 255.0

    mean_rgb = [int(round(float(rgb_arr[..., c].mean() * 255.0))) for c in range(3)]
    normalized = [round(float(rgb_arr[..., c].mean()), 3) for c in range(3)]

    accepted, reason, scores, cosine_sim = _predict_with_pytorch(image, bundle)

    if not accepted or not scores or scores[0]["id"] not in ALLOWED_SPICES:
        top_conf = scores[0]["confidence"] if scores else 0.0
        update_submission_prediction(
            submission_id=submission_id,
            is_valid_spice=False,
            predicted_spice=None,
            confidence=top_conf,
        )
        return {
            "found": False,
            "submission_id": submission_id,
            "reason": reason,
            "model_mode": "mobilenetv2_trained",
            "model_file": os.path.basename(MODEL_PATH),
            "cosine_similarity": cosine_sim,
            "scores": scores,
            "message": "Please scan or upload a valid spice.",
            "input_size": INPUT_SIZE,
            "source_width": record["width"],
            "source_height": record["height"],
            "mean_rgb": mean_rgb,
            "normalized": normalized,
        }

    top = scores[0]
    spice_info = SPICE_CATALOG[top["id"]]
    update_submission_prediction(
        submission_id=submission_id,
        is_valid_spice=True,
        predicted_spice=spice_info["id"],
        confidence=top["confidence"],
    )

    return {
        "found": True,
        "submission_id": submission_id,
        "model_mode": "mobilenetv2_trained",
        "model_file": os.path.basename(MODEL_PATH),
        "cosine_similarity": cosine_sim,
        "id": spice_info["id"],
        "name": spice_info["name"],
        "botanical": spice_info["botanical"],
        "also_known_as": spice_info["also_known_as"],
        "region": spice_info["region"],
        "origin": spice_info["origin"],
        "importance": spice_info["importance"],
        "characteristics": spice_info["characteristics"],
        "uses": spice_info["uses"],
        "confidence": top["confidence"],
        "scores": scores,
        "input_size": INPUT_SIZE,
        "source_width": record["width"],
        "source_height": record["height"],
        "mean_rgb": mean_rgb,
        "normalized": normalized,
    }
