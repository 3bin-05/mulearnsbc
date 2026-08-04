"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

type CountdownUnitKey = "days" | "hours" | "minutes" | "seconds";
type CountdownVariant = "modern" | "digital" | "minimal" | "classic";
type CountdownSize = "sm" | "md" | "lg";

type TimeLeft = Record<CountdownUnitKey, number>;

export type CountdownAnimationStyle = "roll" | "fade" | "flip";

export interface AnimatedCountdownProps {
  /** Target date to count down to */
  targetDate?: Date | string | number;
  /** Visual theme variant */
  variant?: CountdownVariant;
  /** Countdown digit animation engine style */
  animationStyle?: CountdownAnimationStyle;
  /** Show days unit */
  showDays?: boolean;
  /** Show hours unit */
  showHours?: boolean;
  /** Show minutes unit */
  showMinutes?: boolean;
  /** Show seconds unit */
  showSeconds?: boolean;
  /** Order of displayed units */
  unitOrder?: CountdownUnitKey[];
  /** Custom background color */
  backgroundColor?: string;
  /** Custom accent color (CSS color string) */
  accentColor?: string;
  /** Additional container classes */
  className?: string;
  /** Inner container override classes */
  containerClassName?: string;
  /** Unit box override classes */
  unitClassName?: string;
  /** Accent line/glow override classes */
  accentClassName?: string;
  /** Label text override classes */
  labelClassName?: string;
  /** Number text override classes */
  numberClassName?: string;
  /** Separator character (defaults to ':') */
  separator?: string;
  /** Whether to show separators between units */
  showSeparators?: boolean;
  /** Completion message shown when timer hits zero */
  completionMessage?: string;
  /** Callback fired when timer reaches zero */
  onComplete?: () => void;
  /** Static mode (disables live interval updates) */
  staticMode?: boolean;
  /** Initial static time for static mode or fallback */
  initialStaticTime?: Partial<TimeLeft>;
  /** Compact mode flag */
  compact?: boolean;
  /** Sizing preset */
  size?: CountdownSize;
  /** Accessible label */
  ariaLabel?: string;
}

const DEFAULT_STATIC_TIME: TimeLeft = {
  days: 2,
  hours: 9,
  minutes: 17,
  seconds: 36,
};

const UNIT_LABELS: Record<CountdownUnitKey, string> = {
  days: "DAYS",
  hours: "HOURS",
  minutes: "MINUTES",
  seconds: "SECONDS",
};

const variantClasses: Record<CountdownVariant, string> = {
  modern:
    "border border-purple-200/80 bg-white text-purple-600 shadow-[0_10px_35px_-5px_rgba(124,58,237,0.12)] rounded-[22px]",
  digital:
    "border-cyan-400/20 bg-zinc-950 text-white shadow-2xl shadow-cyan-500/10",
  minimal: "border-transparent bg-transparent shadow-none text-purple-600",
  classic: "border border-purple-200/80 bg-white text-purple-600 shadow-md rounded-[22px]",
};

const unitVariantClasses: Record<CountdownVariant, string> = {
  modern:
    "border-none bg-transparent text-purple-600 px-3.5 py-2.5 sm:px-5 sm:py-3",
  digital:
    "border-cyan-400/20 bg-cyan-400/[0.055] font-mono shadow-[0_0_28px_-18px_rgba(34,211,238,0.9)] transition hover:border-cyan-300/40 hover:bg-cyan-400/[0.09]",
  minimal: "border-transparent bg-transparent transition hover:bg-purple/10",
  classic:
    "border-none bg-transparent text-purple-600 px-3.5 py-2.5 sm:px-5 sm:py-3",
};

const sizeClasses: Record<CountdownSize, { container: string; unit: string; number: string; label: string }> = {
  sm: {
    container: "p-2",
    unit: "min-w-[4rem] px-3.5 py-2.5 sm:min-w-[4.8rem] sm:px-5 sm:py-3",
    number: "text-2xl sm:text-3xl",
    label: "text-[10px]",
  },
  md: {
    container: "p-2.5 sm:p-3",
    unit: "min-w-[4.8rem] px-4 py-3 sm:min-w-[5.6rem] sm:px-6",
    number: "text-3xl sm:text-4xl",
    label: "text-[10px] sm:text-[11px]",
  },
  lg: {
    container: "p-3 sm:p-4",
    unit: "min-w-[5.2rem] px-5 py-4 sm:min-w-[6.5rem] sm:px-7 sm:py-5",
    number: "text-4xl sm:text-5xl",
    label: "text-[11px] sm:text-xs",
  },
};

