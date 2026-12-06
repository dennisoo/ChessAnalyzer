import type { IconifyIcon } from "@/components/icon";

/**
 * Own bullet icon (time class "bullet"): broad, round-nosed and slightly tilted.
 * Colors via currentColor (the `color` prop), lighter/darker parts through opacity.
 */
export const BULLET_ICON: IconifyIcon = {
  width: 24,
  height: 24,
  body: `<g transform="rotate(35 12 12)" fill="currentColor">
    <path d="M7.2 10.2C7.2 5.6 9.2 2.4 12 1.4c2.8 1 4.8 4.2 4.8 8.8z"/>
    <path d="M8.9 9.2c.2-3.1 1.3-5.3 2.9-6.4-.9 1.6-1.4 3.8-1.4 6.4z" fill="#fff" opacity=".45"/>
    <rect x="7.2" y="10.9" width="9.6" height="8.4" rx=".8" opacity=".72"/>
    <rect x="8.2" y="12" width="1.6" height="6.2" rx=".8" fill="#fff" opacity=".3"/>
    <rect x="6.4" y="19.9" width="11.2" height="2.7" rx="1"/>
  </g>`,
};
