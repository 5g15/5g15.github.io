interface FileProgress {
  loaded: number;
  total: number | null;
  done: boolean;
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

  const loadOne = async (url: string, index: number): Promise<ImageBitmap> => {
    const response = await fetch(url, { signal, mode: "cors" });
    if (!response.ok) {
      throw new Error(`Failed to fetch ${url}: ${response.status} ${response.statusText}`);
    }

    const headerLength = response.headers.get("content-length");
    const parsedLength = headerLength !== null ? Number(headerLength) : NaN;
    if (Number.isFinite(parsedLength) && parsedLength > 0) {
      files[index].total = parsedLength;
    }

    const contentType = response.headers.get("content-type") ?? "image/webp";
    let blob: Blob;

    if (response.body) {
      const reader = response.body.getReader();
      const chunks: BlobPart[] = [];
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value) {
            chunks.push(value);
            files[index].loaded += value.byteLength;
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
      files[index].loaded = blob.size;
    }

    if (signal?.aborted) {
      throw new DOMException("Aborted", "AbortError");
    }

    const bitmap = await createImageBitmap(blob);
    if (signal?.aborted) {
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
