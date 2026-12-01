import { useEffect, useRef, useState } from "react";
import ringsImage from "@/assets/wedding-rings-hero.jpg";

export const InteractiveRingsImage = ({ className = "", source }: { className?: string; source?: string }) => {
  const frame = useRef<HTMLDivElement>(null);
  const [pointer, setPointer] = useState({ x: 0, y: 0, active: false });

  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    const move = (event: PointerEvent) => {
      const rect = element.getBoundingClientRect();
      setPointer({ x: ((event.clientX - rect.left) / rect.width - 0.5) * 2, y: ((event.clientY - rect.top) / rect.height - 0.5) * 2, active: true });
    };
    const leave = () => setPointer({ x: 0, y: 0, active: false });
    element.addEventListener("pointermove", move, { passive: true });
    element.addEventListener("pointerleave", leave, { passive: true });
    return () => { element.removeEventListener("pointermove", move); element.removeEventListener("pointerleave", leave); };
  }, []);

  const scale = pointer.active ? 1.08 : 1;
  const translateX = pointer.x * 10;
  const translateY = pointer.y * 6;
  const rotate = pointer.x * 1.8;

  return <div ref={frame} className={`interactive-rings ${className}`} aria-hidden="true"><img src={source || ringsImage} alt="" draggable={false} onError={(event) => { event.currentTarget.src = ringsImage; }} style={{ transform: `translate3d(calc(-50% + ${translateX}px), calc(-50% + ${translateY}px), 0) scale(${scale}) rotate(${rotate}deg)` }} /></div>;
};
