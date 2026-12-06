import { useEffect, useState } from "react";

// Nutzbare Breite der Seite: Inhaltsbreite von <main>. Existiert schon beim
// ersten Render (die Seiten-Grids noch nicht), daher kein 500px-Startwert mehr.
const getContentWidth = (): number => {
  const main = document.querySelector("main");
  if (!main) return 500;
  const cs = getComputedStyle(main);
  return main.clientWidth - parseFloat(cs.paddingLeft || "0") - parseFloat(cs.paddingRight || "0");
};

export const useScreenSize = () => {
  const [screenSize, setScreenSize] = useState(() => ({
    width: getContentWidth(),
    height: window ? window.innerHeight - 120 : 500,
  }));

  useEffect(() => {
    const mainDiv = document.querySelector("main");
    if (!mainDiv) return;

    const observer = new ResizeObserver(() => {
      const width = getContentWidth();
      setScreenSize((prev) => (prev.width === width ? prev : { ...prev, width }));
    });
    observer.observe(mainDiv);

    return () => {
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const handleResize = () => {
      setScreenSize((prev) => ({
        ...prev,
        height: window.innerHeight - 100,
      }));
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return screenSize;
};
