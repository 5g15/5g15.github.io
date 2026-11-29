interface FileProgress {
  loaded: number;
  total: number | null;
  done: boolean;
}

const ALLOWED_IMAGE_ORIGINS = new Set(["https://assets.uberdesigner.ai"]);
const ALLOWED_IMAGE_MIMES = new Set([
  "image/webp",
  "image/png",
  "image/jpeg",
  "image/avif",
]);
const MAX_IMAGE_BYTES = 15 * 1024 * 1024; // 15 MB per image cap against OOM DoS
const FETCH_TIMEOUT_MS = 15_000;

function assertAllowedImageUrl(rawUrl: string): string {
  const parsed = new URL(rawUrl, window.location.origin);
  const isSameOrigin = parsed.origin === window.location.origin;
  const isHttpsAllowed =
    parsed.protocol === "https:" && ALLOWED_IMAGE_ORIGINS.has(parsed.origin);

  if (!isSameOrigin && !isHttpsAllowed) {
    throw new Error(`Blocked image fetch from untrusted origin: ${parsed.origin}`);
  }
  return parsed.href;
}

function parseAllowedMime(headerValue: string | null): string {
  const mime = (headerValue ?? "").split(";")[0].trim().toLowerCase();
  if (!ALLOWED_IMAGE_MIMES.has(mime)) {
    throw new Error(`Blocked unexpected image MIME type: ${mime || "missing"}`);
  }
  return mime;
}

export async function loadImages(
  urls: readonly string[],
  onProgress?: (progress: number) => void,
  signal?: AbortSignal,
): Promise<ImageBitmap[]> {
  if (urls.length === 0) {
    onProgress?.(1);
    return [];
  }

  const files: FileProgress[] = urls.map(() => ({
    loaded: 0,
    total: null,
    done: false,
  }));

  let maxProgress = 0;

  const emitProgress = () => {
    if (signal?.aborted || !onProgress) return;

    const allHaveLength = files.every(
      (f) => f.total !== null && Number.isFinite(f.total) && f.total > 0,
    );

    let next: number;
    if (allHaveLength) {
      let loadedBytes = 0;
      let totalBytes = 0;
      for (const f of files) {
        loadedBytes += f.loaded;
        totalBytes += f.total as number;
      }
      next = totalBytes > 0 ? Math.min(1, loadedBytes / totalBytes) : 0;
    } else {
      let finished = 0;
      for (const f of files) {
        if (f.done) finished += 1;
      }
      next = finished / files.length;
    }

    if (next > maxProgress) {
      maxProgress = next;
      onProgress(maxProgress);
    }
  };

  const createdBitmaps: ImageBitmap[] = [];

  const loadOne = async (rawUrl: string, index: number): Promise<ImageBitmap> => {
    const validatedUrl = assertAllowedImageUrl(rawUrl);

    const requestController = new AbortController();
    const onParentAbort = () => requestController.abort();
    if (signal) {
      if (signal.aborted) {
        throw new DOMException("Aborted", "AbortError");
      }
      signal.addEventListener("abort", onParentAbort, { once: true });
    }
    const timeoutId = window.setTimeout(() => {
      requestController.abort();
    }, FETCH_TIMEOUT_MS);

    try {
      const response = await fetch(validatedUrl, {
        signal: requestController.signal,
        mode: "cors",
        credentials: "omit",
        referrerPolicy: "no-referrer",
        redirect: "error",
      });
      if (!response.ok) {
        throw new Error(`Failed to fetch image: HTTP ${response.status}`);
      }

      const contentType = parseAllowedMime(response.headers.get("content-type"));

      const headerLength = response.headers.get("content-length");
      const parsedLength = headerLength !== null ? Number(headerLength) : NaN;
      if (Number.isFinite(parsedLength) && parsedLength > 0) {
        if (parsedLength > MAX_IMAGE_BYTES) {
          throw new Error(`Image exceeds maximum allowed size (${MAX_IMAGE_BYTES} bytes)`);
        }
        files[index].total = parsedLength;
      }

      let blob: Blob;

      if (response.body) {
        const reader = response.body.getReader();
        const chunks: BlobPart[] = [];
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            if (value) {
              files[index].loaded += value.byteLength;
              if (files[index].loaded > MAX_IMAGE_BYTES) {
                throw new Error(`Image stream exceeded maximum allowed size (${MAX_IMAGE_BYTES} bytes)`);
              }
              chunks.push(value);
              emitProgress();
            }
          }
        } catch (err) {
          try {
            await reader.cancel();
          } catch {
            // ignore cancel errors on abort
          }
          throw err;
        }
        blob = new Blob(chunks, { type: contentType });
      } else {
        blob = await response.blob();
        if (blob.size > MAX_IMAGE_BYTES) {
          throw new Error(`Image exceeds maximum allowed size (${MAX_IMAGE_BYTES} bytes)`);
        }
        files[index].loaded = blob.size;
      }

      if (requestController.signal.aborted) {
        throw new DOMException("Aborted", "AbortError");
      }

      const bitmap = await createImageBitmap(blob);
      if (requestController.signal.aborted) {
        bitmap.close();
        throw new DOMException("Aborted", "AbortError");
      }

      createdBitmaps.push(bitmap);
      files[index].done = true;
      if (files[index].total !== null && files[index].loaded < files[index].total) {
        files[index].loaded = files[index].total;
      }
      emitProgress();
      return bitmap;
    } finally {
      window.clearTimeout(timeoutId);
      signal?.removeEventListener("abort", onParentAbort);
    }
  };

  try {
    return await Promise.all(urls.map((url, index) => loadOne(url, index)));
  } catch (err) {
    for (const bitmap of createdBitmaps) {
      bitmap.close();
    }
    throw err;
  }
}
