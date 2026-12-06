// Selbsttest für isLegalPosition (echte App-Funktion): node --experimental-strip-types scripts/check-legal-position.mjs
import "./ts-loader.mjs";
import assert from "node:assert";
const { isLegalPosition: legal } = await import("../src/lib/chess.ts");
assert(legal("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"));
assert(legal("r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1"));
assert(legal("4k3/8/8/8/8/8/8/4K3 b - - 0 1"));
assert(!legal("4k3/8/8/8/8/8/8/K3K3 w - - 0 1")); // zwei weiße Könige
assert(!legal("8/8/8/8/8/8/8/4K3 w - - 0 1")); // kein schwarzer König
assert(!legal("4k3/8/8/8/8/8/4R3/4K3 w - - 0 1")); // Schwarz im Schach, Weiß am Zug
assert(!legal("P3k3/8/8/8/8/8/8/4K3 w - - 0 1")); // Bauer auf Reihe 8
assert(!legal("4k3/8/8/8/8/8/8/p3K3 w - - 0 1")); // Bauer auf Reihe 1
assert(!legal("8/8/8/8/8/8/4k3/4K3 w - - 0 1")); // Könige nebeneinander
assert(!legal("4k3/8/8/8/8/PPPPPPPP/P7/4K3 w - - 0 1")); // 9 Bauern
assert(!legal("4k3/8/8/8/QQQQQQQQ/QQQQQQQQ/8/4K3 w - - 0 1")); // 16 Damen
assert(!legal("4k3/pppppppp/8/8/8/8/PPPPPPPP/QQK5 w - - 0 1")); // Damen ohne fehlende Bauern
assert(legal("4k3/8/8/8/8/8/PPPPPP2/QQQK4 w - - 0 1")); // 3 Damen, 2 Bauern fehlen
assert(!legal("4k3/8/8/8/8/8/8/4K3 w KQkq - 0 1")); // Rochaderechte ohne Türme
assert(!legal("r3k2r/8/8/8/8/8/8/R3K3 w KQkq - 0 1")); // kein Turm auf h1
console.log("isLegalPosition ok");
