import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import { fileService } from "../../service/services";

// Bound simultaneous video decoders and first-time Discord reads.
const waiting = [];
let active = 0;

function runNext() {
  while (active < 2 && waiting.length) {
    const { signal, load } = waiting.shift();
    if (signal.aborted) continue;
    active++;
    load().finally(() => {
      active--;
      runNext();
    });
  }
}

async function capture(file, video, signal) {
  const url = await fileService.mediaUrl(file.id, "preview");
  signal.throwIfAborted();
  const media = video ? document.createElement("video") : new Image();
  media.crossOrigin = "anonymous";
  try {
    await new Promise((resolve, reject) => {
      const abort = () => reject(signal.reason);
      signal.addEventListener("abort", abort, { once: true });
      media.onerror = () => reject(new Error("Unsupported preview"));
      if (video) {
        media.muted = true;
        media.preload = "metadata";
        media.onloadedmetadata = () => {
          media.currentTime = Math.min(2, media.duration * 0.1) || 0;
        };
        media.onseeked = resolve;
      } else {
        media.onload = resolve;
      }
      media.src = url;
    });
    const width = video ? media.videoWidth : media.naturalWidth;
    const height = video ? media.videoHeight : media.naturalHeight;
    const scale = Math.min(1, 640 / width, 640 / height);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const context = canvas.getContext("2d");
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(media, 0, 0, canvas.width, canvas.height);
    return await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", 0.8));
  } finally {
    media.removeAttribute("src");
    if (video) media.load();
  }
}

export default function FileThumbnail({ file, fallback: Icon }) {
  const container = useRef(null);
  const [src, setSrc] = useState(null);
  const video = file.type.startsWith("video/");

  useEffect(() => {
    if (!video && !file.type.startsWith("image/")) return;
    const controller = new AbortController();
    let objectUrl;
    async function load() {
      const timer = setTimeout(() => controller.abort(), 45000);
      const { signal } = controller;
      try {
        const cached = await fileService.getThumbnail(file.id, signal);
        const blob = cached || await capture(file, video, signal);
        if (signal.aborted || !blob) return;
        objectUrl = URL.createObjectURL(blob);
        setSrc(objectUrl);
        if (!cached) await fileService.saveThumbnail(file.id, blob);
      } catch {
        // Keep the file usable if decoding or caching fails.
      } finally {
        clearTimeout(timer);
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      waiting.push({ signal: controller.signal, load });
      runNext();
    });
    observer.observe(container.current);
    return () => {
      observer.disconnect();
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [file.id, file.type, video]);

  return (
    <div ref={container} className="absolute inset-0 grid place-items-center">
      {src ? (
        <>
          <img src={src} alt="" className="absolute inset-0 h-full w-full object-cover"
            data-testid={`file-thumbnail-${file.id}`} onError={() => setSrc(null)} />
          {video && (
            <span className="absolute bottom-2 left-2 grid size-7 place-items-center rounded-full bg-black/65 text-white">
              <Play className="size-3.5 fill-current" aria-label="Video" />
            </span>
          )}
        </>
      ) : (
        <Icon className="size-6 text-foreground" aria-hidden="true" />
      )}
    </div>
  );
}
