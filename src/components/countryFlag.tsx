import { Icon } from "@/components/icon";

/** Länderflagge als Bild (Windows kann Flaggen-Emojis nicht darstellen) */
export default function CountryFlag({
  code,
  height = 14,
}: {
  code?: string;
  height?: number;
}) {
  if (!code || code.startsWith("X")) return null;
  return (
    // ssr: draw at once when the flag is already loaded (iconify v5 otherwise waits for mount -> pop-in on tab switch)
    <Icon
      ssr
      icon={`flag:${code.toLowerCase()}-4x3`}
      height={height}
      width={Math.round((height * 4) / 3)}
      style={{ borderRadius: 2, flexShrink: 0 }}
    />
  );
}
