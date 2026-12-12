import { getDesktopBridge } from "./desktop";

/** Android app (android/app/src/main/assets/bridge.js sets the platform) */
export const isAndroidApp = (): boolean => getDesktopBridge()?.platform === "android";

/**
 * Phone layout: the Android app, or a browser window of phone width. Never the Windows app:
 * it always has the desktop bridge without a platform, whatever its window or zoom size.
 */
export const isPhone = (): boolean =>
  typeof window !== "undefined" && (isAndroidApp() || (!getDesktopBridge() && window.innerWidth < 600));

/** Action bar that stays in thumb reach above the bottom navigation while the page scrolls */
export const phoneBarSx = {
  position: "sticky",
  bottom: "var(--ca-nav-h)",
  zIndex: 3,
  // panels of some themes are translucent: opaque page color underneath
  background: "linear-gradient(var(--ca-panel), var(--ca-panel)), var(--ca-bg)",
  borderTop: "1px solid var(--ca-border)",
} as const;
