export function getApiBaseUrl() {
  const configured = import.meta.env.VITE_API_URL?.trim();
  if (configured) {
    return configured.replace(/\/$/, "");
  }
  return "/api";
}

export async function dataUrlToFile(dataUrl, filename = "spice.jpg") {
  const response = await fetch(dataUrl);
  const blob = await response.blob();
  const mime = blob.type || "image/jpeg";
  return new File([blob], filename, { type: mime });
}

export async function classifySpiceWithBackend({ dataUrl, filename, source }) {
  const file = await dataUrlToFile(dataUrl, filename);
  const formData = new FormData();
  formData.append("image", file);
  formData.append("source", source || "upload");

  const apiBase = getApiBaseUrl();
  let response;
  try {
    response = await fetch(`${apiBase}/predict`, {
      method: "POST",
      body: formData,
    });
  } catch {
    throw new Error(
      "Cannot connect to the DravyaAI backend. Make sure Flask (app.py) is running on port 5000.",
    );
  }

  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error("Invalid response received from the backend server.");
  }

  if (response.status >= 500) {
    throw new Error(
      data.message || "Backend service error. Check PostgreSQL connection.",
    );
  }

  return data;
}
