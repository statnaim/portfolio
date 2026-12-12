import React, { useEffect, useRef, useState } from 'react';
import { Check, RotateCw, X, ZoomIn, ZoomOut } from 'lucide-react';

interface ImageCropModalProps {
  file: File | null;
  aspectRatio?: number;
  title?: string;
  onCancel: () => void;
  onConfirm: (croppedFile: File) => void;
}

export function ImageCropModal({
  file,
  aspectRatio = 1,
  title = 'Crop & Adjust Image',
  onCancel,
  onConfirm,
}: ImageCropModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0, origX: 0, origY: 0 });
  const [processing, setProcessing] = useState(false);

  const previewWidth = aspectRatio >= 1.4 ? 360 : 280;
  const previewHeight = Math.round(previewWidth / aspectRatio);

  useEffect(() => {
    if (!file) {
      setImg(null);
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    const loaded = new Image();
    loaded.onload = () => {
      setImg(loaded);
      setZoom(1);
      setRotation(0);
      setOffset({ x: 0, y: 0 });
    };
    loaded.src = objectUrl;
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = previewWidth;
    canvas.height = previewHeight;

    ctx.clearRect(0, 0, previewWidth, previewHeight);
    ctx.fillStyle = '#0B1220';
    ctx.fillRect(0, 0, previewWidth, previewHeight);

    const rotRad = (rotation * Math.PI) / 180;
    const isRotated90 = rotation % 180 !== 0;
    const naturalW = isRotated90 ? img.naturalHeight : img.naturalWidth;
    const naturalH = isRotated90 ? img.naturalWidth : img.naturalHeight;

    const baseScale = Math.max(previewWidth / naturalW, previewHeight / naturalH);
    const scale = baseScale * zoom;

    ctx.save();
    ctx.translate(previewWidth / 2 + offset.x, previewHeight / 2 + offset.y);
    ctx.rotate(rotRad);
    ctx.drawImage(
      img,
      (-img.naturalWidth * scale) / 2,
      (-img.naturalHeight * scale) / 2,
      img.naturalWidth * scale,
      img.naturalHeight * scale,
    );
    ctx.restore();
  }, [img, zoom, rotation, offset, previewWidth, previewHeight]);

  if (!file) return null;

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      origX: offset.x,
      origY: offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragging) return;
    setOffset({
      x: dragStartRef.current.origX + (e.clientX - dragStartRef.current.x),
      y: dragStartRef.current.origY + (e.clientY - dragStartRef.current.y),
    });
  };

  const handlePointerUp = () => setDragging(false);

  const handleExport = () => {
    if (!img) return;
    setProcessing(true);

    const outW = aspectRatio >= 1.4 ? 1280 : 640;
    const outH = Math.round(outW / aspectRatio);
    const outCanvas = document.createElement('canvas');
    outCanvas.width = outW;
    outCanvas.height = outH;
    const ctx = outCanvas.getContext('2d');
    if (!ctx) {
      setProcessing(false);
      return;
    }

    const ratioScale = outW / previewWidth;
    const rotRad = (rotation * Math.PI) / 180;
    const isRotated90 = rotation % 180 !== 0;
    const naturalW = isRotated90 ? img.naturalHeight : img.naturalWidth;
    const naturalH = isRotated90 ? img.naturalWidth : img.naturalHeight;
    const baseScale = Math.max(previewWidth / naturalW, previewHeight / naturalH);
    const scale = baseScale * zoom * ratioScale;

    ctx.fillStyle = '#0B1220';
    ctx.fillRect(0, 0, outW, outH);
    ctx.save();
    ctx.translate(outW / 2 + offset.x * ratioScale, outH / 2 + offset.y * ratioScale);
    ctx.rotate(rotRad);
    ctx.drawImage(
      img,
      (-img.naturalWidth * scale) / 2,
      (-img.naturalHeight * scale) / 2,
      img.naturalWidth * scale,
      img.naturalHeight * scale,
    );
    ctx.restore();

    const targetMime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
    const baseName = file.name.replace(/\.[^.]+$/, '');
    const ext = targetMime === 'image/png' ? 'png' : 'jpg';

    outCanvas.toBlob(
      (blob) => {
        setProcessing(false);
        if (!blob) return;
        const cropped = new File([blob], `${baseName}-cropped.${ext}`, {
          type: targetMime,
          lastModified: Date.now(),
        });
        onConfirm(cropped);
      },
      targetMime,
      0.92,
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111C2E] p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">{title}</h3>
          <button
            type="button"
            onClick={onCancel}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          Drag image to reposition, zoom or rotate, then upload the cropped result.
        </p>

        <div className="flex justify-center">
          <div className="relative overflow-hidden rounded-2xl border-2 border-[#14B8A6]/60 shadow-inner">
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="block touch-none cursor-grab active:cursor-grabbing"
              style={{ width: previewWidth, height: previewHeight }}
            />
          </div>
        </div>

        <div className="space-y-3 pt-1">
          <div className="flex items-center gap-3">
            <ZoomOut className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
            <input
              type="range"
              min={1}
              max={3}
              step={0.05}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              aria-label="Zoom"
              className="flex-1 accent-[#14B8A6]"
            />
            <ZoomIn className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
          </div>

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setRotation((r) => (r + 90) % 360)}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#14B8A6] cursor-pointer"
            >
              <RotateCw className="w-3.5 h-3.5 text-[#14B8A6]" aria-hidden="true" />
              Rotate 90°
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={processing}
                onClick={handleExport}
                className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl bg-[#14B8A6] hover:bg-[#0D9488] text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
              >
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                {processing ? 'Processing...' : 'Crop & Upload'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
