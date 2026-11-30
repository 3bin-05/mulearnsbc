import React, { useRef, useState, useEffect } from 'react';
import { motion, useInView, useReducedMotion, AnimatePresence } from 'framer-motion';
import { Sparkles, BookOpen, Globe, Users, Rocket, Lightbulb, ArrowRight, X, CheckCircle2, Loader2, ExternalLink, Plus, Phone } from 'lucide-react';
import Section from '../layout/Section';
import { collection, addDoc, serverTimestamp, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../../firebase';
import forgeWebp from '../../assets/forge.webp';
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
 * Forge Section Component.
 * Tone: Light (bg-white text-ink).
 * Displays project showcase platform info, an empty container for a future image, and how it works.
 * Contains an overlay form for applying a project to Firestore.
 */
export default function Forge() {
  const shouldReduceMotion = useReducedMotion();

  const refIntro = useRef(null);
  const refFeatured = useRef(null);
  const refBanner = useRef(null);

  const inViewIntro = useInView(refIntro, { once: true, margin: '-10%' });
  const inViewFeatured = useInView(refFeatured, { once: true, margin: '-10%' });
  const inViewBanner = useInView(refBanner, { once: true, margin: '-10%' });

  // Featured Projects state — approved forge_applications from Firestore
  const [featuredProjects, setFeaturedProjects] = useState([]);
  const [projectsLoading, setProjectsLoading] = useState(true);

  // Modal & Form States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [formData, setFormData] = useState({
    projectName: '',
    description: '',
    techStack: '',
    isOpenSource: 'yes',
    needContribution: 'yes',
    githubLink: '',
    liveUrl: '',
    cardImage: '',
    authorName: '',
    authorEmail: '',
    authorPhone: '',
    authorLinkedin: '',
    authorPortfolio: ''
  });

  useEffect(() => {
    // Simple query — only filter by status to avoid composite index requirements.
    // Documents without a displayOrder field would cause index errors, so we sort client-side.
    const q = query(
      collection(db, 'forge_applications'),
      where('status', '==', 'approved')
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const docs = snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
          createdAt: d.data().createdAt?.toDate?.() || d.data().createdAt,
        }));
        // Sort client-side: displayOrder asc (missing treated as 9999), then createdAt desc
        docs.sort((a, b) => {
          const oA = a.displayOrder ?? 9999;
          const oB = b.displayOrder ?? 9999;
          if (oA !== oB) return oA - oB;
          const tA = a.createdAt instanceof Date ? a.createdAt.getTime() : 0;
          const tB = b.createdAt instanceof Date ? b.createdAt.getTime() : 0;
          return tB - tA;
        });
        setFeaturedProjects(docs);
        setProjectsLoading(false);
      },
      (err) => {
        console.error('[Forge Featured] Fetch error:', err);
        setProjectsLoading(false);
      }
    );
    return () => unsub();
  }, []);

  const getTransition = (duration, delay = 0) => {
    if (shouldReduceMotion) {
      return { duration: 0, delay: 0 };
    }
    return { duration, delay, ease: [0.16, 1, 0.3, 1] };
  };

  const getInitialY = (yVal) => {
    return shouldReduceMotion ? 0 : yVal;
  };

  const closeModal = () => {
    setIsModalOpen(false);
    // Reset form after exit animation completes
    setTimeout(() => {
      setSubmitSuccess(false);
      setSubmitError('');
      setFormData({
        projectName: '',
        description: '',
        techStack: '',
        isOpenSource: 'yes',
        needContribution: 'yes',
        githubLink: '',
        liveUrl: '',
        cardImage: '',
        authorName: '',
        authorEmail: '',
        authorPhone: '',
        authorLinkedin: '',
        authorPortfolio: ''
      });
    }, 200);
  };

  // Helper to validate github links
  const isValidGithub = (url) => {
    try {
      const parsed = new URL(url);
      return parsed.hostname === 'github.com' || parsed.hostname === 'www.github.com';
    } catch (_) {
      return false;
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setIsSubmitting(true);

    const nameClean = formData.projectName.trim();
    const descriptionClean = formData.description.trim();
    const techStackClean = formData.techStack
      ? formData.techStack.split(',').map(t => t.trim()).filter(t => t.length > 0)
      : [];
    const linkClean = formData.githubLink.trim();
    const liveUrlClean = formData.liveUrl.trim();
    const cardImageClean = formData.cardImage.trim();
    const authorNameClean = formData.authorName.trim();
    const authorEmailClean = formData.authorEmail.trim();
    const authorPhoneClean = formData.authorPhone.trim();
    const authorLinkedinClean = formData.authorLinkedin.trim();
    const authorPortfolioClean = formData.authorPortfolio.trim();

    if (!nameClean) {
      setSubmitError('Project Name is required.');
      setIsSubmitting(false);
      return;
    }

    if (!descriptionClean) {
      setSubmitError('Project Description is required.');
      setIsSubmitting(false);
      return;
    }

    if (!authorNameClean) {
      setSubmitError('Author Name is required.');
      setIsSubmitting(false);
      return;
    }

    if (!authorEmailClean) {
      setSubmitError('Author Email is required.');
      setIsSubmitting(false);
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(authorEmailClean)) {
      setSubmitError('Please enter a valid email address.');
      setIsSubmitting(false);
      return;
    }

    if (!isValidGithub(linkClean)) {
      setSubmitError('Please enter a valid GitHub URL (e.g. https://github.com/username/project).');
      setIsSubmitting(false);
      return;
    }

    try {
      await addDoc(collection(db, 'forge_applications'), {
        projectName: nameClean,
        description: descriptionClean,
        techStack: techStackClean,
        isOpenSource: formData.isOpenSource === 'yes',
        needContribution: formData.needContribution,
        githubLink: linkClean,
        liveUrl: liveUrlClean || null,
        cardImage: cardImageClean || null,
        authorName: authorNameClean,
        authorEmail: authorEmailClean,
        authorPhone: authorPhoneClean,
        authorLinkedin: authorLinkedinClean,
        authorPortfolio: authorPortfolioClean,
        status: 'pending',
        createdAt: serverTimestamp()
      });
      setSubmitSuccess(true);
    } catch (err) {
      console.error('[Forge Form] Submit Error:', err);
      setSubmitError(err.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Section id="forge" tone="light" className="relative overflow-hidden !pt-12 md:!pt-16 lg:!pt-20">
      {/* Sparkles / Background Accents */}
      <div className="absolute top-12 left-1/4 w-72 h-72 bg-purple/5 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-12 right-1/4 w-96 h-96 bg-purple/5 rounded-full blur-3xl pointer-events-none -z-10" />

      {/* ─── Forge with SBC Intro Block ──────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center mb-24">
        {/* Left Column: Typography, Description, and CTA */}
        <motion.div
          ref={refIntro}
          initial={{ opacity: 0, y: getInitialY(20) }}
          animate={inViewIntro ? { opacity: 1, y: 0 } : { opacity: 0, y: getInitialY(20) }}
          transition={getTransition(0.7)}
          className="lg:col-span-7 flex flex-col items-start text-left"
        >
          <div className="flex items-center gap-2 mb-3">
            <span className="text-purple text-[10px] select-none">✦</span>
            <span className="font-mono text-[10.5px] font-bold text-purple uppercase tracking-[0.25em]">
              PERSONAL PROJECTS
            </span>
            <span className="text-purple text-[10px] select-none">✦</span>
          </div>
          <h2 className="font-display font-semibold text-[38px] sm:text-[48px] leading-[1.12] tracking-tight text-ink mb-6">
            Forge with{' '}
            <span className="font-cursive text-purple text-[46px] sm:text-[56px] leading-none inline-block rotate-[-2deg] ml-1 select-none">
              SBC
            </span>
          </h2>
          <div className="space-y-4 text-[14.5px] sm:text-[15.5px] text-ink/75 leading-relaxed font-body mb-8">
            <p>
              Forge SBCE is the innovation hub of Sree Buddha College of Engineering. It serves as a launchpad for student-led initiatives, turning academic knowledge into real-world applications.
            </p>
            <p>
              By showcasing open source projects, we encourage collaborative learning, community contribution, and peer mentorship, bridging the gap between college projects and industry-ready software engineering.
            </p>
          </div>
          <div className="flex flex-wrap gap-4 items-center">
            <motion.button
              onClick={() => setIsModalOpen(true)}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="group relative overflow-hidden inline-flex items-center justify-center gap-2 bg-purple text-white font-body text-[13.5px] font-semibold px-6 py-3 rounded-full shadow-sm cursor-pointer select-none"
            >
              <span className="absolute inset-0 bg-[#A78BFA] scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]" />
              <span className="relative z-10 flex items-center gap-2">
                <Sparkles size={16} />
                <span>Apply Your Project</span>
              </span>
            </motion.button>
            <a
              href="#forge-projects"
              className="inline-flex items-center justify-center gap-2 bg-white hover:bg-off-white text-ink border border-hairline font-body text-[13.5px] font-semibold px-6 py-3 rounded-full transition-all duration-200 cursor-pointer shadow-sm"
            >
              <BookOpen size={16} className="text-purple" />
              <span>Explore Forge Projects</span>
            </a>
          </div>
        </motion.div>

        {/* Right Column: Image with background blend */}
        <div className="lg:col-span-5 flex justify-center items-center relative">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={inViewIntro ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.95 }}
            transition={getTransition(0.8, 0.2)}
            className="relative w-full max-w-[420px] select-none cursor-default"
          >
            {/* Sparkles Floating around */}
            <div className="absolute top-8 right-6 text-purple/80">
              <Sparkles size={20} className="animate-pulse" />
            </div>
            <div className="absolute bottom-16 left-2 text-purple/60">
              <Sparkles size={16} />
            </div>

            <img 
              src={forgeWebp} 
              alt="Forge Illustration" 
              className="w-full h-auto object-contain filter saturate-[1.05] mix-blend-multiply"
            />
          </motion.div>
        </div>
      </div>

      {/* ─── Featured Projects Section ──────────────────────── */}
      <div ref={refFeatured} id="forge-projects" className="w-full mb-24 scroll-mt-24">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: getInitialY(20) }}
          animate={inViewFeatured ? { opacity: 1, y: 0 } : { opacity: 0, y: getInitialY(20) }}
          transition={getTransition(0.6)}
          className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6 relative"
        >
          {/* Left Side: Tagline, Title, Description */}
          <div className="flex flex-col items-start text-left max-w-[620px]">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-purple text-[10px] select-none">✦</span>
              <span className="font-mono text-[10.5px] font-bold text-purple uppercase tracking-[0.25em]">
                FORGE PROJECTS
              </span>
              <span className="text-purple text-[10px] select-none">✦</span>
            </div>

            <h3 className="font-display font-semibold text-[32px] sm:text-[40px] tracking-tight text-ink leading-tight relative inline-block">
              Forge{' '}
              <span className="font-cursive text-purple text-[38px] sm:text-[48px] inline-block rotate-[-2deg] ml-1 select-none">
                Projects
              </span>
            </h3>
            
            {/* Hand-drawn underline under Projects */}
            <div className="relative w-48 h-2 pointer-events-none -mt-1 mb-4">
              <svg className="w-full h-full text-purple/60" viewBox="0 0 200 8" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M 2 4 Q 50 2, 100 5 T 198 3" />
              </svg>
            </div>

            <p className="text-[13.5px] sm:text-[14px] text-ink/65 leading-relaxed font-body">
              Student-built, community-approved. Click any card to explore.
            </p>
          </div>

          {/* Right Side: Click to expand hint — only when there are projects */}
          {!projectsLoading && featuredProjects.length > 0 && (
            <div className="flex items-center gap-2 select-none self-start md:self-end shrink-0">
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
        </motion.div>

        {/* Content: loading → coming soon → grid */}
        {projectsLoading ? (
          /* Loading spinner */
          <div className="py-16 flex justify-center items-center">
            <div className="w-8 h-8 border-[3px] border-purple border-t-transparent rounded-full animate-spin" />
          </div>
        ) : featuredProjects.length === 0 ? (
          /* Coming Soon state */
          <motion.div
            initial={{ opacity: 0, y: getInitialY(16) }}
            animate={inViewFeatured ? { opacity: 1, y: 0 } : { opacity: 0, y: getInitialY(16) }}
            transition={getTransition(0.6, 0.1)}
            className="w-full border border-dashed border-purple/25 rounded-2xl bg-purple-tint/10 py-16 px-8 flex flex-col items-center justify-center gap-5 select-none text-center"
          >
            {/* Animated sparkle icon */}
            <div className="w-16 h-16 rounded-full bg-purple/10 flex items-center justify-center">
              <Sparkles className="w-7 h-7 text-purple animate-pulse" />
            </div>
            <div>
              <p className="font-mono text-[10px] font-bold text-purple uppercase tracking-[0.25em] mb-2">COMING SOON</p>
              <h4 className="font-display font-semibold text-[22px] text-ink leading-tight">
                The first projects are on their{' '}
                <span className="font-cursive text-purple text-[26px] inline-block rotate-[-2deg] ml-0.5">way!</span>
              </h4>
              <p className="text-[13px] text-ink/55 font-body leading-relaxed mt-2 max-w-[38ch] mx-auto">
                No projects currently. Be the first to apply and get your work showcased to the entire community.
              </p>
            </div>
            <button
              onClick={() => setIsModalOpen(true)}
              className="mt-2 inline-flex items-center gap-2 bg-purple text-white font-body text-[13px] font-semibold px-5 py-2.5 rounded-full shadow-sm hover:bg-[#A78BFA] transition-colors duration-200 cursor-pointer select-none"
            >
              <Sparkles size={14} />
              <span>Apply Your Project</span>
            </button>
          </motion.div>
        ) : (
          /* Projects Grid */
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredProjects.map((project, idx) => (
              <ForgeProjectCard
                key={project.id}
                project={project}
                index={idx}
                getTransition={getTransition}
                shouldReduceMotion={shouldReduceMotion}
              />
            ))}
          </div>
        )}
      </div>

      {/* Idea Call-out Banner at bottom */}
      <div ref={refBanner} className="w-full max-w-[1100px] mx-auto select-none mb-4">
        <motion.div
          initial={{ opacity: 0, y: getInitialY(20) }}
          animate={inViewBanner ? { opacity: 1, y: 0 } : { opacity: 0, y: getInitialY(20) }}
          transition={getTransition(0.7, 0.1)}
          className="w-full bg-purple-tint/30 border border-purple/10 rounded-[16px] p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden shadow-sm"
        >
          {/* Left Details */}
          <div className="flex items-center gap-5 text-left w-full md:w-auto relative z-10">
            {/* Lightbulb circle with dashed loop border */}
            <div className="relative w-14 h-14 shrink-0">
              {/* Outer dashed helper circle */}
              <div className="absolute inset-0 rounded-full border border-dashed border-purple/30 animate-[spin_40s_linear_infinite]" />
              {/* Solid bulb box */}
              <div className="absolute top-1 left-1 w-12 h-12 rounded-full bg-purple text-white flex items-center justify-center shadow-md shrink-0">
                <Lightbulb size={22} className="stroke-[2px]" />
              </div>
            </div>
            {/* Text description */}
            <div className="flex flex-col">
              <h4 className="font-display font-semibold text-lg sm:text-xl text-ink leading-none">
                Have an idea that can <span className="font-cursive text-purple text-[23px] sm:text-[27px] inline-block rotate-[-2.5deg] ml-1">help others?</span>
              </h4>
              <p className="text-[13px] sm:text-[13.5px] text-ink/65 font-body leading-relaxed mt-2">
                Bring it to life with the community.<br />
                Forge your path. Leave your mark.
              </p>
            </div>
          </div>

          {/* Right Button wrapped in a relative container to align sparks */}
          <div className="relative w-full md:w-auto shrink-0 z-10">

            <motion.button
              onClick={() => setIsModalOpen(true)}
              whileHover={{ y: -2, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="group relative overflow-hidden w-full md:w-auto inline-flex items-center justify-center gap-1.5 bg-purple text-white font-body text-[13.5px] font-bold px-8 py-3.5 rounded-[10px] shadow-[0_4px_12px_rgba(124,58,237,0.15)] text-center cursor-pointer select-none"
            >
              <span className="absolute inset-0 bg-[#A78BFA] scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]" />
              <span className="relative z-10 flex items-center gap-1.5">
                <span>Apply Now</span>
                <ArrowRight size={14} className="stroke-[2.5px]" />
              </span>
            </motion.button>
          </div>
        </motion.div>
      </div>

      {/* Overlay Modal Form */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeModal}
              className="absolute inset-0 bg-[#0B0B0D]/50 backdrop-blur-sm"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: 'spring', duration: 0.5 }}
              className="relative w-full max-w-[480px] md:max-w-[850px] bg-white text-ink border border-hairline rounded-[24px] shadow-[0_20px_50px_rgba(124,58,237,0.12)] z-10 flex flex-col md:flex-row text-left overflow-hidden h-auto max-h-[90vh]"
            >
              {/* Close Button */}
              <button
                onClick={closeModal}
                className="absolute top-4 right-4 p-2 rounded-full text-ink/40 hover:text-ink hover:bg-off-white transition-all z-20 cursor-pointer"
                aria-label="Close modal"
              >
                <X size={18} />
              </button>

              {/* Left Side Banner (Desktop Only) */}
              <div className="hidden md:flex md:w-[320px] bg-gradient-to-br from-[#1E1B4B] via-[#2E1065] to-[#4C1D95] text-white p-8 flex-col justify-between shrink-0 select-none relative">
                {/* Decorative glow */}
                <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/25 rounded-full blur-2xl pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-32 h-32 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />

                <div className="relative z-10">
                  <span className="font-mono text-[9px] font-bold text-purple-300 uppercase tracking-widest block mb-1">
                    µLEARN SBC
                  </span>
                  <h3 className="font-display font-bold text-3xl leading-tight mt-2 mb-4">
                    Forge Your <span className="font-cursive text-purple-300 block text-4xl mt-1 select-none">Project</span>
                  </h3>
                  <p className="text-white/70 text-[12px] font-body leading-relaxed mt-4">
                    Share your open source application or ideas to collaborate with the college community and build real impact.
                  </p>
                </div>

                <div className="relative z-10 flex flex-col gap-5 mt-8 border-t border-white/10 pt-6">
                  <div className="flex gap-3 items-start text-left">
                    <Sparkles className="text-purple-300 w-5 h-5 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-xs font-bold font-display text-white">Get Featured</h4>
                      <p className="text-[10.5px] text-white/60 font-body leading-tight mt-0.5">Showcase your project on the hub.</p>
                    </div>
                  </div>
                  <div className="flex gap-3 items-start text-left">
                    <Users className="text-purple-300 w-5 h-5 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-xs font-bold font-display text-white">Collaborate</h4>
                      <p className="text-[10.5px] text-white/60 font-body leading-tight mt-0.5">Find contributors and teammates.</p>
                    </div>
                  </div>
                  <div className="flex gap-3 items-start text-left">
                    <Rocket className="text-purple-300 w-5 h-5 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-xs font-bold font-display text-white">Drive Impact</h4>
                      <p className="text-[10.5px] text-white/60 font-body leading-tight mt-0.5">Solve real campus-wide problems.</p>
                    </div>
                  </div>
                </div>

                <div className="relative z-10 text-[9px] font-mono text-purple-300/50 mt-8">
                  © 2026 µLearn SBC
                </div>
              </div>

              {/* Right Side Column (Form content) */}
              <div className="flex-1 p-6 sm:p-8 overflow-y-auto max-h-[85vh] no-scrollbar">
                {submitSuccess ? (
                  /* Success View */
                  <div className="flex flex-col items-center justify-center py-10 text-center h-full">
                    <div className="w-16 h-16 bg-[#C6F4E2] text-emerald-600 rounded-full flex items-center justify-center mb-6 shadow-sm select-none">
                      <CheckCircle2 size={32} />
                    </div>
                    <h3 className="font-display font-semibold text-2xl text-ink mb-2">
                      Application Submitted!
                    </h3>
                    <p className="text-[14px] text-ink/75 leading-relaxed font-body max-w-[32ch] mb-8">
                      Thank you for applying. We will review your project details and get back to you soon.
                    </p>
                    <button
                      onClick={closeModal}
                      className="w-full bg-purple hover:bg-purple-dark text-white font-body text-[13.5px] font-semibold py-3 rounded-full shadow-sm transition-all duration-200 select-none cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                ) : (
                  /* Form View */
                  <form onSubmit={handleFormSubmit} className="flex flex-col">
                    {/* Header */}
                    <div className="mb-6">
                      <span className="font-mono text-[9px] font-bold text-purple uppercase tracking-wider block mb-1">
                        FORGE SUBMISSION
                      </span>
                      <h3 className="font-display font-semibold text-2xl text-ink">
                        Apply Your Project
                      </h3>
                      <p className="text-[13px] text-ink/65 font-body leading-normal mt-1">
                        Showcase your work or invite members to contribute.
                      </p>
                    </div>

                    {/* Errors */}
                    {submitError && (
                      <div className="mb-5 bg-red-50 border border-red-200/80 rounded-[8px] p-3 text-[12px] text-red-600 font-body select-none">
                        {submitError}
                      </div>
                    )}

                    {/* Project Name Field */}
                    <div className="flex flex-col mb-4">
                      <label className="font-display font-semibold text-[13px] text-ink/80 mb-1.5">
                        Project Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. KarmaCalc"
                        value={formData.projectName}
                        onChange={(e) => setFormData({ ...formData, projectName: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-[8px] border border-hairline bg-off-white text-ink font-body text-[13.5px] placeholder:text-ink/35 focus:outline-none focus:border-purple focus:ring-1 focus:ring-purple transition-all duration-200"
                      />
                    </div>

                    {/* Project Description Field */}
                    <div className="flex flex-col mb-4">
                      <label className="font-display font-semibold text-[13px] text-ink/80 mb-1.5">
                        Project Description *
                      </label>
                      <textarea
                        required
                        rows={3}
                        placeholder="Describe what your project does, the problem it solves, and how it helps the community."
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-[8px] border border-hairline bg-off-white text-ink font-body text-[13.5px] placeholder:text-ink/35 focus:outline-none focus:border-purple focus:ring-1 focus:ring-purple transition-all duration-200 resize-none"
                      />
                    </div>

                    {/* Tech Stack Field */}
                    <div className="flex flex-col mb-4">
                      <label className="font-display font-semibold text-[13px] text-ink/80 mb-1.5">
                        Tech Stack / Technologies
                        <span className="ml-1.5 font-body font-normal text-[11px] text-ink/40">(comma-separated)</span>
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. React, Node.js, Firebase, Tailwind"
                        value={formData.techStack}
                        onChange={(e) => setFormData({ ...formData, techStack: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-[8px] border border-hairline bg-off-white text-ink font-body text-[13.5px] placeholder:text-ink/35 focus:outline-none focus:border-purple focus:ring-1 focus:ring-purple transition-all duration-200"
                      />
                    </div>

                    {/* Open Source Selection */}
                    <div className="flex flex-col mb-4">
                      <label className="font-display font-semibold text-[13px] text-ink/80 mb-2">
                        Is it Open Source? *
                      </label>
                      <div className="flex gap-4">
                        <label className="flex items-center gap-2 cursor-pointer font-body text-[13.5px] text-ink/80">
                          <input
                            type="radio"
                            name="isOpenSource"
                            value="yes"
                            checked={formData.isOpenSource === 'yes'}
                            onChange={() => setFormData({ ...formData, isOpenSource: 'yes' })}
                            className="w-4 h-4 text-purple focus:ring-purple border-gray-300 accent-purple"
                          />
                          <span>Yes</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer font-body text-[13.5px] text-ink/80">
                          <input
                            type="radio"
                            name="isOpenSource"
                            value="no"
                            checked={formData.isOpenSource === 'no'}
                            onChange={() => setFormData({ ...formData, isOpenSource: 'no' })}
                            className="w-4 h-4 text-purple focus:ring-purple border-gray-300 accent-purple"
                          />
                          <span>No</span>
                        </label>
                      </div>
                    </div>

                    {/* Need Contribution Selection */}
                    <div className="flex flex-col mb-4">
                      <label className="font-display font-semibold text-[13px] text-ink/80 mb-2">
                        Need Contributions? *
                      </label>
                      <div className="flex flex-col gap-2.5">
                        <label className="flex items-center gap-2 cursor-pointer font-body text-[13.5px] text-ink/80">
                          <input
                            type="radio"
                            name="needContribution"
                            value="yes"
                            checked={formData.needContribution === 'yes'}
                            onChange={() => setFormData({ ...formData, needContribution: 'yes' })}
                            className="w-4 h-4 text-purple focus:ring-purple border-gray-300 accent-purple"
                          />
                          <span>Yes, I need contributors</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer font-body text-[13.5px] text-ink/80">
                          <input
                            type="radio"
                            name="needContribution"
                            value="no"
                            checked={formData.needContribution === 'no'}
                            onChange={() => setFormData({ ...formData, needContribution: 'no' })}
                            className="w-4 h-4 text-purple focus:ring-purple border-gray-300 accent-purple"
                          />
                          <span>No, just showcase the project</span>
                        </label>
                      </div>
                    </div>

                    {/* GitHub Link Field */}
                    <div className="flex flex-col mb-4">
                      <label className="font-display font-semibold text-[13px] text-ink/80 mb-1.5">
                        Project GitHub Link *
                      </label>
                      <input
                        type="url"
                        required
                        placeholder="e.g. https://github.com/username/project"
                        value={formData.githubLink}
                        onChange={(e) => setFormData({ ...formData, githubLink: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-[8px] border border-hairline bg-off-white text-ink font-body text-[13.5px] placeholder:text-ink/35 focus:outline-none focus:border-purple focus:ring-1 focus:ring-purple transition-all duration-200"
                      />
                    </div>

                    {/* Live Site URL Field */}
                    <div className="flex flex-col mb-4">
                      <label className="font-display font-semibold text-[13px] text-ink/80 mb-1">
                        Live Site URL
                        <span className="ml-1.5 font-body font-normal text-[11px] text-ink/40">(optional — only if hosted)</span>
                      </label>
                      <input
                        type="url"
                        placeholder="e.g. https://myproject.vercel.app"
                        value={formData.liveUrl}
                        onChange={(e) => setFormData({ ...formData, liveUrl: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-[8px] border border-hairline bg-off-white text-ink font-body text-[13.5px] placeholder:text-ink/35 focus:outline-none focus:border-purple focus:ring-1 focus:ring-purple transition-all duration-200"
                      />
                    </div>

                    {/* Project Image URL Field */}
                    <div className="flex flex-col mb-4">
                      <label className="font-display font-semibold text-[13px] text-ink/80 mb-1">
                        Project Image URL
                      </label>
                      <p className="text-[11px] text-ink/45 font-body mb-1.5">
                        Upload your image to{' '}
                        <a
                          href="https://imgbb.com"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-purple underline underline-offset-2 hover:text-purple/80"
                        >
                          imgbb.com
                        </a>{' '}
                        and paste the direct image link here.
                      </p>
                      <input
                        type="url"
                        placeholder="e.g. https://i.ibb.co/xxxx/image.png"
                        value={formData.cardImage}
                        onChange={(e) => setFormData({ ...formData, cardImage: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-[8px] border border-hairline bg-off-white text-ink font-body text-[13.5px] placeholder:text-ink/35 focus:outline-none focus:border-purple focus:ring-1 focus:ring-purple transition-all duration-200"
                      />
                      {/* Tiny live preview */}
                      {formData.cardImage.trim() && (
                        <div className="mt-2 rounded-[8px] overflow-hidden border border-purple/20 h-24 bg-zinc-100">
                          <img
                            src={formData.cardImage.trim()}
                            alt="Preview"
                            className="w-full h-full object-cover"
                            onError={(e) => { e.currentTarget.style.display = 'none'; }}
                          />
                        </div>
                      )}
                    </div>

                    {/* Author Header */}
                    <div className="border-t border-hairline/60 pt-4 mt-2 mb-4">
                      <span className="font-mono text-[9px] font-bold text-purple uppercase tracking-wider block mb-1">
                        AUTHOR DETAILS
                      </span>
                    </div>

                    {/* Author Name Field */}
                    <div className="flex flex-col mb-4">
                      <label className="font-display font-semibold text-[13px] text-ink/80 mb-1.5">
                        Author Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. John Doe"
                        value={formData.authorName}
                        onChange={(e) => setFormData({ ...formData, authorName: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-[8px] border border-hairline bg-off-white text-ink font-body text-[13.5px] placeholder:text-ink/35 focus:outline-none focus:border-purple focus:ring-1 focus:ring-purple transition-all duration-200"
                      />
                    </div>

                    {/* Author Email Field */}
                    <div className="flex flex-col mb-4">
                      <label className="font-display font-semibold text-[13px] text-ink/80 mb-1.5">
                        Author Email *
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="e.g. john.doe@example.com"
                        value={formData.authorEmail}
                        onChange={(e) => setFormData({ ...formData, authorEmail: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-[8px] border border-hairline bg-off-white text-ink font-body text-[13.5px] placeholder:text-ink/35 focus:outline-none focus:border-purple focus:ring-1 focus:ring-purple transition-all duration-200"
                      />
                    </div>

                    {/* Phone Number Field */}
                    <div className="flex flex-col mb-4">
                      <label className="font-display font-semibold text-[13px] text-ink/80 mb-1.5">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        placeholder="e.g. +91 9876543210"
                        value={formData.authorPhone}
                        onChange={(e) => setFormData({ ...formData, authorPhone: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-[8px] border border-hairline bg-off-white text-ink font-body text-[13.5px] placeholder:text-ink/35 focus:outline-none focus:border-purple focus:ring-1 focus:ring-purple transition-all duration-200"
                      />
                    </div>

                    {/* LinkedIn Profile Field */}
                    <div className="flex flex-col mb-4">
                      <label className="font-display font-semibold text-[13px] text-ink/80 mb-1.5">
                        LinkedIn Profile Link
                      </label>
                      <input
                        type="url"
                        placeholder="e.g. https://linkedin.com/in/username"
                        value={formData.authorLinkedin}
                        onChange={(e) => setFormData({ ...formData, authorLinkedin: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-[8px] border border-hairline bg-off-white text-ink font-body text-[13.5px] placeholder:text-ink/35 focus:outline-none focus:border-purple focus:ring-1 focus:ring-purple transition-all duration-200"
                      />
                    </div>

                    {/* Portfolio Field */}
                    <div className="flex flex-col mb-6">
                      <label className="font-display font-semibold text-[13px] text-ink/80 mb-1.5">
                        Portfolio / Website Link
                      </label>
                      <input
                        type="url"
                        placeholder="e.g. https://myportfolio.dev"
                        value={formData.authorPortfolio}
                        onChange={(e) => setFormData({ ...formData, authorPortfolio: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-[8px] border border-hairline bg-off-white text-ink font-body text-[13.5px] placeholder:text-ink/35 focus:outline-none focus:border-purple focus:ring-1 focus:ring-purple transition-all duration-200"
                      />
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full bg-purple hover:bg-purple-dark disabled:bg-purple/50 text-white font-body text-[13.5px] font-semibold py-3 rounded-full shadow-sm transition-all duration-200 flex items-center justify-center gap-2 select-none cursor-pointer"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 size={16} className="animate-spin" />
                          <span>Submitting...</span>
                        </>
                      ) : (
                        <span>Submit Project</span>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </Section>
  );
}

/* ─────────────────────────────────────────────────────────────
   Forge Featured Project Card (expandable dialog)
   Same visual style as the Impact section ProjectCard.
───────────────────────────────────────────────────────────── */
function ForgeProjectCard({ project, index, getTransition, shouldReduceMotion }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-10%' });

  const defaultImages = [
    'https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=1200',
    'https://images.unsplash.com/photo-1542831371-29b0f74f9713?q=80&w=1200',
    'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=1200',
    'https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=1200',
  ];
  const imgSrc =
    project.cardImage ||
    project.imageUrl ||
    project.image ||
    defaultImages[index % defaultImages.length];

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
              {project.projectStatus || 'FEATURED'}
            </span>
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
              {project.description || 'A student project built to make a real campus difference.'}
            </p>

            {/* Tech Stack Tags & Badges */}
            <div className="flex flex-wrap gap-1.5 mt-2">
              {project.techStack &&
                project.techStack.slice(0, 3).map((tech) => (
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

        {/* Modal Dialog */}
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
                    {project.projectStatus || 'FEATURED PROJECT'}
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
                <div className="flex items-center gap-3 flex-wrap">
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
              </div>

              <DialogTitle className="font-display font-bold text-2xl sm:text-3xl text-ink">
                {project.projectName}
              </DialogTitle>

              <DialogDescription>
                <div className="text-zinc-600 text-sm sm:text-base leading-relaxed font-body whitespace-pre-line mb-6">
                  {project.description || 'No detailed description available for this project.'}
                </div>

                {/* Tech Stack */}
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

                {/* Author Info */}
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
                      <a href={`mailto:${project.authorEmail}`} className="hover:underline text-purple">
                        {project.authorEmail}
                      </a>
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

                  {/* Social Links */}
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