function toDateTime(value: AnimatedCountdownProps["targetDate"]) {
  if (!value) return null;
  const time = value instanceof Date ? value.getTime() : new Date(value).getTime();
  return Number.isFinite(time) ? time : null;
}

function getTimeLeft(targetDate?: AnimatedCountdownProps["targetDate"]): TimeLeft {
  const target = toDateTime(targetDate);
  if (!target) return DEFAULT_STATIC_TIME;

  const total = Math.max(0, target - Date.now());
  const secondsTotal = Math.floor(total / 1000);
  const days = Math.floor(secondsTotal / 86400);
  const hours = Math.floor((secondsTotal % 86400) / 3600);
  const minutes = Math.floor((secondsTotal % 3600) / 60);
  const seconds = secondsTotal % 60;

  return { days, hours, minutes, seconds };
}

function isFinished(time: TimeLeft) {
  return time.days === 0 && time.hours === 0 && time.minutes === 0 && time.seconds === 0;
}

function format(value: number) {
  return String(Math.max(0, value)).padStart(2, "0");
}

function useVisibleUnits({
  showDays,
  showHours,
  showMinutes,
  showSeconds,
  unitOrder,
}: Required<Pick<AnimatedCountdownProps, "showDays" | "showHours" | "showMinutes" | "showSeconds" | "unitOrder">>) {
  return React.useMemo(() => {
    const enabled = {
      days: showDays,
      hours: showHours,
      minutes: showMinutes,
      seconds: showSeconds,
    };
    return unitOrder.filter((unit) => enabled[unit]);
  }, [showDays, showHours, showMinutes, showSeconds, unitOrder]);
}

