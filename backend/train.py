"""
Train DravyaAI's 7-spice + 'other' MobileNetV2 classifier from backend/dataset/
and export backend/models/dravya_mobilenetv2.pt.

Usage:
    py backend/train.py
"""

from __future__ import annotations

import random
import re
from collections import Counter
from pathlib import Path

import numpy as np
from PIL import Image
from sklearn.metrics import classification_report
from sklearn.model_selection import train_test_split
import torch
import torch.nn as nn
from torch.utils.data import DataLoader, Dataset
from torchvision import models, transforms


SEED = 42
IMG_SIZE = 224
BATCH_SIZE = 16
VALID_EXTS = {".jpg", ".jpeg", ".png", ".webp", ".bmp"}

BACKEND_DIR = Path(__file__).resolve().parent
DATASET_DIR = BACKEND_DIR / "dataset"
EXPORT_PATH = BACKEND_DIR / "models" / "dravya_mobilenetv2.pt"

SPICE_TARGETS = {
    "black-pepper",
    "green-cardamom",
    "black-cardamom",
    "tejpata",
    "kala-jeera",
    "turmeric",
    "long-pepper",
}


def map_folder_to_target(folder_name: str) -> str:
    raw = folder_name.strip().lower()
    if raw in SPICE_TARGETS:
        return raw
    name = raw.replace("-", " ").replace("_", " ")
    if re.search(r"long\s*pepper|pippali|pipali|pipli|piper\s*longum", name):
        return "long-pepper"
    if re.search(r"black\s*pepper|kali\s*mirch|kalimirch|piper\s*nigrum|peppercorn", name):
        return "black-pepper"
    if re.search(r"black\s*cardamom|badi\s*elaichi|bari\s*elaichi|moti\s*elaichi|amomum", name):
        return "black-cardamom"
    if re.search(r"green\s*cardamom|choti\s*elaichi|elaichi|elettaria|cardamom", name):
        return "green-cardamom"
    if re.search(r"bay\s*leaf|bayleaf|tejpata|tej\s*patta|tejpatta|cinnamomum\s*tamala", name):
        return "tejpata"
    if re.search(r"kala\s*jeera|shahi\s*jeera|black\s*cumin|bunium|kalonji|nigella", name):
        return "kala-jeera"
    if re.search(r"turmeric|haldi|curcuma", name):
        return "turmeric"
    return "other"


def to_white_rgb(img: Image.Image) -> Image.Image:
    if img.mode in ("RGBA", "LA") or (img.mode == "P" and "transparency" in img.info):
        rgba = img.convert("RGBA")
        bg = Image.new("RGBA", rgba.size, (255, 255, 255, 255))
        return Image.alpha_composite(bg, rgba).convert("RGB")
    return img.convert("RGB")


class SpiceDataset(Dataset):
    def __init__(self, img_paths: list[str], img_labels: list[int], transform):
        self.img_paths = img_paths
        self.img_labels = img_labels
        self.transform = transform

    def __len__(self) -> int:
        return len(self.img_paths)

    def __getitem__(self, idx: int):
        with Image.open(self.img_paths[idx]) as im:
            rgb = to_white_rgb(im)
        return self.transform(rgb), self.img_labels[idx]


def run_epoch(model, loader, criterion, device, optimizer=None):
    is_train = optimizer is not None
    model.train() if is_train else model.eval()
    total_loss, correct, total = 0.0, 0, 0
    for xb, yb in loader:
        xb, yb = xb.to(device), yb.to(device)
        with torch.set_grad_enabled(is_train):
            logits = model(xb)
            loss = criterion(logits, yb)
            if is_train:
                optimizer.zero_grad()
                loss.backward()
                optimizer.step()
        total_loss += loss.item() * xb.size(0)
        correct += (logits.argmax(dim=1) == yb).sum().item()
        total += xb.size(0)
    return total_loss / total, correct / total


