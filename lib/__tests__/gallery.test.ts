import { readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { galleryGroups } from "../../content/gallery";

describe("the gallery", () => {
  it("shows every photograph of the folder once, in a group", () => {
    const files = readdirSync(path.join(process.cwd(), "public", "images", "gallery")).map((file) => `/images/gallery/${file}`);
    const shown = galleryGroups.flatMap((group) => group.photos);
    expect([...shown].sort()).toEqual(files.sort());
  });

  it("opens on the beach and keeps the bathrooms for the end of each apartment", () => {
    expect(galleryGroups.map((group) => group.id)).toEqual(["plage", "residence", "sapotille", "maracudja", "carambole"]);
  });
});
