import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Images } from "lucide-react";
import { contentAssetUrl } from "@/lib/utils";
import table from "@/assets/customer-gallery/wedding-table.jpg";
import entrance from "@/assets/customer-gallery/wedding-entrance.jpg";
import stage from "@/assets/customer-gallery/wedding-stage.jpg";
import tableDetail from "@/assets/customer-gallery/wedding-table-detail.jpg";
import venue from "@/assets/customer-gallery/wedding-venue.jpg";
import bouquet from "@/assets/customer-gallery/wedding-bouquet.jpg";
import ceremony from "@/assets/customer-gallery/wedding-ceremony.jpg";

export interface CustomerGallerySlide {
  source: string;
  label: string;
}

const defaultSlides: CustomerGallerySlide[] = [
  { source: table, label: "Bàn tiệc được chăm chút từng chi tiết" },
  { source: entrance, label: "Lối vào tiệc cưới rực rỡ sắc hoa" },
  { source: stage, label: "Sân khấu và không gian nghi lễ" },
  { source: tableDetail, label: "Bàn trà và quà khách" },
  { source: venue, label: "Không gian rạp cưới tại gia" },
  { source: bouquet, label: "Hoa cưới và khoảnh khắc cô dâu" },
  { source: ceremony, label: "Không gian lễ cưới trọn vẹn" },
];

export const CustomerWeddingGallery = ({ slides = defaultSlides }: { slides?: CustomerGallerySlide[] }) => {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const go = (step: number) => setActive((current) => (current + step + slides.length) % slides.length);

  useEffect(() => {
    if (active >= slides.length) setActive(0);
  }, [active, slides.length]);

  useEffect(() => {
    if (paused || slides.length < 2) return;
    const timer = window.setInterval(() => go(1), 4800);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  if (!slides.length) return null;

  return <div className="customer-gallery" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
    <div className="customer-gallery__viewport">
      {slides.map((slide, index) => <img key={`${slide.source}-${index}`} src={contentAssetUrl(slide.source)} alt={slide.label} className={`customer-gallery__slide ${index === active ? "customer-gallery__slide--active" : ""}`} onError={(event) => { event.currentTarget.src = defaultSlides[index % defaultSlides.length]!.source; }} />)}
      <div className="customer-gallery__shade" />
      <div className="customer-gallery__caption"><Images className="h-4 w-4 text-champagne-300" /><span>{slides[active]!.label}</span></div>
      <button type="button" className="customer-gallery__control customer-gallery__control--left" aria-label="Ảnh trước" onClick={() => go(-1)}><ChevronLeft className="h-5 w-5" /></button>
      <button type="button" className="customer-gallery__control customer-gallery__control--right" aria-label="Ảnh tiếp theo" onClick={() => go(1)}><ChevronRight className="h-5 w-5" /></button>
    </div>
    <div className="customer-gallery__dots" aria-label="Chọn ảnh trong gallery">{slides.map((slide, index) => <button type="button" key={`${slide.source}-dot-${index}`} aria-label={`Xem ảnh ${index + 1}`} aria-current={index === active} className={index === active ? "customer-gallery__dot customer-gallery__dot--active" : "customer-gallery__dot"} onClick={() => setActive(index)} />)}</div>
  </div>;
};