def main() -> None:
    random.seed(SEED)
    np.random.seed(SEED)
    torch.manual_seed(SEED)

    if not DATASET_DIR.exists():
        raise FileNotFoundError(
            f"Dataset folder not found: {DATASET_DIR}. Run 'py backend/download_dataset.py' first."
        )

    samples: list[tuple[str, str]] = []
    skipped = 0
    for sub in sorted(DATASET_DIR.iterdir()):
        if not sub.is_dir():
            continue
        target = map_folder_to_target(sub.name)
        count = 0
        for f in sub.rglob("*"):
            if f.suffix.lower() not in VALID_EXTS:
                continue
            try:
                with Image.open(f) as im:
                    im.verify()
                samples.append((str(f), target))
                count += 1
            except Exception:
                skipped += 1
        print(f"Folder '{sub.name}' -> '{target}' ({count} images)", flush=True)

    classes = sorted({lbl for _, lbl in samples})
    missing_spices = sorted(SPICE_TARGETS - set(classes))
    if missing_spices:
        raise RuntimeError(
            f"Missing dataset images for spices: {missing_spices}. Run 'py backend/download_dataset.py' first."
        )

    class_to_idx = {c: i for i, c in enumerate(classes)}
    paths = [p for p, _ in samples]
    labels = [class_to_idx[l] for _, l in samples]
    print(f"\nClasses ({len(classes)}): {classes} | Total images: {len(samples)} (skipped corrupt: {skipped})", flush=True)

    train_paths, val_paths, train_labels, val_labels = train_test_split(
        paths, labels, test_size=0.2, random_state=SEED, stratify=labels
    )

    norm = transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
    train_tfms = transforms.Compose([
        transforms.RandomResizedCrop(IMG_SIZE, scale=(0.68, 1.0)),
        transforms.RandomHorizontalFlip(),
        transforms.RandomVerticalFlip(),
        transforms.RandomRotation(25),
        transforms.ColorJitter(brightness=0.2, contrast=0.2, saturation=0.15),
        transforms.ToTensor(),
        norm,
    ])
    val_tfms = transforms.Compose([
        transforms.Resize(256),
        transforms.CenterCrop(IMG_SIZE),
        transforms.ToTensor(),
        norm,
    ])

    train_loader = DataLoader(SpiceDataset(train_paths, train_labels, train_tfms), batch_size=BATCH_SIZE, shuffle=True, num_workers=0)
    val_loader = DataLoader(SpiceDataset(val_paths, val_labels, val_tfms), batch_size=BATCH_SIZE, shuffle=False, num_workers=0)

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"Training on {device} | Train: {len(train_paths)} | Val: {len(val_paths)}", flush=True)

    counts = Counter(train_labels)
    total_tr = len(train_labels)
    weights = torch.tensor(
        [total_tr / (len(classes) * counts[i]) for i in range(len(classes))],
        dtype=torch.float32,
        device=device,
    )
    criterion = nn.CrossEntropyLoss(weight=weights, label_smoothing=0.05)

    model = models.mobilenet_v2(weights=models.MobileNet_V2_Weights.DEFAULT)
    in_features = model.classifier[1].in_features
    model.classifier = nn.Sequential(
        nn.Dropout(p=0.25),
        nn.Linear(in_features, len(classes)),
    )
    model = model.to(device)

    for p in model.features.parameters():
        p.requires_grad = False
    opt_head = torch.optim.AdamW(model.classifier.parameters(), lr=1e-3, weight_decay=1e-4)

    best_val_acc = 0.0
    best_state = None

    print("\n--- Stage 1: Head Training ---", flush=True)
    for epoch in range(1, 5):
        _, tr_acc = run_epoch(model, train_loader, criterion, device, opt_head)
        _, va_acc = run_epoch(model, val_loader, criterion, device)
        if va_acc >= best_val_acc:
            best_val_acc = va_acc
            best_state = {k: v.cpu().clone() for k, v in model.state_dict().items()}
        print(f"Epoch {epoch:02d} | train_acc={tr_acc:.3f} | val_acc={va_acc:.3f}", flush=True)

    for layer in model.features[-6:]:
        for p in layer.parameters():
            p.requires_grad = True
    opt_ft = torch.optim.AdamW(filter(lambda p: p.requires_grad, model.parameters()), lr=1.2e-4, weight_decay=1e-4)
    scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(opt_ft, T_max=6)

    print("\n--- Stage 2: Fine-Tuning ---", flush=True)
    for epoch in range(5, 11):
        _, tr_acc = run_epoch(model, train_loader, criterion, device, opt_ft)
        _, va_acc = run_epoch(model, val_loader, criterion, device)
        scheduler.step()
        if va_acc >= best_val_acc:
            best_val_acc = va_acc
            best_state = {k: v.cpu().clone() for k, v in model.state_dict().items()}
        print(f"Epoch {epoch:02d} | train_acc={tr_acc:.3f} | val_acc={va_acc:.3f}", flush=True)

    model.load_state_dict(best_state)
    model.eval()
    print(f"\nBest Validation Accuracy: {best_val_acc * 100:.2f}%\n", flush=True)

    all_preds, all_true = [], []
    embeddings_by_class = {c: [] for c in classes}
    with torch.no_grad():
        for xb, yb in val_loader:
            xb_dev = xb.to(device)
            feat_map = model.features(xb_dev)
            pooled = feat_map.mean(dim=[2, 3])
            logits = model.classifier(pooled)
            all_preds.extend(logits.argmax(dim=1).cpu().numpy())
            all_true.extend(yb.numpy())

            normed = torch.nn.functional.normalize(pooled, dim=1).cpu()
            for emb, label_idx in zip(normed, yb.numpy()):
                embeddings_by_class[classes[label_idx]].append(emb)

    print(classification_report(all_true, all_preds, target_names=classes, digits=3), flush=True)

    centroids = {}
    min_cosine = {}
    for cls_name, embs in embeddings_by_class.items():
        if not embs:
            continue
        stack = torch.stack(embs)
        centroid = torch.nn.functional.normalize(stack.mean(dim=0), dim=0)
        sims = torch.matmul(stack, centroid).numpy()
        centroids[cls_name] = centroid.tolist()
        min_cosine[cls_name] = float(max(0.48, np.percentile(sims, 5) - 0.12))
        print(f"{cls_name} -> val cosine [{sims.min():.3f}, {sims.max():.3f}], gate={min_cosine[cls_name]:.3f}", flush=True)

    EXPORT_PATH.parent.mkdir(parents=True, exist_ok=True)
    torch.save(
        {
            "classes": classes,
            "model_state_dict": {k: v.cpu() for k, v in model.state_dict().items()},
            "centroids": centroids,
            "min_cosine": min_cosine,
            "confidence_threshold": 0.48,
        },
        EXPORT_PATH,
    )
    print(f"\nSaved trained 7-spice model to: {EXPORT_PATH}", flush=True)


if __name__ == "__main__":
    main()
