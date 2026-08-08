import React, { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import {
  Calendar,
  Clock,
  MapPin,
  Code,
  Zap,
  Users,
  Sparkles,
  Star,
  Heart,
  ChevronRight,
  Loader2,
  AlertCircle,
  CalendarOff,
  Plus,
} from 'lucide-react';
import Section from '../layout/Section';
import { useEvents } from '../../hooks/useEvents';
import AnimatedCountdown from '../ui/animated-countdown';
import {
  Dialog,
  DialogTrigger,
  DialogContainer,
  DialogContent,
  DialogImage,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from '../ui/linear-card';
import comingSoonPoster from '../../assets/coming_soon_poster.png';

/* ─────────────────────────────────────────────────────────────
   Helpers
───────────────────────────────────────────────────────────── */

/** Map a category string → Lucide icon element */
const getCategoryIcon = (category) => {
  switch (category) {
    case 'code':      return <Code      className="w-4 h-4" />;
    case 'zap':       return <Zap       className="w-4 h-4" />;
    case 'users':     return <Users     className="w-4 h-4" />;
    case 'calendar':  return <Calendar  className="w-4 h-4" />;
    case 'sparkles':  return <Sparkles  className="w-4 h-4" />;
    default:          return <Code      className="w-4 h-4" />;
  }
};

/**
 * Format an ISO date string (YYYY-MM-DD or YYYY-MM-DDTHH:mm…)
 * for display inside cards. Only shows the date part, not the time.
 */
function formatDateDisplay(dateStr) {
  if (!dateStr) return '—';
  if (/^\d{4}-\d{2}-\d{2}/.test(dateStr)) {
    // Extract only the date part (before any 'T') to avoid invalid date from double T
    const datePart = dateStr.split('T')[0]; // "2026-07-09"
    const d = new Date(datePart + 'T00:00:00');
    if (isNaN(d.getTime())) return dateStr; // fallback
    return d.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).toUpperCase();
  }
  return dateStr; // already a human string
}

/**
 * Returns true when registration has closed (registrationCloseDate is in the past).
 * If no registrationCloseDate is set, registration is considered open.
 */
function isRegistrationClosed(event) {
  const raw = event.registrationCloseDate;
  if (!raw) return false;
  const normalized = raw.length === 16 ? raw + ':00' : raw;
  const closeDate = new Date(normalized);
  if (isNaN(closeDate.getTime())) return false;
  return closeDate < new Date();
}

/** Build a date range label like "08 MAY – 22 MAY 2025" */
function buildDateRange(event) {
  if (event.startDate && event.endDate) {
    return `${formatDateDisplay(event.startDate)} – ${formatDateDisplay(event.endDate)}`;
  }
  if (event.startDate) return formatDateDisplay(event.startDate);
  if (event.date)      return event.date; // legacy field
  return '—';
}

/* ─────────────────────────────────────────────────────────────
   Shared Loading / Empty / Error states
───────────────────────────────────────────────────────────── */

function LoadingState() {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-purple/60">
      <Loader2 className="w-5 h-5 animate-spin" />
      <span className="font-mono text-xs uppercase tracking-widest">Loading events…</span>
    </div>
  );
}

function ErrorState({ message }) {
  return (
    <div className="flex items-center gap-3 py-12 text-red-400/80 bg-red-50 rounded-xl px-6">
      <AlertCircle className="w-5 h-5 shrink-0" />
      <span className="font-mono text-xs">Failed to load events: {message}</span>
    </div>
  );
}

