import { useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import PhotoLightbox from "../PhotoLightbox";

interface PhotoSliderProps {
  photos: string[];
  alt: string;
}

export default function PhotoSlider({ photos = [], alt }: PhotoSliderProps) {
  const [current, setCurrent] = useState(0);
  const [loaded, setLoaded] = useState<Record<number, boolean>>({});
  const [failed, setFailed] = useState<Record<number, boolean>>({});
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const list = Array.isArray(photos) && photos.length > 0 ? photos : ["/main.jpg"];
  const rawUrl = list[current] || "/main.jpg";
  const activeUrl = failed[current] ? "/main.jpg" : rawUrl;

  function prev(e: React.MouseEvent) {
    e.stopPropagation();
    setCurrent((c) => (c === 0 ? list.length - 1 : c - 1));
  }

  function next(e: React.MouseEvent) {
    e.stopPropagation();
    setCurrent((c) => (c === list.length - 1 ? 0 : c + 1));
  }

  function openLightbox(e: React.MouseEvent) {
    e.stopPropagation();
    setLightboxOpen(true);
  }

  return (
    <>
      <div
        onClick={openLightbox}
        className="relative w-full aspect-[4/3] bg-zinc-100 overflow-hidden group cursor-zoom-in"
      >
        {!loaded[current] && (
          <div className="absolute inset-0 bg-zinc-200 animate-pulse z-10" />
        )}

        {/* Subtle blurred ambient backdrop so non-4:3 photos have no harsh empty bars */}
        <img
          src={activeUrl}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-35 pointer-events-none select-none"
        />

        <img
          src={activeUrl}
          alt={`${alt} — фото ${current + 1}`}
          referrerPolicy="no-referrer"
          className={`absolute inset-0 z-[1] w-full h-full object-contain transition-opacity duration-300 ${
            loaded[current] ? "opacity-100" : "opacity-0"
          }`}
          loading="lazy"
          onLoad={() => setLoaded((prev) => ({ ...prev, [current]: true }))}
          onError={() => {
            if (!failed[current]) {
              setFailed((prev) => ({ ...prev, [current]: true }));
            }
            setLoaded((prev) => ({ ...prev, [current]: true }));
          }}
        />

        {/* Expand Photo Button */}
        <button
          type="button"
          onClick={openLightbox}
          aria-label="Открыть фото на весь экран"
          title="Открыть фото"
          className="absolute top-3 right-3 z-[2] w-8 h-8 bg-white/90 hover:bg-white text-zinc-800 border border-zinc-200/90 rounded-md flex items-center justify-center shadow-xs opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200 cursor-pointer"
        >
          <Maximize2 size={14} />
        </button>

        {list.length > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Предыдущее фото"
              className="absolute left-2 top-1/2 -translate-y-1/2 z-[2] w-8 h-8 bg-black/55 hover:bg-black/75 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Следующее фото"
              className="absolute right-2 top-1/2 -translate-y-1/2 z-[2] w-8 h-8 bg-black/55 hover:bg-black/75 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer"
            >
              <ChevronRight size={16} />
            </button>

            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-[2] flex gap-1">
              {list.slice(0, 6).map((_, i) => (
                <button
                  type="button"
                  key={i}
                  aria-label={`Фото ${i + 1}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrent(i);
                  }}
                  className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                    i === current ? "bg-white w-3" : "bg-white/60 w-1.5"
                  }`}
                />
              ))}
            </div>

            <div className="absolute bottom-2 left-2 z-[2] bg-black/60 text-white text-xs px-2 py-0.5 rounded-md tabular-nums">
              {current + 1}/{list.length}
            </div>
          </>
        )}
      </div>

      <PhotoLightbox
        photos={list}
        initialIndex={current}
        isOpen={lightboxOpen}
        alt={alt}
        onClose={() => setLightboxOpen(false)}
        onIndexChange={setCurrent}
      />
    </>
  );
}
