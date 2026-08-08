import React, { useRef, useState } from 'react';
import { motion, useInView, useReducedMotion, AnimatePresence } from 'framer-motion';
import { Mic, ArrowRight, Users, Presentation, Sparkles, Award, FileText, X, CheckCircle2, Loader2 } from 'lucide-react';
import Section from '../layout/Section';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebase';
import micWebp from '../../assets/mic.webp';

/**
 * Open Mic Section Component.
 * tone: light (bg-white text-ink).
 * Displays a student speaker session sign-up callout and feature list.
 */
export default function OpenMic() {
  const shouldReduceMotion = useReducedMotion();

  const refHeader = useRef(null);
  const refFeatures = useRef(null);
  const refBanner = useRef(null);

  const inViewHeader = useInView(refHeader, { once: true, margin: '-10%' });
  const inViewFeatures = useInView(refFeatures, { once: true, margin: '-10%' });
  const inViewBanner = useInView(refBanner, { once: true, margin: '-10%' });

  // Modal & Form States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    topic: '',
    description: '',
    preferredDate: ''
  });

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
    setTimeout(() => {
      setSubmitSuccess(false);
      setSubmitError('');
      setFormData({
        name: '',
        email: '',
        phone: '',
        topic: '',
        description: '',
        preferredDate: ''
      });
    }, 200);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setIsSubmitting(true);

    const nameClean = formData.name.trim();
    const emailClean = formData.email.trim();
    const phoneClean = formData.phone.trim();
    const topicClean = formData.topic.trim();
    const descClean = formData.description.trim();

    if (!nameClean || !emailClean || !phoneClean || !topicClean || !descClean) {
      setSubmitError('All fields marked with * are required.');
      setIsSubmitting(false);
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailClean)) {
      setSubmitError('Please enter a valid email address.');
      setIsSubmitting(false);
      return;
    }

    try {
      await addDoc(collection(db, 'openmic_submissions'), {
        name: nameClean,
        email: emailClean,
        phone: phoneClean,
        topic: topicClean,
        description: descClean,
        preferredDate: formData.preferredDate || null,
        status: 'pending',
        createdAt: serverTimestamp()
      });
      setSubmitSuccess(true);
    } catch (err) {
      console.error('[Open Mic Form] Submit Error:', err);
      setSubmitError(err.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Section id="openmic" tone="light" className="relative overflow-hidden">
      {/* Sparkles / Background Accents */}
      <div className="absolute top-12 left-1/4 w-72 h-72 bg-purple/5 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-12 right-1/4 w-96 h-96 bg-purple/5 rounded-full blur-3xl pointer-events-none -z-10" />

      {/* Hero Grid Block */}
      <div ref={refHeader} className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center mb-24">
        {/* Left Column: Typography, Description, and CTA */}
        <motion.div
          initial={{ opacity: 0, y: getInitialY(20) }}
          animate={inViewHeader ? { opacity: 1, y: 0 } : { opacity: 0, y: getInitialY(20) }}
          transition={getTransition(0.7)}
          className="lg:col-span-7 flex flex-col items-start text-left"
        >
          {/* Top Tagline */}
          <div className="flex items-center gap-2 mb-4">
            <Mic size={14} className="text-purple" />
            <span className="font-mono text-[10.5px] font-bold text-purple uppercase tracking-[0.25em]">
              OPEN MIC +
            </span>
          </div>

          {/* Heading */}
          <h2 className="font-display font-semibold text-[38px] sm:text-[48px] leading-[1.12] tracking-tight text-ink mb-6 relative">
            Your Voice. <br />
            <span className="font-cursive text-purple text-[46px] sm:text-[56px] leading-none inline-block rotate-[-2deg] select-none">
              Our Stage.
            </span>
          </h2>

          {/* Description */}
          <div className="space-y-4 text-[14.5px] sm:text-[15.5px] text-ink/75 leading-relaxed font-body mb-8 mt-4">
            <p>
              Open Mic is a platform for students who want to share knowledge, skills, and ideas with the community.
            </p>
            <p>
              Pick a topic you're passionate about and inspire others.
            </p>
          </div>

          {/* CTA button */}
          <motion.button
            onClick={() => setIsModalOpen(true)}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            className="group relative overflow-hidden inline-flex items-center justify-center gap-2 bg-purple text-white font-body text-[13.5px] font-semibold px-6 py-3 rounded-full shadow-sm cursor-pointer select-none"
          >
            <span className="absolute inset-0 bg-[#A78BFA] scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]" />
            <span className="relative z-10 flex items-center gap-2">
              <Mic size={15} />
              <span>Share Your Session</span>
              <ArrowRight size={14} className="stroke-[2.5px] ml-1" />
            </span>
          </motion.button>
        </motion.div>

        {/* Right Column: Image with background blend */}
        <div className="lg:col-span-5 flex justify-center items-center relative">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={inViewHeader ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.95 }}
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
              src={micWebp} 
              alt="Microphone Illustration" 
              className="w-full h-auto object-contain filter saturate-[1.05] mix-blend-multiply"
            />
          </motion.div>
        </div>
      </div>

      {/* Feature Row Block */}
      <div ref={refFeatures} className="w-full mb-24 border-t border-hairline pt-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            {
              icon: <Users size={20} className="text-purple" />,
              title: "For Students, By Students",
              desc: "A peer-to-peer space to learn and grow together."
            },
            {
              icon: <Presentation size={20} className="text-purple" />,
              title: "Share What You Know",
              desc: "Teach, demonstrate, or talk about anything you love."
            },
            {
              icon: <Sparkles size={20} className="text-purple" />,
              title: "Build & Inspire",
              desc: "Build your confidence and inspire the community."
            },
            {
              icon: <Award size={20} className="text-purple" />,
              title: "Get Recognized",
              desc: "Get featured and appreciated by peers and mentors."
            }
          ].map((feature, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: getInitialY(15) }}
              animate={inViewFeatures ? { opacity: 1, y: 0 } : { opacity: 0, y: getInitialY(15) }}
              transition={getTransition(0.6, idx * 0.1)}
              className="flex flex-col items-start text-left"
            >
              {/* Circle Icon Badge */}
              <div className="w-12 h-12 rounded-full bg-purple/10 flex items-center justify-center mb-4">
                {feature.icon}
              </div>
              <h4 className="font-display font-semibold text-[15px] sm:text-[16px] text-ink mb-2">
                {feature.title}
              </h4>
              <p className="text-[12.5px] sm:text-[13px] text-ink/65 leading-relaxed font-body">
                {feature.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Bottom Callout Banner */}
      <div ref={refBanner} className="w-full">
        <motion.div
          initial={{ opacity: 0, y: getInitialY(20) }}
          animate={inViewBanner ? { opacity: 1, y: 0 } : { opacity: 0, y: getInitialY(20) }}
          transition={getTransition(0.7, 0.1)}
          className="w-full bg-purple-tint/30 border border-purple/10 rounded-[20px] p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden shadow-sm"
        >
          {/* Left Details */}
          <div className="flex items-center gap-5 text-left w-full md:w-auto relative z-10">
            {/* Mic circle with dashed loop border */}
            <div className="relative w-14 h-14 shrink-0">
              <div className="absolute inset-0 rounded-full border border-dashed border-purple/30 animate-[spin_40s_linear_infinite]" />
              <div className="absolute top-1 left-1 w-12 h-12 rounded-full bg-purple text-white flex items-center justify-center shadow-md shrink-0">
                <Mic size={22} className="stroke-[2px]" />
              </div>
            </div>
            {/* Text description */}
            <div className="flex flex-col">
              <h4 className="font-display font-semibold text-lg sm:text-xl text-ink leading-none">
                Have a topic in mind?{' '}
                <span className="font-cursive text-purple text-[23px] sm:text-[27px] inline-block rotate-[-2.5deg] ml-1 select-none">
                  We'd love to hear it!
                </span>
              </h4>
              <p className="text-[13px] sm:text-[13.5px] text-ink/65 font-body leading-relaxed mt-2">
                Fill in your details and topic, and our team will get in touch with you<br />
                to help you plan your session.
              </p>
            </div>
          </div>

          {/* Right Button */}
          <div className="relative w-full md:w-auto shrink-0 z-10">
            <motion.button
              onClick={() => setIsModalOpen(true)}
              whileHover={{ y: -2, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="group relative overflow-hidden w-full md:w-auto inline-flex items-center justify-center gap-1.5 bg-purple text-white font-body text-[13.5px] font-bold px-8 py-3.5 rounded-[10px] shadow-[0_4px_12px_rgba(124,58,237,0.15)] text-center cursor-pointer select-none"
            >
              <span className="absolute inset-0 bg-[#A78BFA] scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]" />
              <span className="relative z-10 flex items-center gap-1.5">
                <FileText size={15} />
                <span>Fill in Your Details</span>
                <ArrowRight size={14} className="stroke-[2.5px] ml-1" />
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
                    Open Mic <span className="font-cursive text-purple-300 block text-4xl mt-1 select-none">Session</span>
                  </h3>
                  <p className="text-white/70 text-[12px] font-body leading-relaxed mt-4">
                    Share your unique insights, projects, or interests with the college community and inspire learning.
                  </p>
                </div>

                <div className="relative z-10 flex flex-col gap-5 mt-8 border-t border-white/10 pt-6">
                  <div className="flex gap-3 items-start text-left">
                    <Mic className="text-purple-300 w-5 h-5 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-xs font-bold font-display text-white">Share Session</h4>
                      <p className="text-[10.5px] text-white/60 font-body leading-tight mt-0.5">Take the stage and talk about what you love.</p>
                    </div>
                  </div>
                  <div className="flex gap-3 items-start text-left">
                    <Users className="text-purple-300 w-5 h-5 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-xs font-bold font-display text-white">Educate Peers</h4>
                      <p className="text-[10.5px] text-white/60 font-body leading-tight mt-0.5">Teach others and build community knowledge.</p>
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
                      Session Proposed!
                    </h3>
                    <p className="text-[14px] text-ink/75 leading-relaxed font-body max-w-[32ch] mb-8">
                      Thank you for submitting your topic. Our team will review the details and get back to you shortly.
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
                        OPEN MIC SUBMISSION
                      </span>
                      <h3 className="font-display font-semibold text-2xl text-ink">
                        Propose a Session
                      </h3>
                      <p className="text-[13px] text-ink/65 font-body leading-normal mt-1">
                        Share your knowledge and talk to the community.
                      </p>
                    </div>

                    {/* Errors */}
                    {submitError && (
                      <div className="mb-5 bg-red-50 border border-red-200/80 rounded-[8px] p-3 text-[12px] text-red-600 font-body select-none">
                        {submitError}
                      </div>
                    )}

                    {/* Student Name */}
                    <div className="flex flex-col mb-4">
                      <label className="font-display font-semibold text-[13px] text-ink/80 mb-1.5">
                        Your Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. John Doe"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-[8px] border border-hairline bg-off-white text-ink font-body text-[13.5px] placeholder:text-ink/35 focus:outline-none focus:border-purple focus:ring-1 focus:ring-purple transition-all duration-200"
                      />
                    </div>

                    {/* Email */}
                    <div className="flex flex-col mb-4">
                      <label className="font-display font-semibold text-[13px] text-ink/80 mb-1.5">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="e.g. john.doe@example.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-[8px] border border-hairline bg-off-white text-ink font-body text-[13.5px] placeholder:text-ink/35 focus:outline-none focus:border-purple focus:ring-1 focus:ring-purple transition-all duration-200"
                      />
                    </div>

                    {/* Phone/WhatsApp */}
                    <div className="flex flex-col mb-4">
                      <label className="font-display font-semibold text-[13px] text-ink/80 mb-1.5">
                        Phone / WhatsApp Number *
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="e.g. +91 9876543210"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-[8px] border border-hairline bg-off-white text-ink font-body text-[13.5px] placeholder:text-ink/35 focus:outline-none focus:border-purple focus:ring-1 focus:ring-purple transition-all duration-200"
                      />
                    </div>

                    {/* Topic Title */}
                    <div className="flex flex-col mb-4">
                      <label className="font-display font-semibold text-[13px] text-ink/80 mb-1.5">
                        Proposed Topic *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Introduction to Git & GitHub"
                        value={formData.topic}
                        onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-[8px] border border-hairline bg-off-white text-ink font-body text-[13.5px] placeholder:text-ink/35 focus:outline-none focus:border-purple focus:ring-1 focus:ring-purple transition-all duration-200"
                      />
                    </div>

                    {/* Topic Description */}
                    <div className="flex flex-col mb-4">
                      <label className="font-display font-semibold text-[13px] text-ink/80 mb-1.5">
                        Brief Description / Outline *
                      </label>
                      <textarea
                        required
                        rows={3}
                        placeholder="What will you cover in this session? Outline key points."
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-[8px] border border-hairline bg-off-white text-ink font-body text-[13.5px] placeholder:text-ink/35 focus:outline-none focus:border-purple focus:ring-1 focus:ring-purple transition-all duration-200 resize-none"
                      />
                    </div>

                    {/* Preferred Date/Time */}
                    <div className="flex flex-col mb-6">
                      <label className="font-display font-semibold text-[13px] text-ink/80 mb-1">
                        Preferred Date / Week
                        <span className="ml-1.5 font-body font-normal text-[11px] text-ink/40">(optional)</span>
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Next Wednesday afternoon"
                        value={formData.preferredDate}
                        onChange={(e) => setFormData({ ...formData, preferredDate: e.target.value })}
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
                          <span>Submitting Proposal...</span>
                        </>
                      ) : (
                        <span>Submit Session Proposal</span>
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