function EmptyState({ label }) {
  return (
    <div className="col-span-3 flex flex-col items-center justify-center py-14 gap-3 text-ink/30">
      <CalendarOff className="w-8 h-8" />
      <span className="font-mono text-xs uppercase tracking-widest">{label}</span>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   Header Event Timer Widget
───────────────────────────────────────────────────────────── */

function HeaderEventTimer({ running = [], comingSoon = [] }) {
  const [nextEvent, setNextEvent] = React.useState(null);

  React.useEffect(() => {
    const allEvents = [...running, ...comingSoon];
    const now = Date.now();
    let closestEvent = null;
    let minDiff = Infinity;

    for (const ev of allEvents) {
      if (!ev.startDate) continue;

      let dateStr = ev.startDate;
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
        if (ev.time) {
          const match = ev.time.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
          if (match) {
            let [_, h, m, ampm] = match;
            let hour = parseInt(h, 10);
            if (ampm) {
              if (ampm.toUpperCase() === 'PM' && hour < 12) hour += 12;
              if (ampm.toUpperCase() === 'AM' && hour === 12) hour = 0;
            }
            dateStr = `${dateStr}T${String(hour).padStart(2, '0')}:${m}:00`;
          } else {
            dateStr = `${dateStr}T00:00:00`;
          }
        } else {
          dateStr = `${dateStr}T00:00:00`;
        }
      } else if (dateStr.length === 16) {
        dateStr = dateStr + ':00';
      }

      const t = new Date(dateStr).getTime();
      if (!isNaN(t) && t > now) {
        const diff = t - now;
        if (diff < minDiff) {
          minDiff = diff;
          closestEvent = {
            ...ev,
            targetTime: t,
            isSession: ev.category === 'session' || ev.title?.toLowerCase().includes('session'),
          };
        }
      }
    }

    setNextEvent(closestEvent);
  }, [running, comingSoon]);

  // If no upcoming event exists in database, show "NO EVENTS CURRENTLY RUNNING" badge
  if (!nextEvent) {
    return (
      <div className="flex items-center gap-2.5 bg-purple-50/80 border border-purple-200/70 px-4 py-2 rounded-full text-purple-700 font-mono text-xs font-semibold uppercase tracking-wider shadow-sm z-10 my-1">
        <span className="w-2 h-2 rounded-full bg-purple-400 shrink-0" />
        <span>NO EVENTS CURRENTLY RUNNING</span>
      </div>
    );
  }

  const badgeLabel = nextEvent.isSession ? 'NEXT SESSION' : 'NEXT EVENT';

  return (
    <div className="flex flex-col items-start md:items-end gap-2.5 z-10 my-1">
      {/* Header Pill with live pulse indicator and event title */}
      <div className="flex items-center gap-2 bg-purple/10 border border-purple/25 px-3.5 py-1.5 rounded-full text-purple font-mono text-[10px] font-bold uppercase tracking-wider shadow-sm">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-purple" />
        </span>
        <span className="text-purple-700 font-bold">{badgeLabel}:</span>
        <span className="truncate max-w-[180px] sm:max-w-[240px] text-ink font-semibold">{nextEvent.title}</span>
      </div>

      {/* Animated Countdown Component */}
      <AnimatedCountdown
        targetDate={nextEvent.targetTime}
        variant="modern"
        animationStyle="roll"
        size="sm"
        compact
        showSeparators={false}
        completionMessage="⚡ Session Started! Join Now"
        containerClassName="bg-white border border-purple-200/80 shadow-[0_10px_35px_-5px_rgba(124,58,237,0.12)] p-2 sm:p-2.5 rounded-[22px]"
        unitClassName="bg-transparent border-none px-3.5 sm:px-5 py-2.5 sm:py-3 min-w-[3.6rem] sm:min-w-[4.5rem]"
        numberClassName="text-[#7C3AED] font-sans text-2xl sm:text-3xl font-extrabold tracking-tight"
        labelClassName="text-zinc-500 font-sans text-[10px] sm:text-[11px] uppercase tracking-wider font-bold mt-1.5"
      />
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   Main Events Section
───────────────────────────────────────────────────────────── */

export default function Events() {
  const shouldReduceMotion = useReducedMotion();
  const { running, comingSoon, past, loading, error } = useEvents();

  // Local state to toggle showing all events for each section
  const [showAllRunning, setShowAllRunning] = React.useState(false);
  const [showAllComing, setShowAllComing] = React.useState(false);
  const [showAllPast, setShowAllPast] = React.useState(false);

  // Sliced arrays showing only first 3 unless expanded
  const visibleRunning = showAllRunning ? running : running.slice(0, 3);
  const visibleComing = showAllComing ? comingSoon : comingSoon.slice(0, 3);
  const visiblePast = showAllPast ? past : past.slice(0, 3);

  const getTransition = (duration, delay = 0) => {
    if (shouldReduceMotion) return { duration: 0, delay: 0 };
    return { duration, delay, ease: [0.16, 1, 0.3, 1] };
  };

  return (
    <Section id="events" tone="off-white" className="relative">

      {/* ── Section Header ── */}
      <div className="relative mb-16 md:mb-20 z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-[620px]">
          <span className="inline-block font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-purple">
            WHAT'S COMING UP?
          </span>
          <div className="w-8 h-[2px] bg-purple mt-2 mb-6" />
          <h2 className="font-display font-semibold text-[38px] sm:text-[48px] tracking-tight text-ink mb-4 leading-tight">
            Events<span className="font-cursive text-purple text-[46px] sm:text-[56px] leading-none inline-block rotate-[-2deg] ml-1"> Corner</span>
          </h2>
          <p className="max-w-[46ch] text-[14px] sm:text-[15px] text-ink/65 leading-relaxed font-body">
            Your gateway to the most exciting experiences SBC has to offer. From insightful workshops to adrenaline-pumping hackathons, this is where the action happens
          </p>
        </div>

        {/* Countdown Timer replacing Paper-plane flight path deco */}
        <HeaderEventTimer running={running} comingSoon={comingSoon} />
      </div>

      {error && <ErrorState message={error} />}

      {/* ══════════════════════════════════════════════════════
          1. RUNNING EVENTS
      ══════════════════════════════════════════════════════ */}
      <div className="mb-16">
        <div className="flex items-center justify-between mb-8 z-10 relative">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-purple" />
            </span>
            <h3 className="font-mono text-xs sm:text-sm font-bold uppercase tracking-wider text-purple">
              RUNNING EVENTS
            </h3>
          </div>
          {running.length > 3 && (
            <button
              onClick={() => setShowAllRunning(!showAllRunning)}
              className="font-mono text-[10px] sm:text-xs font-semibold text-purple/80 hover:text-purple transition-colors flex items-center gap-1 group cursor-pointer"
            >
              <span>{showAllRunning ? 'Show less' : 'View all running events'}</span>
              <ChevronRight className={`w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform ${showAllRunning ? 'rotate-90' : ''}`} />
            </button>
          )}
        </div>

        {loading ? (
          <LoadingState />
        ) : running.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <EmptyState label="No running events right now" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {visibleRunning.map((event, index) => (
              <RunningEventCard
                key={event.id}
                event={event}
                index={index}
                getTransition={getTransition}
                shouldReduceMotion={shouldReduceMotion}
              />
            ))}
          </div>
        )}
      </div>

      {/* ══════════════════════════════════════════════════════
          2. COMING SOON (sticky notes)
      ══════════════════════════════════════════════════════ */}
      <div className="mb-16">
        <div className="flex items-center justify-between mt-20 mb-8 z-10 relative">
          <div className="flex items-center gap-2 text-purple">
            <Calendar className="w-4 h-4" />
            <h3 className="font-mono text-xs sm:text-sm font-bold uppercase tracking-wider text-purple">
              COMING SOON
            </h3>
          </div>
          {comingSoon.length > 3 && (
            <button
              onClick={() => setShowAllComing(!showAllComing)}
              className="font-mono text-[10px] sm:text-xs font-semibold text-purple/80 hover:text-purple transition-colors flex items-center gap-1 group cursor-pointer"
            >
              <span>{showAllComing ? 'Show less' : 'View all upcoming events'}</span>
              <ChevronRight className={`w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform ${showAllComing ? 'rotate-90' : ''}`} />
            </button>
          )}
        </div>

        {loading ? (
          <LoadingState />
        ) : comingSoon.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <EmptyState label="No upcoming events scheduled yet" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {visibleComing.map((event, index) => (
              <UpcomingEventCard
                key={event.id}
                event={event}
                index={index}
                getTransition={getTransition}
                shouldReduceMotion={shouldReduceMotion}
              />
            ))}
          </div>
        )}
      </div>

      {/* ══════════════════════════════════════════════════════
          3. PAST EVENTS
      ══════════════════════════════════════════════════════ */}
      <div className="mb-12">
        <div className="flex items-center justify-between mt-20 mb-8 z-10 relative">
          <div className="flex items-center gap-2 text-purple">
            <Clock className="w-4 h-4" />
            <h3 className="font-mono text-xs sm:text-sm font-bold uppercase tracking-wider text-purple">
              PAST EVENTS
            </h3>
          </div>
          {past.length > 3 && (
            <button
              onClick={() => setShowAllPast(!showAllPast)}
              className="font-mono text-[10px] sm:text-xs font-semibold text-purple/80 hover:text-purple transition-colors flex items-center gap-1 group cursor-pointer"
            >
              <span>{showAllPast ? 'Show less' : 'View all past events'}</span>
              <ChevronRight className={`w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform ${showAllPast ? 'rotate-90' : ''}`} />
            </button>
          )}
        </div>

        {loading ? (
          <LoadingState />
        ) : past.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <EmptyState label="No past events recorded yet" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {visiblePast.map((event, index) => (
              <PastEventCard
                key={event.id}
                event={event}
                index={index}
                getTransition={getTransition}
                shouldReduceMotion={shouldReduceMotion}
              />
            ))}
          </div>
        )}
      </div>

    </Section>
  );
}

