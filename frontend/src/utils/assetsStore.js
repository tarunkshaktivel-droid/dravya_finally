const ASSETS_STORAGE_KEY = "dravya_ai_captured_assets_v1";
const LAST_RESULT_KEY = "dravya_ai_last_identification_v1";
const MAX_SAVED_ASSETS = 12;

export function getStoredAssets() {
  try {
    const raw = localStorage.getItem(ASSETS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAssetCapture({ name, dataUrl, source, width, height }) {
  const entry = {
    id: `spice-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: name || `spice-capture-${Date.now()}.jpg`,
    dataUrl,
    source,
    width,
    height,
    capturedAt: new Date().toISOString(),
  };

  const existing = getStoredAssets();
  const next = [entry, ...existing].slice(0, MAX_SAVED_ASSETS);

  try {
    localStorage.setItem(ASSETS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Trim older items if browser storage quota is tight
    const trimmed = next.slice(0, 4);
    try {
      localStorage.setItem(ASSETS_STORAGE_KEY, JSON.stringify(trimmed));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }

  return { entry, all: next };
}

export function removeStoredAsset(id) {
  const next = getStoredAssets().filter((item) => item.id !== id);
  try {
    localStorage.setItem(ASSETS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

export function clearStoredAssets() {
  try {
    localStorage.removeItem(ASSETS_STORAGE_KEY);
  } catch {
    // Ignore
  }
  return [];
}

export function saveLastIdentification(payload) {
  try {
    sessionStorage.setItem(LAST_RESULT_KEY, JSON.stringify(payload));
  } catch {
    // Ignore quota errors
  }
}

export function getLastIdentification() {
  try {
    const raw = sessionStorage.getItem(LAST_RESULT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function saveImageToAssetsFolder(dataUrl, filename) {
  const safeName = (filename || `spice-${Date.now()}.jpg`).replace(
    /[^a-zA-Z0-9._-]/g,
    "_",
  );
  const res = await fetch(dataUrl);
  const blob = await res.blob();

  if (typeof window !== "undefined" && "showDirectoryPicker" in window) {
    try {
      const dirHandle = await window.showDirectoryPicker({
        id: "dravya-assets-folder",
        mode: "readwrite",
      });
      const fileHandle = await dirHandle.getFileHandle(safeName, {
        create: true,
      });
      const writable = await fileHandle.createWritable();
      await writable.write(blob);
      await writable.close();
      return { method: "directory", filename: safeName };
    } catch (error) {
      if (error?.name === "AbortError") {
        return { method: "cancelled", filename: safeName };
      }
      // Fall through to standard file download
    }
  }

  const downloadUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = downloadUrl;
  anchor.download = safeName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(downloadUrl);
  return { method: "download", filename: safeName };
}
