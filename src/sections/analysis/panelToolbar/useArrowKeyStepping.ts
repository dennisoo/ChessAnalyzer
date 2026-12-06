import { useStore } from "jotai";
import { Chess } from "chess.js";
import { useEffect, useRef } from "react";
import { boardAtom, fastSteppingAtom, gameAtom } from "../states";
import { useChessActions } from "@/hooks/useChessActions";
import { playSoundFromMove } from "@/lib/sounds";

const REPEAT_MS = 25; // gehaltene Taste: max. ~40 Züge/s
const SOUND_MS = 80; // Zugsound beim Halten höchstens alle 80 ms (gleichmäßiges Ticken statt Rauschen)

// Ein einziger Pfeiltasten-Listener für die Analyse. Liest die Atome beim Tastendruck
// aus dem Store (kein Neu-Abonnieren pro Zug) und drosselt Auto-Repeat auf einen Schritt pro 25 ms.
export function useArrowKeyStepping() {
  const store = useStore();
  const { goToMove, resetToStartingPosition, setPgn } = useChessActions(boardAtom);
  const actions = useRef({ goToMove, resetToStartingPosition, setPgn });
  actions.current = { goToMove, resetToStartingPosition, setPgn };

  useEffect(() => {
    let pending = 0;
    let timer = 0;
    let last = 0;
    let lastSound = 0;

    const step = (dir: number) => {
      const board = store.get(boardAtom);
      const game = store.get(gameAtom);
      const bh = board.history();
      const gh = game.history();
      const onMain = bh.length <= gh.length && gh.slice(0, bh.length).join() === bh.join();
      if (onMain) {
        const target = Math.max(0, Math.min(gh.length, bh.length + dir));
        if (target !== bh.length) {
          const fast = store.get(fastSteppingAtom);
          actions.current.goToMove(target, game, { back: dir < 0, silent: fast });
          const now = performance.now();
          if (fast && now - lastSound >= SOUND_MS) {
            lastSound = now;
            // back: true -> kein Rochade-/Schach-Sound beim Zurückgehen (wie beim Einzelschritt)
            playSoundFromMove(game.history({ verbose: true })[dir > 0 ? target - 1 : target], { back: dir < 0 });
          }
        }
      } else if (dir < 0) {
        // Variante: einen Zug zurück
        const g = new Chess();
        g.loadPgn(board.pgn());
        const move = g.undo();
        if (move) playSoundFromMove(move, { back: true });
        store.set(boardAtom, g);
      }
    };

    // Nächster Schritt erst, wenn der vorige komplett gerendert ist. Sonst kommen Updates schneller, als React
    // fertig wird -> React zählt verschachtelte Updates hoch -> "Maximum update depth exceeded" (der Absturz).
    let busy = false;
    const release = () => {
      busy = false;
      if (pending) schedule();
    };
    const runStep = (dir: number) => {
      last = performance.now();
      busy = true;
      step(dir);
      // erst freigeben, wenn React alle Folge-Updates (Effekte, Brett-Bibliothek) erledigt hat und gemalt wurde
      // nach dem nächsten Paint (rAF + Task) statt requestIdleCallback: der wartet bei Dauerlast bis zu 200 ms
      requestAnimationFrame(() => setTimeout(release, 0));
    };
    const tick = () => {
      timer = 0;
      if (!pending || busy) return;
      const dir = pending;
      pending = 0;
      runStep(dir);
    };
    const schedule = () => {
      if (timer || busy) return;
      timer = window.setTimeout(tick, Math.max(0, REPEAT_MS - (performance.now() - last)));
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t?.closest?.("input, textarea, [contenteditable=true]")) return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        const dir = e.key === "ArrowRight" ? 1 : -1;
        if (!e.repeat) {
          pending = 0;
          runStep(dir);
          return;
        }
        if (!store.get(fastSteppingAtom)) store.set(fastSteppingAtom, true);
        pending = dir; // kein Aufstauen: höchstens ein Schritt pro Tick
        schedule();
      } else if (e.key === "ArrowDown" && !e.repeat) {
        e.preventDefault();
        if (store.get(boardAtom).history().length) actions.current.resetToStartingPosition();
      } else if (e.key === "ArrowUp" && !e.repeat) {
        e.preventDefault();
        const game = store.get(gameAtom);
        if (store.get(boardAtom).history().length < game.history().length) actions.current.setPgn(game.pgn());
      }
    };

    const stopFast = () => {
      pending = 0;
      if (store.get(fastSteppingAtom)) store.set(fastSteppingAtom, false);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") stopFast();
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", stopFast);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", stopFast);
      clearTimeout(timer);
      stopFast();
    };
  }, [store]);
}
