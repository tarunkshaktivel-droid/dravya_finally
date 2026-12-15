const INPUT_SIZE = 224;

export function preprocessSpiceImage(dataUrl) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = INPUT_SIZE;
      canvas.height = INPUT_SIZE;
      const context = canvas.getContext("2d", { willReadFrequently: true });
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, INPUT_SIZE, INPUT_SIZE);
      context.drawImage(image, 0, 0, INPUT_SIZE, INPUT_SIZE);

      const pixels = context.getImageData(0, 0, INPUT_SIZE, INPUT_SIZE).data;
      let red = 0;
      let green = 0;
      let blue = 0;
      const pixelCount = INPUT_SIZE * INPUT_SIZE;

      for (let i = 0; i < pixels.length; i += 4) {
        red += pixels[i];
        green += pixels[i + 1];
        blue += pixels[i + 2];
      }

      const meanRgb = [
        Math.round(red / pixelCount),
        Math.round(green / pixelCount),
        Math.round(blue / pixelCount),
      ];
      const normalized = meanRgb.map((c) => Number((c / 255).toFixed(3)));
      const preview224 = canvas.toDataURL("image/jpeg", 0.88);

      resolve({
        inputSize: INPUT_SIZE,
        sourceWidth: image.naturalWidth,
        sourceHeight: image.naturalHeight,
        meanRgb,
        normalized,
        preview224,
      });
    };
    image.onerror = () =>
      reject(new Error("Could not process the selected image."));
    image.src = dataUrl;
  });
}

export function fileToCompressedDataUrl(file, maxDimension = 960) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(
          1,
          maxDimension / Math.max(img.naturalWidth, img.naturalHeight),
        );
        const w = Math.max(1, Math.round(img.naturalWidth * scale));
        const h = Math.max(1, Math.round(img.naturalHeight * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        resolve({
          dataUrl: canvas.toDataURL("image/jpeg", 0.9),
          width: img.naturalWidth,
          height: img.naturalHeight,
        });
      };
      img.onerror = () => reject(new Error("Invalid image file."));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error("Unable to read the image file."));
    reader.readAsDataURL(file);
  });
}
