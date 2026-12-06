import { DependencyList, useLayoutEffect, useRef, useState } from "react";

export type BoardRect = { top: number; left: number; size: number };

/** Position of the chessboard element inside the returned ref's element; follows resizes and late renders. */
export function useBoardRect<T extends HTMLElement = HTMLDivElement>(enabled = true, deps: DependencyList = []) {
  const ref = useRef<T>(null);
  const [rect, setRect] = useState<BoardRect>();
  useLayoutEffect(() => {
    const wrap = ref.current;
    if (!wrap || !enabled) return;
    const measure = () => {
      const b = wrap.querySelector("[data-boardid]")?.getBoundingClientRect();
      const w = wrap.getBoundingClientRect();
      if (!b) return;
      const n = { top: b.top - w.top, left: b.left - w.left, size: b.width };
      setRect((o) => (o && o.top === n.top && o.left === n.left && o.size === n.size ? o : n));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(wrap);
    // the chessboard renders asynchronously: measure again once its element shows up
    const mo = new MutationObserver(measure);
    mo.observe(wrap, { childList: true, subtree: true });
    return () => {
      ro.disconnect();
      mo.disconnect();
    };
  }, [enabled, ...deps]); // eslint-disable-line react-hooks/exhaustive-deps
  return [ref, rect] as const;
}

/** Tracks an element's height and only ever lets it grow: used as minHeight so text changes never move what follows. */
export function useGrowOnlyHeight<T extends HTMLElement = HTMLDivElement>() {
  const ref = useRef<T>(null);
  const [height, setHeight] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    let width = el.clientWidth;
    const ro = new ResizeObserver(() => {
      // a different width reflows the text: start over instead of keeping a stale reserve
      if (el.clientWidth !== width) {
        width = el.clientWidth;
        el.style.minHeight = "";
        setHeight(0);
      }
      const h = Math.ceil(el.getBoundingClientRect().height);
      setHeight((o) => (h > o ? h : o));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, height] as const;
}
