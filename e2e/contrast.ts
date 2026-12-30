import type { Page } from "@playwright/test";

// Relative luminance of the darkest and brightest 1% of the pixels.
const luminanceRange = (page: Page, shot: Buffer) =>
  page.evaluate(async (base64) => {
    const image = new Image();
    image.src = `data:image/png;base64,${base64}`;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext("2d")!;
    context.drawImage(image, 0, 0);
    const { data } = context.getImageData(0, 0, image.width, image.height);
    const channel = (value: number) => {
      const c = value / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    const luminances: number[] = [];
    for (let i = 0; i < data.length; i += 4) {
      luminances.push(0.2126 * channel(data[i]) + 0.7152 * channel(data[i + 1]) + 0.0722 * channel(data[i + 2]));
    }
    luminances.sort((a, b) => a - b);
    const at = (share: number) => luminances[Math.floor(luminances.length * share)];
    return { darkest: at(0.01), brightest: at(0.99) };
  }, shot.toString("base64"));

// Relative luminance of --ink, #062a2c.
const INK_LUMINANCE = 0.0191;

export const worstWhiteContrast = async (page: Page, shot: Buffer) =>
  1.05 / ((await luminanceRange(page, shot)).brightest + 0.05);

export const worstInkContrast = async (page: Page, shot: Buffer) =>
  ((await luminanceRange(page, shot)).darkest + 0.05) / (INK_LUMINANCE + 0.05);
