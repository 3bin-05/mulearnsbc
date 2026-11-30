import React, { useEffect, useState, useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import Section from '../layout/Section';
import comingSoonSketch from '../../assets/coming_soon_sketch.png';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../../firebase';
import { ExternalLink, Plus, Globe, Phone } from 'lucide-react';
import { FaLinkedinIn } from 'react-icons/fa';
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

/**
 * Redesigned Impact Projects Section.
 * Style: Clean and modern responsive grid matching the Past Events cards.
 * Loads approved forge applications from Firestore dynamically.
 */
export default function Impact() {
  const shouldReduceMotion = useReducedMotion();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Query approved forge applications sorted by displayOrder (asc) then createdAt (desc)
    const q = query(
      collection(db, 'forge_applications'),
      where('status', '==', 'approved'),
      orderBy('displayOrder', 'asc'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const docs = snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
          createdAt: d.data().createdAt?.toDate?.() || d.data().createdAt
        }));
        setProjects(docs);
        setLoading(false);
      },
      (err) => {
        console.error('[Impact Projects] Fetch error:', err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const getTransition = (duration, delay = 0) => {
    if (shouldReduceMotion) {
      return { duration: 0, delay: 0 };
    }
    return { duration, delay, ease: [0.16, 1, 0.3, 1] };
  };

  return (
    <Section id="impact" tone="light" className="relative !pb-12 md:!pb-16 lg:!pb-20">
      
      {/* Section Header */}
      <div className="relative flex flex-col md:flex-row md:items-end justify-between mb-8 gap-6 z-10">
        
        {/* Left Side: Tagline, Title, Description */}
        <div className="max-w-[620px]">
          <span className="inline-block font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-purple">
            FROM THE COMMUNITY
          </span>
          <div className="w-8 h-[2px] bg-purple mt-2 mb-6" />

          <h2 className="font-display font-semibold text-[38px] sm:text-[48px] tracking-tight text-ink mb-4 leading-tight relative">
            Impact <span className="relative inline-block">
              <span className="font-cursive text-purple text-[46px] sm:text-[56px] leading-none inline-block rotate-[-2deg] ml-1">  Projects  </span>
            </span>
          </h2>
          <p className="max-w-[46ch] text-[14px] sm:text-[15px] text-ink/65 leading-relaxed font-body mt-4">
            Real software shipped by students to solve real campus problems.
          </p>
        </div>

        {/* Right Side: Click indicator (only if projects are loaded) */}
        {!loading && projects.length > 0 && (
          <div className="flex items-center gap-2 select-none self-start md:self-end">
            <span className="font-cursive text-purple text-[17px] font-medium leading-none rotate-[-4deg] mr-1 block">
              Click to expand
            </span>
            <div className="text-purple w-16 h-6">
              <svg viewBox="0 0 100 30" className="w-full h-full fill-none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                <path d="M 5 20 Q 40 10 70 15 T 90 10" />
                <path d="M 82 5 L 90 10 L 84 18" />
              </svg>
            </div>
          </div>
        )}
      </div>

      {/* Main content area */}
      {loading ? (
        <div className="py-20 flex justify-center items-center">
          <div className="w-8 h-8 border-3 border-purple border-t-transparent rounded-full animate-spin" />
        </div>
      ) : projects.length === 0 ? (
        /* Empty State / Coming Soon sketch - Text under the image is removed per user request */
        <div className="relative z-10 w-full max-w-[1100px] mx-auto flex flex-col items-center justify-center select-none pt-0 pb-6 mb-12">
          <img 
            src={comingSoonSketch} 
            alt="Impact Projects Coming Soon" 
            className="w-full h-auto object-contain max-h-[1100px]" 
          />
        </div>
      ) : (
        /* 3-Column Grid for projects (matching Past Events layout) */
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10 pt-4">
          {projects.map((project, idx) => (
            <ProjectCard
              key={project.id}
              project={project}
              index={idx}
              getTransition={getTransition}
              shouldReduceMotion={shouldReduceMotion}
            />
          ))}
        </div>
      )}

    </Section>
  );
}

/* ─────────────────────────────────────────────────────────────
   Project Card (Linear Card Expandable Dialog)
   Same layout/style as PastEventCard but custom for Projects
───────────────────────────────────────────────────────────── */
function ProjectCard({ project, index, getTransition, shouldReduceMotion }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-10%' });

  // Premium tech stock backgrounds to use as card fallbacks
  const defaultImages = [
    'https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=1200', // code editor
    'https://images.unsplash.com/photo-1542831371-29b0f74f9713?q=80&w=1200', // matrix style code
    'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=1200', // coding laptop
    'https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=1200', // workspace
  ];
  const imgSrc = project.cardImage || project.imageUrl || project.image || defaultImages[index % defaultImages.length];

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
            alt={project.projectName}
            className="absolute inset-0 w-full h-full object-cover z-0 transition-all duration-500 ease-out scale-100 group-hover:scale-105 brightness-[0.5] group-hover:brightness-[0.35]"
          />

          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent z-[1]" />

          {/* Top Badges */}
          <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-10">
            <span className="bg-[#2E204E] text-[#C084FC] border border-[#C084FC]/30 text-[9px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full font-mono shadow-sm">
              {project.projectStatus || 'VERIFIED'}
            </span>

            {/* White '+' Plus button */}
            <div className="w-8 h-8 rounded-full bg-white/20 hover:bg-purple text-white border border-white/30 backdrop-blur-md flex items-center justify-center transition-all duration-300 shadow-md group-hover:scale-110 group-hover:bg-purple group-hover:border-purple-400">
              <Plus className="w-5 h-5 text-white stroke-[2.5]" />
            </div>
          </div>

          {/* Text Content */}
          <div className="relative z-10 flex flex-col gap-1.5 w-full text-left">
            <DialogTitle className="font-display font-bold text-lg sm:text-xl text-white leading-tight">
              {project.projectName}
            </DialogTitle>
            <p className="text-[12px] text-white/75 leading-relaxed font-body line-clamp-2">
              {project.description || 'A student project built in public to make a real campus difference.'}
            </p>

            {/* Tech Stack / Tags & Open Source Badges */}
            <div className="flex flex-wrap gap-1.5 mt-2">
              {project.techStack && project.techStack.slice(0, 3).map((tech) => (
                <span
                  key={tech}
                  className="font-mono text-[10px] uppercase font-semibold px-2.5 py-0.5 rounded-full select-none"
                  style={{ color: '#C084FC', background: 'rgba(46,16,101,0.55)', border: '1px solid rgba(168,85,247,0.4)' }}
                >
                  {tech}
                </span>
              ))}
              {project.isOpenSource && (
                <span
                  className="font-mono text-[10px] uppercase font-semibold px-2.5 py-0.5 rounded-full select-none"
                  style={{ color: '#6ee7b7', background: 'rgba(6,78,59,0.50)', border: '1px solid rgba(16,185,129,0.4)' }}
                >
                  OPEN SOURCE
                </span>
              )}
            </div>
          </div>
        </DialogTrigger>

        {/* Modal Dialog Details (Clean White & Purple Theme) */}
        <DialogContainer>
          <DialogContent className="relative flex max-h-[85vh] w-[90vw] max-w-[700px] mx-auto flex-col overflow-y-auto no-scrollbar border-none bg-white text-ink shadow-2xl rounded-3xl z-50">
            <DialogImage
              src={imgSrc}
              alt={project.projectName}
              className="h-64 sm:h-80 w-full object-cover rounded-t-[22px]"
            />
            <div className="p-6 sm:p-8 flex flex-col gap-4 text-left">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4" style={{ borderBottom: '1px solid #EDE9FE' }}>
                <div className="flex items-center gap-2">
                  <span
                    className="text-[10px] font-bold tracking-wider uppercase px-3 py-1 rounded-full font-mono"
                    style={{ background: '#EDE9FE', color: '#6D28D9', border: '1px solid #DDD6FE' }}
                  >
                    {project.projectStatus || 'VERIFIED PROJECT'}
                  </span>
                  {project.isOpenSource && (
                    <span className="bg-emerald-100 text-emerald-700 border border-emerald-200 text-[10px] font-bold uppercase px-3 py-1 rounded-full font-mono">
                      OPEN SOURCE
                    </span>
                  )}
                  {project.needContribution === 'yes' && (
                    <span className="bg-amber-100 text-amber-700 border border-amber-200 text-[10px] font-bold uppercase px-3 py-1 rounded-full font-mono animate-pulse">
                      CONTRIBUTIONS OPEN
                    </span>
                  )}
                </div>
                {project.githubLink && (
                  <a 
                    href={project.githubLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-purple hover:underline font-mono text-xs font-semibold"
                  >
                    <span>GitHub Repository</span>
                    <ExternalLink size={14} className="shrink-0" />
                  </a>
                )}
                {project.liveUrl && (
                  <a 
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-emerald-600 hover:underline font-mono text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/60 px-2.5 py-1 rounded-full transition-colors"
                  >
                    <Globe size={13} className="shrink-0" />
                    <span>Live Demo</span>
                  </a>
                )}
              </div>

              <DialogTitle className="font-display font-bold text-2xl sm:text-3xl text-ink">
                {project.projectName}
              </DialogTitle>

              <DialogDescription>
                <div className="text-zinc-600 text-sm sm:text-base leading-relaxed font-body whitespace-pre-line mb-6">
                  {project.description || 'No detailed description available for this project.'}
                </div>

                {/* Tech Stack tags */}
                {project.techStack && project.techStack.length > 0 && (
                  <div className="mb-6">
                    <h4 className="text-xs font-bold uppercase tracking-wider font-mono mb-3" style={{ color: '#7C3AED' }}>Technologies Used</h4>
                    <div className="flex flex-wrap gap-2">
                      {project.techStack.map((tech) => (
                        <span
                          key={tech}
                          className="font-mono text-xs font-semibold px-3 py-1.5 rounded-full select-none transition-colors duration-150"
                          style={{ color: '#7C3AED', background: '#F3EEFF', border: '1px solid rgba(124,58,237,0.2)' }}
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Author Info & Links */}
                <div className="flex flex-col gap-3.5 pt-4 font-mono text-xs" style={{ borderTop: '1px solid #EDE9FE' }}>
                  {project.authorName && (
                    <div className="flex items-center gap-2 text-zinc-700">
                      <span className="font-bold text-purple uppercase w-24 shrink-0">Author:</span>
                      <span className="font-semibold">{project.authorName}</span>
                    </div>
                  )}
                  {project.authorEmail && (
                    <div className="flex items-center gap-2 text-zinc-700">
                      <span className="font-bold text-purple uppercase w-24 shrink-0">Email:</span>
                      <a href={`mailto:${project.authorEmail}`} className="hover:underline text-purple">{project.authorEmail}</a>
                    </div>
                  )}
                  {project.authorPhone && (
                    <div className="flex items-center gap-2 text-zinc-700">
                      <span className="font-bold text-purple uppercase w-24 shrink-0">Phone:</span>
                      <a href={`tel:${project.authorPhone}`} className="hover:underline text-zinc-600 flex items-center gap-1">
                        <Phone size={12} className="text-purple/75" />
                        <span>{project.authorPhone}</span>
                      </a>
                    </div>
                  )}
                  
                  {/* Author Social Links */}
                  {(project.authorLinkedin || project.authorPortfolio) && (
                    <div className="flex items-center gap-3 mt-1 pt-2 border-t border-dashed border-purple-100/60">
                      {project.authorLinkedin && (
                        <a 
                          href={project.authorLinkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-purple hover:underline bg-purple-50 hover:bg-purple-100 border border-purple-200/50 px-2.5 py-1 rounded-full text-[11px] font-semibold"
                        >
                          <FaLinkedinIn size={12} className="text-purple" />
                          <span>LinkedIn</span>
                        </a>
                      )}
                      {project.authorPortfolio && (
                        <a 
                          href={project.authorPortfolio}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-purple hover:underline bg-purple-50 hover:bg-purple-100 border border-purple-200/50 px-2.5 py-1 rounded-full text-[11px] font-semibold"
                        >
                          <Globe size={12} className="text-purple" />
                          <span>Portfolio</span>
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </DialogDescription>
            </div>
            <DialogClose className="text-zinc-700 hover:text-white bg-white/90 hover:bg-purple border border-purple-200 shadow-md p-2.5 rounded-full transition-all cursor-pointer backdrop-blur-md absolute top-4 right-4 z-30" />
          </DialogContent>
        </DialogContainer>
      </Dialog>
    </motion.div>
  );
}
