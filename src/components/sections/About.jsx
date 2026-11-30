import React, { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import Section from '../layout/Section';
import campusSketch from '../../assets/campus_sketch.png';
import CountUp from '../reactbits/CountUp';

/**
 * About Section Component (Phase 4 Redesign).
 * Matches the reference image layout: Three columns on desktop.
 * Left: Heading & description paragraphs.
 * Middle: Campus sketch image with dot grid decoration.
 * Right: Rebuilt Specifications card.
 */
export default function About() {
  const shouldReduceMotion = useReducedMotion();

  const getTransition = (duration, delay = 0) => {
    if (shouldReduceMotion) {
      return { duration: 0, delay: 0 };
    }
    return { duration, delay, ease: [0.16, 1, 0.3, 1] };
  };

  const refLeft = useRef(null);
  const refLeftP = useRef(null);
  const refImg = useRef(null);
  const refStats = useRef(null);
  const inViewLeft = useInView(refLeft, { once: true, margin: '-10%' });
  const inViewLeftP = useInView(refLeftP, { once: true, margin: '-10%' });
  const inViewImg = useInView(refImg, { once: true, margin: '-10%' });
  const inViewStats = useInView(refStats, { once: true, margin: '-5%' });

  return (
    <Section id="about" tone="light" className="!pt-10 md:!pt-14 lg:!pt-16 !pb-12 md:!pb-16 lg:!pb-20">
      {/* Main Grid: Left Paragraphs & Right Campus Sketch */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
        
        {/* Left Column: Heading and Description Paragraphs (col-span-5) */}
        <div className="lg:col-span-5 flex flex-col items-start">
          <motion.div
            ref={refLeft}
            animate={inViewLeft ? { opacity: 1, y: 0 } : { opacity: 0, y: shouldReduceMotion ? 0 : 20 }}
            transition={getTransition(0.7)}
            className="w-full"
          >
            <span className="inline-block font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-purple">
              WHAT WE ARE
            </span>
            <div className="w-8 h-[2px] bg-purple mt-2 mb-6" />

            <h2 className="font-display font-semibold text-[36px] sm:text-[44px] leading-[1.12] tracking-tight text-ink mb-8 max-w-[20ch]">
              Not a club. <br />
              A<span className="font-cursive text-purple text-[46px] sm:text-[56px] leading-none inline-block rotate-[-2deg] ml-1">  Community  </span> that compounds.
            </h2>
          </motion.div>

          <motion.div
            ref={refLeftP}
            animate={inViewLeftP ? { opacity: 1, y: 0 } : { opacity: 0, y: shouldReduceMotion ? 0 : 20 }}
            transition={getTransition(0.7, 0.15)}
            className="space-y-6 text-[14px] sm:text-[15px] text-ink/75 leading-relaxed font-body"
          >
            <p>
              µLearn SBC is the campus chapter of the µLearn Foundation at Sree Buddha College of Engineering. 
              We operate differently from conventional campus clubs.
            </p>
            <p>
              There are no hierarchies, no passive memberships, and no closed meetings.
            </p>
            <p>
              Instead, we are built on a simple premise: learning is a collaborative social activity. 
              We enable students to gather in small, autonomous units called Learning Circles, where they study 
              emerging technologies, build side projects, and support each other through peer feedback.
            </p>
            <p>
              By participating in challenges and sharing work in public, members earn Karma points, 
              establishing a verifiable proof-of-work portfolio that replaces traditional, paper-based resumes.
            </p>
          </motion.div>
        </div>

        {/* Right Column: Large Campus Sketch Illustration (col-span-7) */}
        <div className="lg:col-span-7 flex justify-center lg:justify-end items-center relative py-6 lg:py-0 select-none">
          <div className="relative w-full max-w-[640px] lg:max-w-none flex items-center justify-center">
            <motion.img
              ref={refImg}
              animate={inViewImg ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.95 }}
              transition={getTransition(0.8, 0.1)}
              src={campusSketch}
              alt="Sree Buddha College of Engineering Campus Sketch"
              className="w-full h-auto object-contain max-h-[600px] drop-shadow-[0_10px_30px_rgba(0,0,0,0.02)]"
            />
          </div>
        </div>

      </div>

      {/* Bottom Horizontal Stats Row */}
      <motion.div
        ref={refStats}
        animate={inViewStats ? { opacity: 1, y: 0 } : { opacity: 0, y: shouldReduceMotion ? 0 : 24 }}
        transition={getTransition(0.7, 0.2)}
        className="w-full max-w-[1060px] mx-auto mt-16 md:mt-20 relative z-10"
      >
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-8 lg:gap-y-0 lg:divide-x lg:divide-hairline items-center">
          {[
            { value: <CountUp to={50} suffix="+" />, label: 'Events Held' },
            { value: <CountUp to={100} suffix="+" />, label: 'Students Engaged' },
            { value: <CountUp to={300} suffix="K+" />, label: 'Karma Points' },
            { value: <>&infin;</>, label: 'Impact Created', isSymbol: true },
          ].map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col items-center justify-center text-center px-4 py-2"
            >
              <span
                className={`font-display font-bold text-purple leading-none mb-2.5 ${
                  stat.isSymbol ? 'text-4xl sm:text-[42px]' : 'text-3xl sm:text-[36px]'
                }`}
              >
                {stat.value}
              </span>
              <span className="font-body text-[13px] sm:text-[14px] text-ink/55 font-medium mb-3.5">
                {stat.label}
              </span>
              <span className="w-6 h-[2px] rounded-full bg-purple" />
            </div>
          ))}
        </div>
      </motion.div>
    </Section>
  );
}
