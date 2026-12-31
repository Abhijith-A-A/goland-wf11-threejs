import { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { VENUE_IMAGES, type Lang } from "@/data/siteConfig";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const SLIDES = [
  {
    src: VENUE_IMAGES.laserWestern,
    title: {
      en: "Two-Level Western Main Street Arena",
      he: "זירה דו-קומתית בעיצוב מערב פרוע",
    },
    caption: {
      en: "Real timber cover, saloon facades, barrels and an overhead catwalk for up to 24 players.",
      he: "מחסות עץ אמיתיים, חזיתות סאלון, חביות וגשר תצפית עליון לעד 24 שחקנים.",
    },
  },
  {
    src: VENUE_IMAGES.laserEntrance,
    title: {
      en: "Rustic Timber & Basalt Entrance",
      he: "כניסת עץ ואבן בזלת חמימה",
    },
    caption: {
      en: "Stepping straight off the bowling floor into our themed two-level arena.",
      he: "נכנסים ישר מרחבת הבאולינג לתוך זירת האקשן הדו-קומתית.",
    },
  },
  {
    src: VENUE_IMAGES.laserMezzanine,
    title: {
      en: "Mezzanine Vantage Overlook",
      he: "תצפית מהגלריה העליונה",
    },
    caption: {
      en: "Two full levels with stone cover walls and electronic vest scoring.",
      he: "שתי קומות מלאות עם קירות מחסה מאבן וניקוד אלקטרוני באפודים.",
    },
  },
];

export function LaserGalleryCarousel({ lang }: { lang: Lang }) {
  const isRtl = lang === "he";
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    direction: isRtl ? "rtl" : "ltr",
    align: "center",
  });
  const [selectedIndex, setSelectedIndex] = useState(0);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.reInit({ direction: isRtl ? "rtl" : "ltr", loop: true, align: "center" });
    onSelect();
    emblaApi.on("select", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi, isRtl, onSelect]);

  return (
    <div className="flex flex-col gap-4">
      <div className="overflow-hidden rounded-[1.6rem]" ref={emblaRef}>
        <div className="flex">
          {SLIDES.map((slide, idx) => (
            <div key={idx} className="min-w-0 flex-[0_0_100%] px-1">
              <figure className="lodge-photo-frame bg-[#1d1510]">
                <img
                  src={slide.src}
                  alt={slide.title[lang]}
                  className="aspect-[16/10] w-full object-cover"
                  loading="eager"
                />
                <figcaption className="relative z-10 flex flex-col gap-1 border-t border-[#d9922c]/25 bg-[#1b140f]/95 px-4 py-3 text-[#f5efe3]">
                  <span className="font-display text-base font-bold text-[#f3be5e]">
                    {slide.title[lang]}
                  </span>
                  <span className="text-sm text-[#d9ccb7]">{slide.caption[lang]}</span>
                </figcaption>
              </figure>
            </div>
          ))}
        </div>
      </div>

      {/* Thumb-friendly 48x48+ swipe controls + dot state indicator */}
      <div className="flex items-center justify-between gap-3">
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => emblaApi?.scrollPrev()}
          aria-label={isRtl ? "תמונה קודמת" : "Previous photo"}
          className="tactile-press size-12 rounded-full border-[#d9922c]/45 bg-[#231912]/90 text-[#f5efe3] hover:bg-[#332419]"
        >
          {isRtl ? <ChevronRight className="size-5" /> : <ChevronLeft className="size-5" />}
        </Button>

        <div className="flex items-center gap-2" role="tablist" aria-label={isRtl ? "גלריית לייזר טאג" : "Laser tag gallery"}>
          {SLIDES.map((_, idx) => (
            <button
              key={idx}
              type="button"
              role="tab"
              aria-selected={selectedIndex === idx}
              aria-label={`${idx + 1} / ${SLIDES.length}`}
              onClick={() => emblaApi?.scrollTo(idx)}
              className={cn(
                "h-3 rounded-full transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3be5e]",
                selectedIndex === idx
                  ? "w-8 bg-[#d9922c]"
                  : "w-3 bg-[#f5efe3]/30 hover:bg-[#f5efe3]/55"
              )}
            />
          ))}
        </div>

        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => emblaApi?.scrollNext()}
          aria-label={isRtl ? "תמונה הבאה" : "Next photo"}
          className="tactile-press size-12 rounded-full border-[#d9922c]/45 bg-[#231912]/90 text-[#f5efe3] hover:bg-[#332419]"
        >
          {isRtl ? <ChevronLeft className="size-5" /> : <ChevronRight className="size-5" />}
        </Button>
      </div>
    </div>
  );
}
