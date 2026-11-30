import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import muHeroAvif from '../../../muhero.avif';
import muHeroWebp from '../../../muhero.webp';

/**
 * Hero Section Component.
 * Uses muhero.avif / muhero.webp inside a rounded container with centered overlay typography and CTAs.
 */
export default function Hero() {
  const shouldReduceMotion = useReducedMotion();

  const getTransition = (duration, delay = 0) => {
    if (shouldReduceMotion) {
      return { duration: 0, delay: 0 };
    }
    return { duration, delay, ease: [0.16, 1, 0.3, 1] };
  };

  const getInitialY = (yVal) => (shouldReduceMotion ? 0 : yVal);

  return (
    <section
      id="hero"
      className="relative bg-white text-ink pt-[74px] sm:pt-[68px] pb-2 px-3 sm:px-5 lg:px-6 select-none"
    >
      {/* Rounded Hero Image Container */}
      <div className="relative w-full max-w-[1440px] mx-auto rounded-[24px] sm:rounded-[32px] overflow-hidden min-h-[calc(100svh-5.75rem)] sm:min-h-[700px] lg:min-h-[calc(100vh-5.25rem)] lg:max-h-[820px] flex flex-col items-center justify-start">
        {/* Background Image (AVIF with WebP fallback, top ~12% cropped cleanly) */}
        <picture className="pointer-events-none select-none absolute inset-x-0 bottom-0 h-[106%] sm:h-[112%] w-full">
          <source srcSet={muHeroAvif} type="image/avif" />
          <img
            src={muHeroWebp}
            alt="µLearn SBC students collaborating"
            className="w-full h-full object-cover object-bottom"
          />
        </picture>

        {/* Centered Overlay Content */}
        <div className="relative z-10 flex flex-col items-center text-center px-4 sm:px-6 pt-9 sm:pt-7 lg:pt-8 max-w-[780px] mx-auto">
          {/* Eyebrow */}
          <motion.p
            initial={{ opacity: 0, y: getInitialY(12) }}
            animate={{ opacity: 1, y: 0 }}
            transition={getTransition(0.55)}
            className="font-mono text-[9.5px] sm:text-[11px] font-medium uppercase tracking-[0.15em] sm:tracking-[0.22em] leading-relaxed text-ink/55 mb-3 sm:mb-2.5"
          >
            SREE BUDDHA COLLEGE OF ENGINEERING ·{' '}
            <span className="text-purple font-semibold normal-case">µLEARN SBC</span>
          </motion.p>

          {/* Main Heading */}
          <motion.h1
            initial={{ opacity: 0, y: getInitialY(18) }}
            animate={{ opacity: 1, y: 0 }}
            transition={getTransition(0.65, 0.08)}
            className="font-display font-semibold text-[32px] sm:text-[52px] lg:text-[60px] leading-[1.08] sm:leading-[1.06] tracking-tight text-ink mb-3.5 sm:mb-3"
          >
            Learn together. <br />
            Build what{' '}
            <span className="font-cursive text-purple text-[38px] sm:text-[60px] lg:text-[68px] leading-none inline-block">
              matters.
            </span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: getInitialY(18) }}
            animate={{ opacity: 1, y: 0 }}
            transition={getTransition(0.65, 0.16)}
            className="max-w-[36ch] sm:max-w-[54ch] text-[12.5px] sm:text-[14px] text-ink/70 leading-relaxed mb-6 sm:mb-5 font-body"
          >
            A student community at Sree Buddha College of Engineering where students learn by
            doing, collaborate, mentor each other, and ship real work in public.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: getInitialY(16) }}
            animate={{ opacity: 1, y: 0 }}
            transition={getTransition(0.65, 0.24)}
            className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3"
          >
            <a
              href="https://whatsapp.com/channel/0029VbBv02ECsU9LjmgbJh0Q"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 sm:gap-2 bg-purple hover:bg-purple-dark text-white font-body text-[12px] sm:text-[13px] font-semibold px-4 sm:px-5 py-2.5 rounded-lg shadow-sm transition-all duration-200 hover:-translate-y-0.5"
            >
              <span>Join the Community</span>
              <ArrowRight size={13} className="stroke-[2.2px]" />
            </a>

            <a
              href="#circles"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('circles')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="inline-flex items-center justify-center gap-1.5 sm:gap-2 bg-white hover:bg-off-white text-ink border border-hairline font-body text-[12px] sm:text-[13px] font-semibold px-4 sm:px-5 py-2.5 rounded-lg shadow-sm transition-all duration-200 hover:-translate-y-0.5"
            >
              <span>Explore Circles</span>
              <ArrowRight size={13} className="text-purple stroke-[2.2px]" />
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
