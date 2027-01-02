import { afterEach, describe, expect, it, vi } from "vitest";
import { download, DownloadError, progressOf } from "../map3d/download";

const answer = (parts: number[], size?: number) => {
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const length of parts) controller.enqueue(new Uint8Array(length));
      controller.close();
    },
  });
  return new Response(body, size ? { headers: { "content-length": String(size) } } : undefined);
};

// A server that takes the request and never answers.
const silent = (_url: string, { signal }: RequestInit) =>
  new Promise<Response>((_resolve, reject) => signal!.addEventListener("abort", () => reject(new Error("aborted"))));

afterEach(() => vi.unstubAllGlobals());

describe("download", () => {
  it("tells the share received as it comes", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => answer([25, 25, 50], 100)));
    const shares: number[] = [];
    const file = await download("/a", { onShare: (share) => shares.push(share) });
    expect(shares).toEqual([0.25, 0.5, 1, 1]);
    expect(file.size).toBe(100);
  });

  it("tries again after a failure, then gives the file", async () => {
    const fetcher = vi.fn().mockRejectedValueOnce(new TypeError("offline")).mockResolvedValueOnce(answer([10]));
    vi.stubGlobal("fetch", fetcher);
    expect((await download("/a", { pauses: [1] })).size).toBe(10);
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it("gives up on a silent server instead of waiting for ever", async () => {
    const fetcher = vi.fn(silent);
    vi.stubGlobal("fetch", fetcher);
    await expect(download("/a", { silence: 10, pauses: [1, 1] })).rejects.toBeInstanceOf(DownloadError);
    expect(fetcher).toHaveBeenCalledTimes(3);
  });

  it("stops at once when the visitor leaves", async () => {
    const fetcher = vi.fn(silent);
    vi.stubGlobal("fetch", fetcher);
    const leaving = new AbortController();
    const wait = download("/a", { signal: leaving.signal, pauses: [1] });
    leaving.abort();
    await expect(wait).rejects.not.toBeInstanceOf(DownloadError);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
});

describe("progressOf", () => {
  it("counts each file for its weight and never goes back", () => {
    const seen: number[] = [];
    const of = progressOf({ big: 3, small: 1 }, (share) => seen.push(share));
    of("small")(1);
    of("big")(0.5);
    of("big")(0);
    of("big")(1);
    expect(seen).toEqual([0.25, 0.625, 1]);
  });
});
