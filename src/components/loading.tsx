import { useEffect, useRef, useState } from "react";
import { ThemeConfig } from "../App";

interface LoadingProps {
  theme: ThemeConfig;
  label?: string;
  sublabel?: string;
  size?: "auto" | "xs" | "sm" | "md" | "lg" | "xl";
  variant?: "inline" | "container" | "fullscreen";
}

const EXPLICIT_PX: Record<Exclude<LoadingProps["size"], "auto" | undefined>, number> = {
  xs: 18,
  sm: 28,
  md: 76,
  lg: 112,
  xl: 148,
};

export default function Loading({
  theme,
  label = "Syncing Workspace",
  sublabel = "Preparing your tasks and timeline",
  size = "auto",
  variant = "container",
}: LoadingProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const [measuredPx, setMeasuredPx] = useState<number>(
    variant === "inline" ? 18 : variant === "fullscreen" ? 124 : 112
  );

  useEffect(() => {
    if (size !== "auto") {
      setMeasuredPx(EXPLICIT_PX[size]);
      return;
    }

    const computeAdaptiveSize = () => {
      if (variant === "inline") {
        const parent = hostRef.current?.parentElement;
        const computedFont = parseFloat(
          (parent ? window.getComputedStyle(parent).fontSize : "14") || "14"
        );
        setMeasuredPx(Math.max(16, Math.min(28, Math.round(computedFont * 1.3))));
        return;
      }

      if (variant === "fullscreen") {
        const minViewport = Math.min(window.innerWidth, window.innerHeight);
        setMeasuredPx(Math.max(108, Math.min(156, Math.round(minViewport * 0.16))));
        return;
      }

      const outerContainer = wrapperRef.current?.parentElement || wrapperRef.current;
      if (!outerContainer) return;

      const rect = outerContainer.getBoundingClientRect();
      const limitingDim = Math.min(
        rect.width || window.innerWidth,
        rect.height || window.innerHeight
      );

      // Scales prominently between 96px and 144px in page containers
      const scaled = Math.round(limitingDim * 0.24);
      setMeasuredPx(Math.max(96, Math.min(144, scaled)));
    };

    computeAdaptiveSize();

    const observer = new ResizeObserver(() => computeAdaptiveSize());
    const target =
      variant === "inline"
        ? hostRef.current?.parentElement
        : wrapperRef.current?.parentElement || wrapperRef.current;

    if (target) observer.observe(target);
    window.addEventListener("resize", computeAdaptiveSize);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", computeAdaptiveSize);
    };
  }, [size, variant]);

  const isCompact = measuredPx <= 30;
  const ringStroke = Math.max(2, Number((measuredPx * 0.032).toFixed(2)));

  const stage = (
    <>
      <style>{`
        @keyframes chrono-gyro-1 {
          0%   { transform: rotateX(70deg) rotateY(-20deg) rotateZ(0deg); }
          50%  { transform: rotateX(58deg) rotateY(24deg) rotateZ(180deg); }
          100% { transform: rotateX(70deg) rotateY(-20deg) rotateZ(360deg); }
        }
        @keyframes chrono-gyro-2 {
          0%   { transform: rotateX(-62deg) rotateY(38deg) rotateZ(360deg); }
          50%  { transform: rotateX(-72deg) rotateY(-28deg) rotateZ(180deg); }
          100% { transform: rotateX(-62deg) rotateY(38deg) rotateZ(0deg); }
        }
        @keyframes chrono-gyro-3 {
          0%   { transform: rotateX(22deg) rotateY(74deg) rotateZ(0deg); }
          50%  { transform: rotateX(-22deg) rotateY(64deg) rotateZ(180deg); }
          100% { transform: rotateX(22deg) rotateY(74deg) rotateZ(360deg); }
        }
        @keyframes chrono-halo-spin {
          0%   { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes chrono-nucleus-3d {
          0%, 100% {
            transform: translateZ(0px) scale(0.9) rotate(0deg);
            border-radius: 36% 64% 58% 42% / 46% 38% 62% 54%;
          }
          50% {
            transform: translateZ(12px) scale(1.12) rotate(180deg);
            border-radius: 62% 38% 42% 58% / 54% 62% 38% 46%;
          }
        }
        @keyframes chrono-pulse-aura {
          0%, 100% { opacity: 0.45; transform: scale(0.92); }
          50%      { opacity: 0.85; transform: scale(1.18); }
        }
        @keyframes chrono-wave-dot {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.35; }
          40%           { transform: translateY(-4px); opacity: 1; }
        }
        @keyframes chrono-shimmer-line {
          0%   { transform: translateX(-120%); }
          100% { transform: translateX(120%); }
        }
      `}</style>

      <div
        ref={hostRef}
        className={`inline-flex ${
          variant === "inline"
            ? "flex-row items-center gap-2.5"
            : "flex-col items-center text-center gap-5"
        } select-none`}
      >
        {/* 3D Perspective Stage */}
        <div
          className="relative flex items-center justify-center shrink-0"
          style={{
            width: `${measuredPx}px`,
            height: `${measuredPx}px`,
            perspective: `${measuredPx * 4.5}px`,
          }}
        >
          {/* Deep Volumetric Glow */}
          <div
            className="absolute -inset-3 rounded-full pointer-events-none"
            style={{
              background: `radial-gradient(circle, ${theme.accent}66 0%, ${theme.accentSoft} 50%, transparent 74%)`,
              filter: `blur(${Math.max(6, measuredPx * 0.18)}px)`,
              animation: "chrono-pulse-aura 3s ease-in-out infinite",
            }}
          />

          {/* Outer Glassmorphic Bezel & Rotating Conic Sweep (shown on medium/large) */}
          {!isCompact && (
            <>
              <div
                className="absolute inset-0 rounded-full"
                style={{
                  border: `1px solid ${theme.borderColor}`,
                  backgroundColor: `${theme.cardBg}66`,
                  boxShadow: `inset 0 0 ${measuredPx * 0.18}px ${theme.accentSoft}`,
                }}
              />
              <div
                className="absolute -inset-0.5 rounded-full opacity-70 pointer-events-none"
                style={{
                  background: `conic-gradient(from 0deg, transparent 0%, ${theme.accent} 25%, transparent 50%)`,
                  maskImage: "radial-gradient(transparent 64%, black 66%)",
                  WebkitMaskImage: "radial-gradient(transparent 64%, black 66%)",
                  animation: "chrono-halo-spin 3.4s linear infinite",
                }}
              />
            </>
          )}

          {/* 3D World Container */}
          <div
            className="relative w-full h-full flex items-center justify-center"
            style={{ transformStyle: "preserve-3d" }}
          >
            {/* Gyro Ring 1 + Glowing Photon Satellite */}
            <div
              className="absolute inset-[10%] rounded-full"
              style={{
                border: `${ringStroke}px solid transparent`,
                borderTopColor: theme.accent,
                borderRightColor: `${theme.accent}99`,
                transformStyle: "preserve-3d",
                animation: "chrono-gyro-1 2.2s cubic-bezier(0.55, 0.08, 0.45, 0.92) infinite",
              }}
            >
              <span
                className="absolute rounded-full"
                style={{
                  width: `${Math.max(4, measuredPx * 0.095)}px`,
                  height: `${Math.max(4, measuredPx * 0.095)}px`,
                  top: `-${Math.max(2, measuredPx * 0.04)}px`,
                  left: "50%",
                  transform: "translateX(-50%)",
                  backgroundColor: theme.accent,
                  boxShadow: `0 0 ${Math.max(8, measuredPx * 0.24)}px ${theme.accent}`,
                }}
              />
            </div>

            {/* Gyro Ring 2: Counter-Rotating Meridian */}
            <div
              className="absolute inset-[18%] rounded-full"
              style={{
                border: `${ringStroke}px solid transparent`,
                borderBottomColor: theme.accent,
                borderLeftColor: theme.textMuted,
                opacity: 0.9,
                transformStyle: "preserve-3d",
                animation: "chrono-gyro-2 2.9s linear infinite",
              }}
            />

            {/* Gyro Ring 3: Dashed Chronometer Track */}
            {measuredPx >= 24 && (
              <div
                className="absolute inset-[14%] rounded-full"
                style={{
                  border: `${Math.max(1.25, ringStroke * 0.7)}px dashed ${theme.accent}75`,
                  transformStyle: "preserve-3d",
                  animation: "chrono-gyro-3 3.8s ease-in-out infinite",
                }}
              />
            )}

            {/* Levitating 3D Liquid Core */}
            <div
              className="relative flex items-center justify-center"
              style={{
                width: `${Math.max(7, measuredPx * 0.28)}px`,
                height: `${Math.max(7, measuredPx * 0.28)}px`,
                background: `radial-gradient(circle at 30% 30%, #ffffffdd, ${theme.accent})`,
                boxShadow: `0 0 ${Math.max(10, measuredPx * 0.3)}px ${theme.accent}, inset 0 0 ${
                  measuredPx * 0.08
                }px #ffffff`,
                animation: "chrono-nucleus-3d 2.6s ease-in-out infinite",
              }}
            />
          </div>
        </div>

        {/* Typography */}
        {(label || sublabel) && (
          <div className={`flex flex-col ${variant === "inline" ? "items-start" : "items-center"}`}>
            {label && (
              <div className="inline-flex items-baseline">
                <span
                  className={`${
                    isCompact
                      ? "text-xs font-medium"
                      : "text-base font-semibold"
                  } tracking-tight`}
                  style={{ color: variant === "inline" ? "currentColor" : theme.textPrimary }}
                >
                  {label}
                </span>
                <span className="inline-flex items-center gap-1 ml-1.5">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className="w-1.5 h-1.5 rounded-full inline-block"
                      style={{
                        backgroundColor: variant === "inline" ? "currentColor" : theme.accent,
                        animation: "chrono-wave-dot 1.2s ease-in-out infinite",
                        animationDelay: `${i * 0.16}s`,
                      }}
                    />
                  ))}
                </span>
              </div>
            )}

            {sublabel && variant !== "inline" && !isCompact && (
              <span
                className="text-xs mt-1 max-w-xs leading-relaxed"
                style={{ color: theme.textSecondary }}
              >
                {sublabel}
              </span>
            )}
          </div>
        )}
      </div>
    </>
  );

  if (variant === "inline") {
    return stage;
  }

  if (variant === "fullscreen") {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-xl transition-colors duration-300"
        style={{ backgroundColor: `${theme.outerBg}CC` }}
      >
        <div
          className="relative overflow-hidden px-12 py-10 rounded-3xl border shadow-2xl"
          style={{
            backgroundColor: theme.cardBg,
            borderColor: theme.borderColor,
          }}
        >
          <div
            className="absolute top-0 left-0 right-0 h-0.5"
            style={{
              background: `linear-gradient(90deg, transparent, ${theme.accent}, transparent)`,
              animation: "chrono-shimmer-line 2.2s ease-in-out infinite",
            }}
          />
          {stage}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={wrapperRef}
      className="w-full h-full min-h-105 flex-1 flex items-center justify-center p-10"
    >
      {stage}
    </div>
  );
}