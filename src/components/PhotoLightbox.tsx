import { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import { X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from "lucide-react";

interface PhotoLightboxProps {
  photos: string[];
  initialIndex: number;
  isOpen: boolean;
  alt: string;
  onClose: () => void;
  onIndexChange?: (index: number) => void;
}

export default function PhotoLightbox({
  photos,
  initialIndex,
  isOpen,
  alt,
  onClose,
  onIndexChange,
}: PhotoLightboxProps) {
  const list = Array.isArray(photos) && photos.length > 0 ? photos : ["/main.jpg"];
  const [index, setIndex] = useState(initialIndex);
  const [zoomed, setZoomed] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (isOpen) {
      const safeIdx = Math.min(Math.max(initialIndex, 0), list.length - 1);
      setIndex(safeIdx);
      setZoomed(false);
    }
  }, [isOpen, initialIndex, list.length]);

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowLeft") {
        setZoomed(false);
        setIndex((prev) => {
          const next = prev === 0 ? list.length - 1 : prev - 1;
          onIndexChange?.(next);
          return next;
        });
      } else if (e.key === "ArrowRight") {
        setZoomed(false);
        setIndex((prev) => {
          const next = prev === list.length - 1 ? 0 : prev + 1;
          onIndexChange?.(next);
          return next;
        });
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, list.length, onClose, onIndexChange]);

  if (!isOpen || typeof document === "undefined") return null;

  function goPrev(e?: React.MouseEvent) {
    e?.stopPropagation();
    setZoomed(false);
    setIndex((prev) => {
      const next = prev === 0 ? list.length - 1 : prev - 1;
      onIndexChange?.(next);
      return next;
    });
  }

  function goNext(e?: React.MouseEvent) {
    e?.stopPropagation();
    setZoomed(false);
    setIndex((prev) => {
      const next = prev === list.length - 1 ? 0 : prev + 1;
      onIndexChange?.(next);
      return next;
    });
  }

  function selectIndex(i: number, e?: React.MouseEvent) {
    e?.stopPropagation();
    setZoomed(false);
    setIndex(i);
    onIndexChange?.(i);
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[120] bg-zinc-950/95 backdrop-blur-md flex flex-col select-none"
      role="dialog"
      aria-modal="true"
      aria-label={`Просмотр фото: ${alt}`}
      onClick={onClose}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null || zoomed) return;
        const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
        const delta = endX - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(delta) > 45) {
          if (delta > 0) goPrev();
          else goNext();
        }
      }}
    >
      {/* Top Bar */}
      <div
        className="flex items-center justify-between gap-4 px-4 sm:px-6 py-3.5 text-white border-b border-white/10 shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0 flex items-center gap-3">
          <span className="text-xs sm:text-sm font-mono font-semibold text-white/90 bg-white/10 px-2.5 py-1 rounded tabular-nums shrink-0">
            {index + 1} / {list.length}
          </span>
          <span className="text-xs sm:text-sm text-white/80 font-medium truncate">
            {alt}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setZoomed((z) => !z)}
            aria-label={zoomed ? "Уменьшить фото" : "Увеличить фото"}
            className="w-9 h-9 rounded-md bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            {zoomed ? <ZoomOut size={18} /> : <ZoomIn size={18} />}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть просмотр"
            className="w-9 h-9 rounded-md bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>
      </div>

      {/* Main Stage */}
      <div className="relative flex-1 min-h-0 flex items-center justify-center p-3 sm:p-6 overflow-hidden">
        <div
          className={`w-full h-full flex items-center justify-center ${
            zoomed ? "overflow-auto cursor-zoom-out" : "overflow-hidden cursor-zoom-in"
          }`}
          onClick={(e) => {
            e.stopPropagation();
            setZoomed((z) => !z);
          }}
        >
          <img
            src={list[index] || "/main.jpg"}
            alt={`${alt} — фото ${index + 1}`}
            referrerPolicy="no-referrer"
            onError={(e) => {
              if (e.currentTarget.dataset.fb) return;
              e.currentTarget.dataset.fb = "1";
              e.currentTarget.src = "/main.jpg";
            }}
            className={`transition-transform duration-200 rounded ${
              zoomed
                ? "max-w-none max-h-none w-auto h-auto scale-150 origin-center"
                : "max-w-full max-h-full w-auto h-auto object-contain"
            }`}
          />
        </div>

        {list.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Предыдущее фото"
              className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/60 hover:bg-black/85 border border-white/15 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft size={22} />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Следующее фото"
              className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/60 hover:bg-black/85 border border-white/15 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight size={22} />
            </button>
          </>
        )}
      </div>

      {/* Bottom Thumbnail Strip */}
      {list.length > 1 && (
        <div
          className="px-4 sm:px-6 py-3 border-t border-white/10 bg-black/40 shrink-0 overflow-x-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center gap-2 pb-0.5 w-max mx-auto">
            {list.map((url, i) => (
              <button
                key={i}
                type="button"
                onClick={(e) => selectIndex(i, e)}
                aria-label={`Показать фото ${i + 1}`}
                className={`relative w-14 h-10 sm:w-16 sm:h-12 rounded overflow-hidden shrink-0 border-2 transition-all cursor-pointer bg-zinc-900 ${
                  i === index
                    ? "border-orange-500 opacity-100"
                    : "border-transparent opacity-55 hover:opacity-90"
                }`}
              >
                <img
                  src={url}
                  alt={`${alt} миниатюра ${i + 1}`}
                  className="w-full h-full object-contain"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    if (e.currentTarget.dataset.fb) return;
                    e.currentTarget.dataset.fb = "1";
                    e.currentTarget.src = "/main.jpg";
                  }}
                />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>,
    document.body
  );
}
