import { useEffect, useRef, type RefObject } from "react";
import styles from "./LogCanvas.module.css";

export interface IntroState {
  zoom: number;
  pixel: number;
}

interface LogCanvasProps {
  bare: ImageBitmap | null;
  moss: ImageBitmap | null;
  introRef: RefObject<IntroState>;
}

interface Stamp {
  x: number;
  y: number;
  strength: number;
  born: number;
}

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const BRUSH_RADIUS_DESIGN_PX = 240;
const MASK_SCALE = 0.5;
const STAMP_STEP_RATIO = 0.12;
const MOVE_STAMP_STRENGTH = 0.5;
const REST_STAMP_STRENGTH = 0.32;
const REST_INTERVAL_SEC = 0.05;
const DECAY_TAU_SEC = 0.45;
const MIN_STAMP_ALPHA = 0.004;
const MAX_DPR = 2;
const PIXEL_EPSILON = 1.001;
const TOUCH_MEDIA_QUERY = "(hover: none)";

function drawBrushSprite(brushCanvas: HTMLCanvasElement, radiusPx: number) {
  const r = Math.max(1, radiusPx);
  const size = r * 2;
  brushCanvas.width = size;
  brushCanvas.height = size;
  const bCtx = brushCanvas.getContext("2d");
  if (!bCtx) return;

  const grad = bCtx.createRadialGradient(r, r, 0, r, r, r);
  grad.addColorStop(0, "rgba(0, 0, 0, 1)");
  grad.addColorStop(0.45, "rgba(0, 0, 0, 0.85)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");

  bCtx.clearRect(0, 0, size, size);
  bCtx.fillStyle = grad;
  bCtx.fillRect(0, 0, size, size);
}

