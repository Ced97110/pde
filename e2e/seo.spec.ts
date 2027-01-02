import { test, expect } from "@playwright/test";
import { SITE_URL } from "../content/business";
import { sitePaths } from "../lib/seo";

const attribute = (html: string, tag: RegExp): string | undefined => html.match(tag)?.[1];

test("tells search engines what each page is, where it lives and its translation", async ({ request }) => {
  const titles = new Set<string>();
  for (const path of sitePaths) {
    for (const locale of ["fr", "en"]) {
      const answer = await request.get(`/${locale}${path}`);
      expect(answer.status(), path).toBe(200);
      const html = await answer.text();
      titles.add(attribute(html, /<title>([^<]+)<\/title>/) ?? "");
      expect(attribute(html, /<link rel="canonical" href="([^"]+)"/), path).toBe(`${SITE_URL}/${locale}${path}`);
      for (const other of ["fr", "en"]) {
        expect(html, path).toContain(`hrefLang="${other}" href="${SITE_URL}/${other}${path}"`);
      }
      const image = attribute(html, /<meta property="og:image" content="([^"]+)"/) ?? "";
      expect((await request.get(image.replace(SITE_URL, ""))).status(), image).toBe(200);
    }
  }
  expect(titles.size).toBe(sitePaths.length * 2);
});

test("counts the reservation of an apartment as the reservation page", async ({ request }) => {
  const html = await (await request.get("/fr/reservation?unit=carambole")).text();
  expect(html).toContain(`<link rel="canonical" href="${SITE_URL}/fr/reservation"`);
});

test("serves robots.txt and the sitemap, and moves the bare address for good", async ({ request }) => {
  expect(await (await request.get("/robots.txt")).text()).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
  expect(await (await request.get("/sitemap.xml")).text()).toContain(`<loc>${SITE_URL}/fr/gites/sapotille</loc>`);
  expect((await request.get("/", { maxRedirects: 0 })).status()).toBe(308);
});
