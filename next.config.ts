import { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";

const nextConfig = (phase: string): NextConfig => ({
  output: phase === PHASE_PRODUCTION_BUILD ? "export" : undefined,
  trailingSlash: false,
  reactStrictMode: true,
  reactCompiler: true,
  // kein "N"-Dev-Indikator im Fenster
  devIndicators: false,
  images: {
    unoptimized: true,
  },
});

export default nextConfig;
