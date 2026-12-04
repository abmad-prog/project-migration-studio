import { useState } from "react";
import { Close, Content, Overlay, Portal, Root, Title } from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from "lucide-react";
import { useI18n } from "@/lib/i18n";

interface ImageLightboxProps {
  images: ReadonlyArray<string>;
  index: number;
  title: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onIndexChange: (index: number) => void;
}

const SWIPE_DISTANCE = 50;
const BUTTON_CLASS =
  "w-11 h-11 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/30";

export function ImageLightbox({
  images,
  index,
  title,
  open,
  onOpenChange,
  onIndexChange,
}: ImageLightboxProps): React.JSX.Element {
  const { t, isRtl } = useI18n();
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const many = images.length > 1;

  function step(delta: number): void {
    setZoomed(false);
    onIndexChange((index + delta + images.length) % images.length);
  }

  /**
   * Zoom around the pointer, so moving it pans across the photo.
   *
   * @param element - Box the position is measured against.
   * @param x - Pointer position from the left of the viewport.
   * @param y - Pointer position from the top of the viewport.
   */
  function follow(element: Element, x: number, y: number): void {
    const box = element.getBoundingClientRect();
    if (box.width === 0 || box.height === 0) {
      return;
    }
    const percentX = Math.min(100, Math.max(0, ((x - box.left) / box.width) * 100));
    const percentY = Math.min(100, Math.max(0, ((y - box.top) / box.height) * 100));
    setOrigin(`${percentX}% ${percentY}%`);
  }

  return (
    <Root
      open={open}
      onOpenChange={(next) => {
        setZoomed(false);
        onOpenChange(next);
      }}
    >
      <Portal>
        <Overlay className="fixed inset-0 z-[60] bg-black/95" />
        <Content
          aria-describedby={undefined}
          onKeyDown={(e) => {
            if (many && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
              const forward = (e.key === "ArrowRight") !== isRtl;
              step(forward ? 1 : -1);
            }
          }}
          className="fixed inset-0 z-[60] flex flex-col outline-none"
        >
          <Title className="sr-only">
            {t("photoGallery")}: {title}
          </Title>
          <div className="flex items-center justify-between gap-3 p-3 text-white">
            <span dir="ltr" className="text-sm font-semibold">
              {index + 1} / {images.length}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setOrigin("50% 50%");
                  setZoomed((z) => !z);
                }}
                aria-label={zoomed ? t("zoomOut") : t("zoomIn")}
                className={BUTTON_CLASS}
              >
                {zoomed ? <ZoomOut size={20} /> : <ZoomIn size={20} />}
              </button>
              <Close aria-label={t("closeLabel")} className={BUTTON_CLASS}>
                <X size={20} />
              </Close>
            </div>
          </div>

          <div
            className="flex-1 min-h-0 overflow-hidden flex items-center justify-center touch-none"
            onTouchStart={(e) => {
              setTouchStart(e.touches[0]?.clientX ?? null);
            }}
            onTouchEnd={(e) => {
              const end = e.changedTouches[0]?.clientX;
              if (zoomed || !many || touchStart === null || end === undefined) {
                return;
              }
              const moved = end - touchStart;
              if (Math.abs(moved) >= SWIPE_DISTANCE) {
                step(moved < 0 === isRtl ? -1 : 1);
              }
            }}
          >
            <img
              src={images[index]}
              alt={`${title} (${index + 1})`}
              draggable={false}
              onClick={(e) => {
                follow(e.currentTarget, e.clientX, e.clientY);
                setZoomed((z) => !z);
              }}
              onPointerMove={(e) => {
                // While zoomed the box is scaled, so measure the unscaled parent.
                const frame = e.currentTarget.parentElement;
                if (zoomed && frame !== null) {
                  follow(frame, e.clientX, e.clientY);
                }
              }}
              style={{ transformOrigin: origin }}
              className={
                zoomed
                  ? "w-full h-full object-contain scale-[2.5] cursor-zoom-out"
                  : "w-full h-full object-contain cursor-zoom-in transition-transform"
              }
            />
          </div>

          {many && (
            <div className="flex items-center justify-center gap-6 p-3">
              <button
                type="button"
                onClick={() => {
                  step(-1);
                }}
                aria-label={t("previousPhoto")}
                className={BUTTON_CLASS}
              >
                <ChevronLeft size={22} className="rtl:rotate-180" />
              </button>
              <button
                type="button"
                onClick={() => {
                  step(1);
                }}
                aria-label={t("nextPhoto")}
                className={BUTTON_CLASS}
              >
                <ChevronRight size={22} className="rtl:rotate-180" />
              </button>
            </div>
          )}
        </Content>
      </Portal>
    </Root>
  );
}
