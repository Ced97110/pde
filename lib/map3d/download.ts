// The files of the map, downloaded byte by byte so that the visitor can be told how far the loading has come, and so
// that a silent network ends in another try, then in a message, never in an endless wait.

// The network is at fault, not the browser: trying again makes sense.
export class DownloadError extends Error {}

interface Options {
  // Share of the file received so far, from 0 to 1.
  onShare?(share: number): void;
  signal?: AbortSignal;
  // Without a single byte for this long, the try is given up.
  silence?: number;
  // The waits before each new try: as many tries as waits, plus the first.
  pauses?: number[];
}

const SILENCE = 12_000;
const PAUSES = [500, 2000];

export async function download(url: string, { onShare, signal, silence = SILENCE, pauses = PAUSES }: Options = {}): Promise<Blob> {
  for (let attempt = 0; ; attempt++) {
    signal?.throwIfAborted();
    try {
      return await once(url, silence, onShare, signal);
    } catch {
      signal?.throwIfAborted();
      if (attempt >= pauses.length) throw new DownloadError(url);
      await new Promise((resolve) => setTimeout(resolve, pauses[attempt]));
    }
  }
}

async function once(url: string, silence: number, onShare?: (share: number) => void, signal?: AbortSignal): Promise<Blob> {
  const control = new AbortController();
  const stop = () => control.abort();
  signal?.addEventListener("abort", stop, { once: true });
  let timer = setTimeout(stop, silence);
  try {
    const response = await fetch(url, { signal: control.signal });
    if (!response.ok || !response.body) throw new Error(String(response.status));
    // Absent or wrong when the server compresses on the way: the share then jumps to 1 at the end.
    const size = response.headers.get("content-encoding") ? 0 : Number(response.headers.get("content-length"));
    const parts: BlobPart[] = [];
    let received = 0;
    const reader = response.body.getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      clearTimeout(timer);
      timer = setTimeout(stop, silence);
      parts.push(value);
      received += value.byteLength;
      if (size) onShare?.(Math.min(1, received / size));
    }
    onShare?.(1);
    return new Blob(parts, { type: response.headers.get("content-type") ?? "" });
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", stop);
  }
}

// One number for several files, each counted for its weight. It never goes back, even when a file starts again.
export function progressOf(weights: Record<string, number>, onProgress: (share: number) => void) {
  const total = Object.values(weights).reduce((sum, weight) => sum + weight, 0);
  const shares: Record<string, number> = {};
  let best = 0;
  return (file: string) => (share: number) => {
    shares[file] = share;
    const now = Object.entries(shares).reduce((sum, [name, done]) => sum + weights[name] * done, 0) / total;
    if (now <= best) return;
    best = now;
    onProgress(Math.min(1, best));
  };
}
