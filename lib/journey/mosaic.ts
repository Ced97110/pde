const MAX_PIXEL_RATIO = 1.75;

// Paints the pictures of a mosaic on one canvas, where the page laid them out: the scene shows it as a single photograph.
export function paintMosaic(frame: HTMLElement, images: HTMLImageElement[]): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  const ratio = Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO);
  const frameBox = frame.getBoundingClientRect();
  canvas.width = Math.round(frameBox.width * ratio);
  canvas.height = Math.round(frameBox.height * ratio);
  const context = canvas.getContext("2d")!;
  context.scale(ratio, ratio);
  context.fillStyle = "#fff";
  context.fillRect(0, 0, frameBox.width, frameBox.height);
  for (const image of images) {
    if (!image.naturalWidth) continue;
    const box = image.getBoundingClientRect();
    const { objectPosition, opacity } = getComputedStyle(image);
    const [focusX, focusY] = objectPosition.split(" ").map((share) => parseFloat(share) / 100);
    // Laid out like `object-fit: cover`, and cut by a clip: naturalWidth is not the real width of a srcset picture, so
    // cutting by source coordinates would take the wrong part.
    const scale = Math.max(box.width / image.naturalWidth, box.height / image.naturalHeight);
    const [width, height] = [image.naturalWidth * scale, image.naturalHeight * scale];
    context.save();
    context.beginPath();
    context.rect(box.left - frameBox.left, box.top - frameBox.top, box.width, box.height);
    context.clip();
    // The middle one is seen through, over black: darker under the words.
    context.fillStyle = "#000";
    context.fill();
    context.globalAlpha = Number(opacity);
    context.drawImage(
      image,
      box.left - frameBox.left + (box.width - width) * focusX,
      box.top - frameBox.top + (box.height - height) * focusY,
      width,
      height,
    );
    context.restore();
  }
  return canvas;
}
