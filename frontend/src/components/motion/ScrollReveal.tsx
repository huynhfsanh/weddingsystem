import { useEffect, useRef, useState, type ReactNode } from "react";

export const ScrollReveal = ({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) => {
  const element = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!element.current || !("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    }, { rootMargin: "0px 0px -8%", threshold: 0.12 });
    observer.observe(element.current);
    return () => observer.disconnect();
  }, []);

  return <div ref={element} style={{ transitionDelay: `${delay}ms` }} className={`scroll-reveal ${visible ? "scroll-reveal--visible" : ""} ${className}`}>{children}</div>;
};
