# DravyaAI Frontend

React + Vite frontend for **DravyaAI**, an indigenous Indian spice identification interface.

## Structure

- `assets/` — Folder for captured or exported spice photographs
- `src/landing.jsx` — Project introduction, architecture overview, and interactive 7-spice catalogue
- `src/identify_spice.jsx` — Image upload, live camera capture, 224×224 RGB preprocessing, and asset vault
- `src/responce.jsx` — Spice detection result page with botanical, regional, and culinary insights

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## Build for Production

```bash
npm run build
```