function SingleDigit({
  digit,
  className,
  animationStyle = "roll",
}: {
  digit: string;
  className?: string;
  animationStyle?: CountdownAnimationStyle;
}) {
  const reduceMotion = useReducedMotion() === true;

  if (reduceMotion) {
    return <span className="inline-block leading-none">{digit}</span>;
  }

  if (animationStyle === "fade") {
    return (
      <span className="relative inline-flex items-center justify-center min-w-[0.58em] h-[1em] overflow-hidden tabular-nums select-none leading-none">
        <AnimatePresence initial={false}>
          <motion.span
            key={digit}
            initial={{ opacity: 0, scale: 0.9, filter: "blur(2px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, scale: 1.08, filter: "blur(2px)" }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="absolute inset-0 flex items-center justify-center leading-none"
          >
            {digit}
          </motion.span>
        </AnimatePresence>
      </span>
    );
  }

  // Default: Slot Roll
  return (
    <span className="relative inline-flex items-center justify-center min-w-[0.58em] h-[1em] overflow-hidden tabular-nums select-none leading-none">
      <AnimatePresence initial={false}>
        <motion.span
          key={digit}
          initial={{ y: "100%", opacity: 0, scale: 0.92 }}
          animate={{ y: "0%", opacity: 1, scale: 1 }}
          exit={{ y: "-100%", opacity: 0, scale: 0.92 }}
          transition={{
            y: { type: "spring", stiffness: 360, damping: 30 },
            opacity: { duration: 0.16, ease: "easeInOut" },
            scale: { duration: 0.16, ease: "easeInOut" },
          }}
          className="absolute inset-0 flex items-center justify-center leading-none"
        >
          {digit}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function CountdownNumber({
  value,
  className,
  animationStyle = "roll",
}: {
  value: string;
  className?: string;
  animationStyle?: CountdownAnimationStyle;
}) {
  const digits = value.split("");

  return (
    <div className={cn("inline-flex items-center justify-center leading-none tracking-tight gap-0.5", className)}>
      {digits.map((digit, idx) => (
        <SingleDigit
          key={idx}
          digit={digit}
          className={className}
          animationStyle={animationStyle}
        />
      ))}
    </div>
  );
}

function CountdownUnit({
  unit,
  value,
  variant,
  animationStyle,
  size,
  unitClassName,
  numberClassName,
  labelClassName,
  accentClassName,
  index,
}: {
  unit: CountdownUnitKey;
  value: number;
  variant: CountdownVariant;
  animationStyle?: CountdownAnimationStyle;
  size: CountdownSize;
  unitClassName?: string;
  numberClassName?: string;
  labelClassName?: string;
  accentClassName?: string;
  index: number;
}) {
  const reduceMotion = useReducedMotion() === true;
  const sizePreset = sizeClasses[size];

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: reduceMotion ? 0 : index * 0.04, duration: 0.3, ease: "easeOut" }}
      className={cn(
        "relative flex flex-col items-center justify-center text-center",
        unitVariantClasses[variant],
        sizePreset.unit,
        unitClassName,
      )}
    >
      <CountdownNumber
        value={format(value)}
        animationStyle={animationStyle}
        className={cn(
          "font-extrabold leading-none tracking-tight text-[#7C3AED] font-sans",
          variant === "digital" && "font-mono text-cyan-100 drop-shadow-[0_0_18px_rgba(34,211,238,0.45)]",
          sizePreset.number,
          numberClassName,
        )}
      />
      <span
        className={cn(
          "mt-1.5 font-bold uppercase tracking-[0.16em] text-zinc-500 font-sans",
          variant === "digital" && "text-cyan-200/55",
          sizePreset.label,
          labelClassName,
        )}
      >
        {UNIT_LABELS[unit]}
      </span>
    </motion.div>
  );
}

export function AnimatedCountdown({
  targetDate,
  variant = "modern",
  animationStyle = "roll",
  showDays = true,
  showHours = true,
  showMinutes = true,
  showSeconds = true,
  unitOrder = ["days", "hours", "minutes", "seconds"],
  backgroundColor,
  accentColor,
  className,
  containerClassName,
  unitClassName,
  accentClassName,
  labelClassName,
  numberClassName,
  separator = ":",
  showSeparators = false,
  completionMessage = "⚡ Session Started! Join Now",
  onComplete,
  staticMode,
  initialStaticTime,
  compact = false,
  size = compact ? "sm" : "md",
  ariaLabel = "Countdown timer",
}: AnimatedCountdownProps) {
  const reduceMotion = useReducedMotion() === true;
  const isStatic = staticMode ?? !targetDate;
  const completedRef = React.useRef(false);
  const staticTime = React.useMemo<TimeLeft>(
    () => ({ ...DEFAULT_STATIC_TIME, ...initialStaticTime }),
    [initialStaticTime],
  );
  const [timeLeft, setTimeLeft] = React.useState<TimeLeft>(DEFAULT_STATIC_TIME);
  const [mounted, setMounted] = React.useState(false);
  const visibleUnits = useVisibleUnits({ showDays, showHours, showMinutes, showSeconds, unitOrder });
  const sizePreset = sizeClasses[size];
  const displayTimeLeft = isStatic ? staticTime : timeLeft;
  const completed = mounted && !isStatic && isFinished(displayTimeLeft);

  React.useEffect(() => {
    setMounted(true);
    if (isStatic) return;

    setTimeLeft(getTimeLeft(targetDate));
    const interval = window.setInterval(() => {
      setTimeLeft(getTimeLeft(targetDate));
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isStatic, targetDate]);

  React.useEffect(() => {
    if (!completed || completedRef.current) return;
    completedRef.current = true;
    onComplete?.();
  }, [completed, onComplete]);

  const style = {
    ...(backgroundColor ? { backgroundColor } : null),
    ...(accentColor ? { "--countdown-accent": accentColor } as React.CSSProperties : null),
  } as React.CSSProperties;

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      aria-label={ariaLabel}
      className={cn(
        "inline-flex max-w-full flex-col items-center rounded-[22px] border border-purple-200/80 bg-white shadow-[0_10px_35px_-5px_rgba(124,58,237,0.12)]",
        variantClasses[variant],
        sizePreset.container,
        containerClassName,
        className,
      )}
      style={style}
    >
      <div
        className={cn(
          "flex items-center justify-center divide-x divide-purple-100",
          showSeparators && "sm:gap-0",
        )}
      >
        {visibleUnits.map((unit, index) => (
          <React.Fragment key={unit}>
            <CountdownUnit
              unit={unit}
              value={displayTimeLeft[unit]}
              variant={variant}
              animationStyle={animationStyle}
              size={size}
              unitClassName={unitClassName}
              numberClassName={numberClassName}
              labelClassName={labelClassName}
              accentClassName={accentClassName}
              index={index}
            />
          </React.Fragment>
        ))}
      </div>

      <AnimatePresence>
        {completed && completionMessage && (
          <motion.p
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.25 }}
            className="mt-3 text-sm font-semibold text-purple"
          >
            {completionMessage}
          </motion.p>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default AnimatedCountdown;
