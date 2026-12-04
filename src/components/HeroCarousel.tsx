import { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import banner1 from "@/assets/banner1.webp";
import banner2 from "@/assets/banner2.webp";
import { cn } from "@/lib/utils";

const SLIDES = [
  { src: banner1, alt: "MEGA Marketplace — Buy and sell across Algeria's 69 Wilayas" },
  { src: banner2, alt: "MEGA Marketplace — Cars, Real Estate, Phones and Electronics in DZD" },
];

export function HeroCarousel(): React.JSX.Element {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: "start" });
  const [selected, setSelected] = useState(0);

  const scrollTo = useCallback(
    (idx: number): void => {
      emblaApi?.scrollTo(idx);
    },
    [emblaApi],
  );

  useEffect(() => {
    let cleanup: (() => void) | undefined;
    if (emblaApi !== undefined) {
      const onSelect = (): void => {
        setSelected(emblaApi.selectedScrollSnap());
      };
      onSelect();
      emblaApi.on("select", onSelect);
      const timer = window.setInterval(() => {
        emblaApi.scrollNext();
      }, 3500);
      cleanup = () => {
        window.clearInterval(timer);
        emblaApi.off("select", onSelect);
      };
    }
    return cleanup;
  }, [emblaApi]);

  return (
    <section className="relative bg-card">
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex">
          {SLIDES.map((slide) => (
            <div key={slide.src} className="relative flex-[0_0_100%] min-w-0">
              <img
                src={slide.src}
                alt={slide.alt}
                className="block w-full h-[210px] sm:h-[280px] md:h-[340px] object-cover object-center select-none"
                draggable={false}
              />
            </div>
          ))}
        </div>
      </div>
      <div className="absolute bottom-4 start-1/2 -translate-x-1/2 flex items-center gap-2">
        {SLIDES.map((slide, idx) => (
          <button
            key={slide.src}
            type="button"
            onClick={() => {
              scrollTo(idx);
            }}
            aria-label={`Slide ${idx + 1}`}
            className={cn(
              "rounded-full transition-all duration-300",
              selected === idx ? "w-6 h-2 bg-card" : "w-2 h-2 bg-card/60 hover:bg-card/80",
            )}
          />
        ))}
      </div>
    </section>
  );
}
