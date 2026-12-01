import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const MU_PATH =
  'M44 38C49.52 38 54 42.48 54 48V98C54 111.25 64.75 122 78 122C91.25 122 102 111.25 102 98V48C102 42.48 106.48 38 112 38C117.52 38 122 42.48 122 48V106C122 112 124.8 115.6 128.5 117.4C132.4 119.3 135 123.3 135 127.8C135 133.98 129.98 139 123.8 139C114.8 139 107.4 134.8 102.6 128.2C95.8 136.6 85.4 142 73.6 142C66.4 142 59.6 140 54 136.5V152C54 157.52 49.52 162 44 162C38.48 162 34 157.52 34 152V48C34 42.48 38.48 38 44 38Z';

export const Preloader = () => {
  const [show, setShow] = useState(true);
  const [showSbc, setShowSbc] = useState(false);
  const [slideUp, setSlideUp] = useState(false);

  useEffect(() => {
    document.body.style.overflow = 'hidden';

    const startTime = Date.now();
    let sbcTimer: ReturnType<typeof setTimeout>;
    let slideTimer: ReturnType<typeof setTimeout>;
    let removeTimer: ReturnType<typeof setTimeout>;

    const handleLoad = () => {
      const elapsed = Date.now() - startTime;
      const fillRemaining = Math.max(0, 1900 - elapsed);

      // 1. After µ finishes filling, reveal "SBC" on the side
      sbcTimer = setTimeout(() => {
        setShowSbc(true);

        // 2. Hold briefly so "µ | SBC" is visible, then slide preloader up
        slideTimer = setTimeout(() => {
          setSlideUp(true);
          removeTimer = setTimeout(() => {
            setShow(false);
            document.body.style.overflow = '';
          }, 850);
        }, 850);
      }, fillRemaining);
    };

    if (document.readyState === 'complete') {
      handleLoad();
    } else {
      window.addEventListener('load', handleLoad);
      const fallbackTimer = setTimeout(handleLoad, 3000);

      return () => {
        window.removeEventListener('load', handleLoad);
        clearTimeout(fallbackTimer);
        clearTimeout(sbcTimer);
        clearTimeout(slideTimer);
        clearTimeout(removeTimer);
        document.body.style.overflow = '';
      };
    }

    return () => {
      clearTimeout(sbcTimer);
      clearTimeout(slideTimer);
      clearTimeout(removeTimer);
      document.body.style.overflow = '';
    };
  }, []);

  if (!show) return null;

  return (
    <div
      id="site-preloader"
      className={`fixed inset-0 z-[9999] flex items-center justify-center bg-white transform transition-transform duration-[800ms] [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] ${
        slideUp ? '-translate-y-full' : 'translate-y-0'
      }`}
    >
      <style>{`
        @keyframes mu-wave-scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-200px); }
        }
        @keyframes mu-wave-scroll-reverse {
          0% { transform: translateX(-200px); }
          100% { transform: translateX(0); }
        }
        @keyframes mu-fill-rise {
          0% { transform: translateY(172px); }
          100% { transform: translateY(-4px); }
        }
        .mu-wave-front {
          animation: mu-wave-scroll 1.35s linear infinite;
        }
        .mu-wave-back {
          animation: mu-wave-scroll-reverse 2s linear infinite;
        }
        .mu-liquid-level {
          animation: mu-fill-rise 1.85s cubic-bezier(0.35, 0.05, 0.25, 1) forwards;
        }
      `}</style>

      <div className="flex items-center justify-center px-6">
        <motion.div
          layout
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="shrink-0"
        >
          <svg
            width="104"
            height="118"
            viewBox="0 0 164 184"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="Loading µLearn SBC"
            role="img"
          >
            <defs>
              <clipPath id="mu-symbol-clip">
                <path d={MU_PATH} />
              </clipPath>
            </defs>

            {/* White interior */}
            <path d={MU_PATH} fill="#FFFFFF" />

            {/* Wavy purple liquid fill clipped inside the µ symbol */}
            <g clipPath="url(#mu-symbol-clip)">
              <g className="mu-liquid-level">
                {/* Back wave (lighter purple depth) */}
                <path
                  className="mu-wave-back"
                  d="M0 12 Q 25 2, 50 12 T 100 12 T 150 12 T 200 12 T 250 12 T 300 12 T 350 12 T 400 12 L 400 220 L 0 220 Z"
                  fill="#DE63F6"
                  fillOpacity="0.55"
                />
                {/* Front wave (primary UI purple) */}
                <path
                  className="mu-wave-front"
                  d="M0 14 Q 25 24, 50 14 T 100 14 T 150 14 T 200 14 T 250 14 T 300 14 T 350 14 T 400 14 L 400 220 L 0 220 Z"
                  fill="#B100CD"
                />
              </g>
            </g>

            {/* Crisp purple outline */}
            <path
              d={MU_PATH}
              fill="none"
              stroke="#B100CD"
              strokeWidth="3.8"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          </svg>
        </motion.div>

        <AnimatePresence>
          {showSbc && (
            <motion.div
              initial={{ opacity: 0, x: -12, width: 0 }}
              animate={{ opacity: 1, x: 0, width: 'auto' }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden flex items-center"
            >
              <div className="ml-4 pl-5 border-l-2 border-hairline flex flex-col justify-center whitespace-nowrap">
                <span className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-ink leading-none">
                  SBC
                </span>
                <span className="font-mono text-[10px] font-bold tracking-[0.2em] text-purple mt-1.5">
                  CAMPUS CHAPTER
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