export function LogCanvas({ bare, moss, introRef }: LogCanvasProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const clipBoxRef = useRef<HTMLDivElement>(null);
  const imageBoxRef = useRef<HTMLDivElement>(null);
  const probeRef = useRef<HTMLDivElement>(null);

  const imagesRef = useRef<{ bare: ImageBitmap | null; moss: ImageBitmap | null }>({
    bare,
    moss,
  });

  useEffect(() => {
    imagesRef.current.bare = bare;
    imagesRef.current.moss = moss;
  }, [bare, moss]);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const clipBox = clipBoxRef.current;
    const imageBox = imageBoxRef.current;
    const probe = probeRef.current;
    if (!stage || !canvas || !clipBox || !imageBox || !probe) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const layerCanvas = document.createElement("canvas");
    const layerCtx = layerCanvas.getContext("2d");
    const maskCanvas = document.createElement("canvas");
    const maskCtx = maskCanvas.getContext("2d");
    const brushCanvas = document.createElement("canvas");
    const pixelCanvas = document.createElement("canvas");
    const pixelCtx = pixelCanvas.getContext("2d");
    if (!layerCtx || !maskCtx || !pixelCtx) return;

    let heroW = 0;
    let heroH = 0;
    let heroLeft = 0;
    let heroTop = 0;
    let dpr = 1;
    let unit = 1;
    let brushHalf = 0;
    let clipRect: Rect = { x: 0, y: 0, w: 0, h: 0 };
    let imgRect: Rect = { x: 0, y: 0, w: 0, h: 0 };

    const touchMq = window.matchMedia(TOUCH_MEDIA_QUERY);
    let fullMoss = touchMq.matches;
    const handleTouchChange = (e: MediaQueryListEvent) => {
      fullMoss = e.matches;
    };
    touchMq.addEventListener("change", handleTouchChange);

    const measure = () => {
      const stageRect = stage.getBoundingClientRect();
      heroW = stageRect.width;
      heroH = stageRect.height;
      heroLeft = stageRect.left;
      heroTop = stageRect.top;

      const cRect = clipBox.getBoundingClientRect();
      clipRect = {
        x: cRect.left - heroLeft,
        y: cRect.top - heroTop,
        w: cRect.width,
        h: cRect.height,
      };

      const iRect = imageBox.getBoundingClientRect();
      imgRect = {
        x: iRect.left - heroLeft,
        y: iRect.top - heroTop,
        w: iRect.width,
        h: iRect.height,
      };

      const probeW = probe.getBoundingClientRect().width;
      unit = probeW > 0 ? probeW / 100 : 1;
      dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);

      const devW = Math.round(heroW * dpr);
      const devH = Math.round(heroH * dpr);
      if (canvas.width !== devW || canvas.height !== devH) {
        canvas.width = devW;
        canvas.height = devH;
      }
      if (layerCanvas.width !== devW || layerCanvas.height !== devH) {
        layerCanvas.width = devW;
        layerCanvas.height = devH;
      }

      const maskW = Math.round(heroW * MASK_SCALE);
      const maskH = Math.round(heroH * MASK_SCALE);
      if (maskCanvas.width !== maskW || maskCanvas.height !== maskH) {
        maskCanvas.width = maskW;
        maskCanvas.height = maskH;
      }

      const nextBrushHalf = Math.max(
        1,
        Math.round(BRUSH_RADIUS_DESIGN_PX * unit * MASK_SCALE),
      );
      if (nextBrushHalf !== brushHalf) {
        brushHalf = nextBrushHalf;
        drawBrushSprite(brushCanvas, brushHalf);
      }
    };

    measure();

    const updateScrollOffset = () => {
      const stageRect = stage.getBoundingClientRect();
      heroLeft = stageRect.left;
      heroTop = stageRect.top;
    };

    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(stage);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", updateScrollOffset, { passive: true });

    let stamps: Stamp[] = [];
    let pointerInside = false;
    let hasPath = false;
    let pointerX = 0;
    let pointerY = 0;
    let lastX = 0;
    let lastY = 0;
    let travel = 0;
    let lastMoveTime = 0;
    let lastRestStampTime = 0;

    const handleMouseMove = (e: MouseEvent) => {
      const now = performance.now() / 1000;
      const px = e.clientX - heroLeft;
      const py = e.clientY - heroTop;
      pointerX = px;
      pointerY = py;
      pointerInside = true;
      lastMoveTime = now;

      if (!hasPath) {
        hasPath = true;
        lastX = px;
        lastY = py;
        travel = 0;
        lastRestStampTime = now;
        stamps.push({
          x: px,
          y: py,
          strength: MOVE_STAMP_STRENGTH,
          born: now,
        });
      }
    };

    const handleMouseOut = (e: MouseEvent) => {
      if (!e.relatedTarget) {
        pointerInside = false;
        hasPath = false;
        travel = 0;
      }
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("mouseout", handleMouseOut);

    let rafId = 0;

    const render = () => {
      rafId = requestAnimationFrame(render);

      if (
        heroW <= 0 ||
        heroH <= 0 ||
        canvas.width === 0 ||
        canvas.height === 0 ||
        layerCanvas.width === 0 ||
        layerCanvas.height === 0 ||
        maskCanvas.width === 0 ||
        maskCanvas.height === 0 ||
        brushCanvas.width === 0 ||
        brushCanvas.height === 0
      ) {
        return;
      }

      const now = performance.now() / 1000;
      const radius = BRUSH_RADIUS_DESIGN_PX * unit;

      if (!fullMoss && pointerInside && hasPath) {
        const dx = pointerX - lastX;
        const dy = pointerY - lastY;
        const dist = Math.hypot(dx, dy);

        if (dist > 0) {
          const step = radius * STAMP_STEP_RATIO;
          if (step > 0) {
            for (let d = step - travel; d <= dist; d += step) {
              stamps.push({
                x: lastX + (dx * d) / dist,
                y: lastY + (dy * d) / dist,
                strength: MOVE_STAMP_STRENGTH,
                born: now,
              });
            }
            travel = (travel + dist) % step;
          }
          lastX = pointerX;
          lastY = pointerY;
          lastRestStampTime = now;
        } else if (now - lastMoveTime >= REST_INTERVAL_SEC) {
          if (now - lastRestStampTime > 2) {
            lastRestStampTime = now - REST_INTERVAL_SEC;
          }
          while (now - lastRestStampTime >= REST_INTERVAL_SEC) {
            lastRestStampTime += REST_INTERVAL_SEC;
            stamps.push({
              x: pointerX,
              y: pointerY,
              strength: REST_STAMP_STRENGTH,
              born: lastRestStampTime,
            });
          }
        }
      }

      const { bare: bareImg, moss: mossImg } = imagesRef.current;
      if (!bareImg || !mossImg) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, heroW, heroH);
        return;
      }

      if (!fullMoss) {
        maskCtx.clearRect(0, 0, maskCanvas.width, maskCanvas.height);
        const alive: Stamp[] = [];
        for (let i = 0; i < stamps.length; i++) {
          const s = stamps[i];
          const a = s.strength * Math.exp(-(now - s.born) / DECAY_TAU_SEC);
          if (a < MIN_STAMP_ALPHA) continue;
          alive.push(s);
          maskCtx.globalAlpha = a;
          maskCtx.drawImage(
            brushCanvas,
            s.x * MASK_SCALE - brushHalf,
            s.y * MASK_SCALE - brushHalf,
          );
        }
        stamps = alive;
        maskCtx.globalAlpha = 1;
      }

      const { zoom, pixel } = introRef.current;
      const cx = imgRect.x + imgRect.w * 0.5;
      const cy = imgRect.y + imgRect.h * 0.5;
      const w = imgRect.w * zoom;
      const h = imgRect.h * zoom;
      const x0 = cx - w * 0.5;
      const y0 = cy - h * 0.5;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, heroW, heroH);
      ctx.save();
      ctx.beginPath();
      ctx.rect(clipRect.x, clipRect.y, clipRect.w, clipRect.h);
      ctx.clip();

      if (fullMoss) {
        ctx.drawImage(mossImg, x0, y0, w, h);
      } else {
        ctx.drawImage(bareImg, x0, y0, w, h);
        if (stamps.length > 0) {
          layerCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
          layerCtx.clearRect(0, 0, heroW, heroH);
          layerCtx.drawImage(mossImg, x0, y0, w, h);
          layerCtx.globalCompositeOperation = "destination-in";
          layerCtx.drawImage(maskCanvas, 0, 0, heroW, heroH);
          layerCtx.globalCompositeOperation = "source-over";

          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.drawImage(layerCanvas, 0, 0);
        }
      }

      ctx.restore();

      const blockSize = Math.pow(2, Math.max(0, pixel));
      if (blockSize > PIXEL_EPSILON) {
        const pw = Math.max(1, Math.ceil(heroW / blockSize));
        const ph = Math.max(1, Math.ceil(heroH / blockSize));
        if (pixelCanvas.width !== pw || pixelCanvas.height !== ph) {
          pixelCanvas.width = pw;
          pixelCanvas.height = ph;
        }

        pixelCtx.setTransform(1, 0, 0, 1, 0, 0);
        pixelCtx.clearRect(0, 0, pw, ph);
        pixelCtx.imageSmoothingEnabled = true;
        pixelCtx.drawImage(
          canvas,
          0,
          0,
          canvas.width,
          canvas.height,
          0,
          0,
          heroW / blockSize,
          heroH / blockSize,
        );

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, heroW, heroH);
        ctx.save();
        ctx.beginPath();
        ctx.rect(clipRect.x, clipRect.y, clipRect.w, clipRect.h);
        ctx.clip();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(
          pixelCanvas,
          0,
          0,
          pw,
          ph,
          0,
          0,
          pw * blockSize,
          ph * blockSize,
        );
        ctx.imageSmoothingEnabled = true;
        ctx.restore();
      }
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", updateScrollOffset);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseout", handleMouseOut);
      touchMq.removeEventListener("change", handleTouchChange);
    };
  }, [introRef]);

  return (
    <div ref={stageRef} className={styles.stage} aria-hidden="true">
      <canvas ref={canvasRef} className={styles.canvas} />
      <div ref={clipBoxRef} className={styles.clipBox}>
        <div ref={imageBoxRef} className={styles.imageBox} />
      </div>
      <div ref={probeRef} className={styles.unitProbe} />
    </div>
  );
}