/* ─────────────────────────────────────────────────────────────
   Running Event Card
───────────────────────────────────────────────────────────── */

function RunningEventCard({ event, index, getTransition, shouldReduceMotion }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-10%' });

  const dateLabel = buildDateRange(event);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 25 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: shouldReduceMotion ? 0 : 25 }}
      transition={getTransition(0.7, index * 0.1)}
      className="w-full animate-none"
    >
      <motion.div
        initial="initial"
        whileHover="hover"
        variants={{
          initial: { y: 0, borderColor: 'rgba(233,233,236,0.1)', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' },
          hover:   { y: -6, borderColor: 'rgba(124,58,237,0.45)', boxShadow: '0 20px 35px rgba(124,58,237,0.12)' },
        }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="relative overflow-hidden rounded-2xl bg-zinc-950 border aspect-[1.35/1] flex flex-col justify-end p-6 cursor-pointer select-none group transition-all duration-300"
      >
        {/* Background Image — reads cardImage directly from Firestore */}
        <img
          src={event.cardImage || event.wideImage || event.imageUrl || event.image}
          alt={event.title}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover z-0 transition-all duration-500 ease-out scale-100 group-hover:scale-105 brightness-[0.6] group-hover:brightness-[0.35]"
        />

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-transparent z-[1]" />

        {/* Top Badges */}
        <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-10">
          <div className="w-8 h-8 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white border border-white/20">
            {getCategoryIcon(event.category)}
          </div>
          <span className="bg-purple text-[9px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full text-white">
            RUNNING
          </span>
        </div>

        {/* Text Content */}
        <motion.div
          variants={{ initial: { y: 20 }, hover: { y: 0 } }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="relative z-10 flex flex-col gap-2 w-full"
        >
          <h4 className="font-display font-semibold text-lg text-white leading-tight">{event.title}</h4>
          <p className="text-[12px] text-white/70 leading-relaxed font-body line-clamp-2">{event.description}</p>

          {/* Date / Time / Location */}
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-1 text-[9px] text-white/55 font-mono">
            <div className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-purple-300" />
              <span>{dateLabel}</span>
            </div>
            {(event.time || event.startDate) && (
              <div className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-purple-300" />
                <span>{event.time || (event.startDate?.includes('T') ? event.startDate.split('T')[1] : '')}</span>
              </div>
            )}
            {(event.venue || event.location || event.mode) && (
              <div className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-purple-300" />
                <span>{event.venue || event.location || event.mode}</span>
              </div>
            )}
          </div>

          {/* Register button (expands on hover) */}
          <motion.div
            variants={{ initial: { opacity: 0, height: 0, marginTop: 0 }, hover: { opacity: 1, height: 'auto', marginTop: 12 } }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            {isRegistrationClosed(event) ? (
              /* Faded disabled state when registration deadline has passed */
              <span
                className="w-full inline-flex items-center justify-center gap-1.5 bg-purple text-white font-body text-xs font-semibold py-2.5 rounded-lg opacity-40 grayscale cursor-not-allowed select-none pointer-events-none transition-all duration-500"
                aria-disabled="true"
              >
                <span>Registration Closed</span>
              </span>
            ) : (
              <a
                href={event.registrationLink || event.registerUrl || event.registrationUrl || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-1.5 bg-purple hover:bg-[#A78BFA] text-white font-body text-xs font-semibold py-2.5 rounded-lg transition-colors duration-200"
              >
                <span>Register Now</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </a>
            )}
          </motion.div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

/* ─────────────────────────────────────────────────────────────
   Coming-Soon Sticky Note
───────────────────────────────────────────────────────────── */

function UpcomingEventCard({ event, index, getTransition, shouldReduceMotion }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-10%' });

  const dateLabel = buildDateRange(event);
  const imgSrc = event.cardImage || event.wideImage || event.imageUrl || event.image || comingSoonPoster;

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 25 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: shouldReduceMotion ? 0 : 25 }}
      transition={getTransition(0.7, index * 0.1)}
      className="w-full animate-none"
    >
      <motion.div
        initial="initial"
        whileHover="hover"
        variants={{
          initial: { y: 0, borderColor: 'rgba(233,233,236,0.1)', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' },
          hover:   { y: -6, borderColor: 'rgba(124,58,237,0.45)', boxShadow: '0 20px 35px rgba(124,58,237,0.12)' },
        }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="relative overflow-hidden rounded-2xl bg-zinc-950 border aspect-[1.35/1] flex flex-col justify-end p-6 cursor-pointer select-none group transition-all duration-300"
      >
        {/* Background Image — uses DB image if finalized, otherwise the default coming soon poster */}
        <img
          src={imgSrc}
          alt={event.title}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover z-0 transition-all duration-500 ease-out scale-100 group-hover:scale-105 brightness-[0.55] group-hover:brightness-[0.35]"
        />

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-transparent z-[1]" />

        {/* Top Badges */}
        <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-10">
          <div className="w-8 h-8 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white border border-white/20">
            {getCategoryIcon(event.category)}
          </div>
          <span className="bg-purple text-[9px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full text-white font-mono shadow-sm">
            COMING SOON
          </span>
        </div>

        {/* Text Content */}
        <motion.div
          variants={{ initial: { y: 20 }, hover: { y: 0 } }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="relative z-10 flex flex-col gap-2 w-full text-left"
        >
          <h4 className="font-display font-semibold text-lg text-white leading-tight">{event.title}</h4>
          <p className="text-[12px] text-white/70 leading-relaxed font-body line-clamp-2">
            {event.description || event.shortDescription || 'Details coming soon…'}
          </p>

          {/* Date / Time / Location / Speaker */}
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-1 text-[9px] text-white/55 font-mono">
            <div className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-purple-300" />
              <span>{dateLabel}</span>
            </div>
            {(event.time || event.startDate) && (
              <div className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-purple-300" />
                <span>{event.time || (event.startDate?.includes('T') ? event.startDate.split('T')[1] : '')}</span>
              </div>
            )}
            {(event.venue || event.location || event.mode) && (
              <div className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-purple-300" />
                <span>{event.venue || event.location || event.mode}</span>
              </div>
            )}
            {event.speaker && (
              <div className="flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-purple-300" />
                <span>{event.speaker}</span>
              </div>
            )}
          </div>

          {/* Stay Tuned button (expands on hover) */}
          <motion.div
            variants={{ initial: { opacity: 0, height: 0, marginTop: 0 }, hover: { opacity: 1, height: 'auto', marginTop: 12 } }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <span
              className="w-full inline-flex items-center justify-center gap-1.5 bg-purple/80 text-white font-body text-xs font-semibold py-2.5 rounded-lg select-none transition-all duration-300"
            >
              <span>Stay Tuned</span>
            </span>
          </motion.div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

/* ─────────────────────────────────────────────────────────────
   Past Event Card (Linear Card Expandable Dialog)
───────────────────────────────────────────────────────────── */

function PastEventCard({ event, index, getTransition, shouldReduceMotion }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-10%' });
  const dateLabel = buildDateRange(event);
  const imgSrc = event.cardImage || event.wideImage || event.imageUrl || event.image || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=1200';

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 25 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: shouldReduceMotion ? 0 : 25 }}
      transition={getTransition(0.7, index * 0.1)}
      className="w-full animate-none"
    >
      <Dialog transition={{ type: 'spring', bounce: 0.05, duration: 0.5 }}>
        <DialogTrigger
          className="relative overflow-hidden rounded-2xl bg-zinc-950 border border-purple/20 aspect-[1.35/1] flex flex-col justify-end p-6 cursor-pointer select-none group transition-all duration-300 w-full hover:border-purple/50 hover:shadow-2xl hover:shadow-purple/20"
        >
          {/* Background Image */}
          <DialogImage
            src={imgSrc}
            alt={event.title}
            className="absolute inset-0 w-full h-full object-cover z-0 transition-all duration-500 ease-out scale-100 group-hover:scale-105 brightness-[0.5] group-hover:brightness-[0.35]"
          />

          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent z-[1]" />

          {/* Top Badges */}
          <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-10">
            <span className="bg-[#2E204E] text-[#C084FC] border border-[#C084FC]/30 text-[9px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full font-mono shadow-sm">
              COMPLETED
            </span>

            {/* White '+' Plus button replaces <> symbol */}
            <div className="w-8 h-8 rounded-full bg-white/20 hover:bg-purple text-white border border-white/30 backdrop-blur-md flex items-center justify-center transition-all duration-300 shadow-md group-hover:scale-110 group-hover:bg-purple group-hover:border-purple-400">
              <Plus className="w-5 h-5 text-white stroke-[2.5]" />
            </div>
          </div>

          {/* Text Content */}
          <div className="relative z-10 flex flex-col gap-1.5 w-full text-left">
            <DialogTitle className="font-display font-bold text-lg sm:text-xl text-white leading-tight">
              {event.title}
            </DialogTitle>
            <p className="text-[12px] text-white/75 leading-relaxed font-body line-clamp-2">
              {event.description || event.shortDescription}
            </p>

            {/* Date / Time / Location */}
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-1 text-[10px] text-purple-300/80 font-mono">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-purple-400" />
                <span>{dateLabel}</span>
              </div>
              {(event.time || event.startDate) && (
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-purple-400" />
                  <span>{event.time || (event.startDate?.includes('T') ? event.startDate.split('T')[1] : '')}</span>
                </div>
              )}
            </div>
          </div>
        </DialogTrigger>

        {/* Linear Card Expandable Modal Dialog Container (Clean White & Purple Theme) */}
        <DialogContainer>
          <DialogContent className="relative flex max-h-[85vh] w-[90vw] max-w-[700px] mx-auto flex-col overflow-y-auto no-scrollbar border-none bg-white text-ink shadow-2xl rounded-3xl z-50">
            <DialogImage
              src={imgSrc}
              alt={event.title}
              className="h-64 sm:h-80 w-full object-cover rounded-t-[22px]"
            />
            <div className="p-6 sm:p-8 flex flex-col gap-4 text-left">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-purple-100 pb-4">
                <div className="flex items-center gap-2">
                  <span className="bg-purple-100 text-purple-700 border border-purple-200 text-[10px] font-bold tracking-wider uppercase px-3 py-1 rounded-full font-mono">
                    COMPLETED EVENT
                  </span>
                  {event.category && (
                    <span className="bg-purple-50 text-purple-600 border border-purple-200/60 text-[10px] font-bold uppercase px-3 py-1 rounded-full font-mono">
                      {event.category}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5 text-zinc-600 font-mono text-xs font-semibold">
                  <Calendar className="w-4 h-4 text-purple-600" />
                  <span>{dateLabel}</span>
                </div>
              </div>

              <DialogTitle className="font-display font-bold text-2xl sm:text-3xl text-ink">
                {event.title}
              </DialogTitle>

              <DialogDescription>
                <p className="text-zinc-600 text-sm sm:text-base leading-relaxed font-body">
                  {event.description || event.shortDescription || 'No detailed description available for this past event.'}
                </p>

                {event.highlights && event.highlights.length > 0 && (
                  <div className="mt-6 pt-4 border-t border-purple-100">
                    <h4 className="font-display font-bold text-sm text-purple uppercase tracking-wider mb-3">
                      Event Highlights
                    </h4>
                    <ul className="flex flex-col gap-2.5">
                      {event.highlights.map((highlight, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-zinc-600 text-xs sm:text-sm leading-relaxed">
                          <span className="w-1.5 h-1.5 rounded-full bg-purple shrink-0 mt-2" />
                          <span>{highlight}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {(event.venue || event.location || event.speaker) && (
                  <div className="flex flex-wrap gap-x-6 gap-y-2 mt-4 pt-4 border-t border-purple-100 font-mono text-xs">
                    {(event.venue || event.location) && (
                      <div className="flex items-center gap-2 text-purple font-semibold">
                        <MapPin className="w-4 h-4 text-purple shrink-0" />
                        <span>{event.venue || event.location}</span>
                      </div>
                    )}
                    {event.speaker && (
                      <div className="flex items-center gap-2 text-purple font-semibold">
                        <Users className="w-4 h-4 text-purple shrink-0" />
                        <span>Speaker: {event.speaker}</span>
                      </div>
                    )}
                  </div>
                )}
              </DialogDescription>
            </div>
            <DialogClose className="text-zinc-700 hover:text-white bg-white/90 hover:bg-purple border border-purple-200 shadow-md p-2.5 rounded-full transition-all cursor-pointer backdrop-blur-md absolute top-4 right-4 z-30" />
          </DialogContent>
        </DialogContainer>
      </Dialog>
    </motion.div>
  );
}
