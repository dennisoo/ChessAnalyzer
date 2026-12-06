import { addCollection, Icon as BaseIcon, IconifyJSON, iconLoaded, IconProps } from "@iconify/react";
import { useEffect, useState } from "react";
import bundle from "@/lib/icons/iconBundle.json";

export type { IconifyIcon } from "@iconify/react";

// All UI icons ship with the app (scripts/build-icons.mjs): no network fetch, no pop-in.
(bundle as unknown as IconifyJSON[]).forEach((c) => addCollection(c));

let flagsPromise: Promise<void> | null = null;
const loadFlags = () =>
  (flagsPromise ??= fetch("/icons/flags.json")
    .then((r) => r.json())
    .then((c: IconifyJSON) => void addCollection(c))
    .catch(() => {
      flagsPromise = null;
    }));

/** Iconify icon drawn in the first frame (`ssr`), from the local bundle. Flags load from a local file once. */
export function Icon(props: IconProps) {
  const name = typeof props.icon === "string" ? props.icon : "";
  const isFlag = name.startsWith("flag:");
  const [, rerender] = useState(0);
  useEffect(() => {
    if (isFlag && !iconLoaded(name)) loadFlags().then(() => rerender((n) => n + 1));
  }, [isFlag, name]);
  return <BaseIcon ssr {...props} />;
}
