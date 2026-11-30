import React from 'react';
import { motion } from 'framer-motion';
import {
  GraduationCap,
  Users,
  Upload,
  Star,
  RefreshCw,
  Heart,
  ShieldCheck,
  ArrowRight,
  ArrowUp,
} from 'lucide-react';
import { FaDiscord, FaInstagram, FaLinkedinIn, FaWhatsapp } from 'react-icons/fa6';

import footerMuSketch from '../../assets/footer_mu_sketch.png';
import footerWordmarkSketch from '../../assets/footer_wordmark_sketch.png';
import sbceLogo from '../../assets/sbcelogo.jpg';
import footerNoteCard from '../../assets/footer_note_card.png';
import sbcLogo from '../../assets/sbc.png';

const valueBadges = [
  { icon: Upload, label: 'SHIP IN PUBLIC' },
  { icon: Star, label: 'EARN KARMA POINTS' },
  { icon: RefreshCw, label: 'AUTONOMOUS CIRCLES' },
  { icon: Heart, label: 'PEER LEARNING' },
  { icon: ShieldCheck, label: 'PROOF OF WORK' },
  { icon: GraduationCap, label: 'LEARN BY DOING' },
  { icon: Users, label: 'MENTOR BY SHARING' },
];

const resourcesLinks = [
  { name: 'µLearn Global', url: 'https://mulearn.org' },
  { name: 'Documentation', url: 'https://docs.mulearn.org' },
  { name: 'Discord Server', url: 'https://discord.gg/mTuerRmEAr' },
  { name: 'Brand Assets', url: 'https://mulearn.org/brand-assets' },
];

const contactLinks = [
  { name: 'SBCE Site', url: 'https://sbce.ac.in' },
  {
    name: 'mulearnsbc@gmail.com',
    url: 'https://mail.google.com/mail/?view=cm&fs=1&to=mulearnsbc@gmail.com',
  },
  { name: 'About Chapter', url: '#about' },
  { name: 'Join µLearn', url: '#circles' },
];

const socialLinks = [
  { name: 'Discord', url: 'https://discord.gg/mTuerRmEAr', icon: FaDiscord },
  { name: 'Instagram', url: 'https://www.instagram.com/mulearn.sbc', icon: FaInstagram },
  { name: 'LinkedIn', url: 'https://www.linkedin.com/company/mulearnsbc', icon: FaLinkedinIn },
  {
    name: 'WhatsApp',
    url: 'https://whatsapp.com/channel/0029VbBv02ECsU9LjmgbJh0Q',
    icon: FaWhatsapp,
  },
];

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative bg-white text-ink border-t border-hairline pt-10 sm:pt-12 select-none font-body overflow-hidden">
      {/* 1. Large Branding Sketch Header */}
      <div className="max-w-[1440px] mx-auto px-6 lg:px-14 mb-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left: µ Greek sketch */}
          <div className="lg:col-span-3 flex justify-center lg:justify-start lg:pl-12">
            <img
              src={footerMuSketch}
              alt="mu sketch"
              className="h-24 sm:h-28 object-contain select-none pointer-events-none"
            />
          </div>

          {/* Center: MULEARN SBC wordmark sketch */}
          <div className="lg:col-span-6 flex flex-col items-center text-center">
            <img
              src={footerWordmarkSketch}
              alt="MULEARN SBC"
              className="h-14 sm:h-16 object-contain select-none pointer-events-none mb-2.5"
            />
            <p className="text-[12.5px] sm:text-[13.5px] text-ink/60 tracking-tight font-body">
              Students learning together. Building together. Shipping together.
            </p>
          </div>

          {/* Right: SBCE Logo */}
          <div className="lg:col-span-3 flex justify-center lg:justify-end lg:pr-10">
            <img
              src={sbceLogo}
              alt="SBCE Logo"
              className="h-20 sm:h-24 object-contain select-none pointer-events-none"
            />
          </div>
        </div>
      </div>

      {/* 2. Core Values Horizontal Banner (Infinite Loop Marquee) */}
      <div className="border-t border-b border-hairline/80 py-2.5 bg-white overflow-hidden select-none w-full relative z-10">
        <div className="flex items-center gap-8 animate-marquee whitespace-nowrap">
          {[...valueBadges, ...valueBadges].map((badge, idx) => {
            const Icon = badge.icon;
            return (
              <React.Fragment key={idx}>
                <div className="flex items-center gap-2.5 shrink-0">
                  <Icon size={14} className="text-purple shrink-0" />
                  <span className="font-handwritten text-[13px] sm:text-[14px] font-bold tracking-wider text-ink uppercase">
                    {badge.label}
                  </span>
                </div>
                <div className="h-4 w-[1px] bg-hairline shrink-0" />
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* 3. Main Footer Columns + Giant Watermark */}
      <div className="relative pt-6 pb-3">
        {/* Giant Background Watermark */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-x-0 bottom-0 z-0 flex justify-center overflow-hidden"
        >
          <span className="font-display font-black uppercase tracking-[-0.03em] leading-[0.78] text-purple/[0.13] whitespace-nowrap text-[clamp(3.6rem,13.4vw,13.5rem)] translate-y-[4%]">
            MULEARN SBC
          </span>
          <div className="absolute inset-x-0 bottom-0 h-20 sm:h-28 bg-gradient-to-t from-white via-white/80 to-transparent" />
        </div>

        {/* Column Grid with Vertical Dividers */}
        <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[8fr_23fr_11fr_14fr_14fr_20fr_10fr] items-stretch">
            {/* Col 1: MENU label */}
            <div className="hidden lg:flex flex-col justify-start pt-1 pr-4">
              <span className="font-mono text-[9px] font-medium uppercase tracking-widest text-ink/45">
                MENU
              </span>
            </div>

            {/* Col 2: Chapter Logo, Info & Socials */}
            <div className="lg:border-l lg:border-hairline/75 lg:px-5 pt-1 pb-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3 mb-4 select-none">
                  <img
                    src={sbcLogo}
                    alt="µlearn"
                    className="h-6 sm:h-7 object-contain pointer-events-none"
                  />
                  <div className="flex flex-col border-l border-hairline pl-3">
                    <span className="font-display font-bold text-sm tracking-tight text-ink leading-tight">
                      SBC
                    </span>
                    <span className="font-mono text-[9px] font-bold tracking-widest text-purple">
                      CAMPUS CHAPTER
                    </span>
                  </div>
                </div>

                <p className="text-[11.5px] text-ink/65 leading-[1.6] font-body mb-5 max-w-[33ch]">
                  Sree Buddha College of Engineering&apos;s official chapter of µLearn Foundation.
                  Promoting decentralized peer-to-peer technical learning, side projects, and
                  public proof-of-work.
                </p>
              </div>

              <div>
                <span className="block font-mono text-[9px] font-medium uppercase tracking-widest text-ink/45 mb-2.5">
                  SOCIALS
                </span>
                <div className="flex items-center gap-2.5">
                  {socialLinks.map((item) => {
                    const SocialIcon = item.icon;
                    return (
                      <a
                        key={item.name}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={item.name}
                        className="w-8 h-8 rounded-full bg-[#525258] text-white flex items-center justify-center hover:bg-purple transition-colors duration-200 shadow-sm"
                      >
                        <SocialIcon className="w-3.5 h-3.5" />
                      </a>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Col 3: Architectural Spacer */}
            <div className="hidden lg:block lg:border-l lg:border-hairline/75" />

            {/* Col 4: Resources */}
            <div className="lg:border-l lg:border-hairline/75 lg:px-5 pt-1 pb-8">
              <h4 className="font-mono text-[9px] font-medium uppercase tracking-widest text-ink/45 mb-4">
                RESOURCES
              </h4>
              <ul className="space-y-0.5">
                {resourcesLinks.map((link) => (
                  <li key={link.name}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between text-[12px] text-ink/75 hover:text-purple transition-colors duration-200 py-2 border-b border-hairline/60"
                    >
                      <span>{link.name}</span>
                      <ArrowRight
                        size={11}
                        className="text-ink/40 group-hover:text-purple group-hover:translate-x-0.5 transition-all duration-200"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Col 5: Contact SBC */}
            <div className="lg:border-l lg:border-hairline/75 lg:px-5 pt-1 pb-8">
              <h4 className="font-mono text-[9px] font-medium uppercase tracking-widest text-ink/45 mb-4">
                CONTACT SBC
              </h4>
              <ul className="space-y-0.5">
                {contactLinks.map((link) => (
                  <li key={link.name}>
                    <a
                      href={link.url}
                      {...(link.url.startsWith('http')
                        ? { target: '_blank', rel: 'noopener noreferrer' }
                        : {})}
                      className="group flex items-center justify-between text-[12px] text-ink/75 hover:text-purple transition-colors duration-200 py-2 border-b border-hairline/60"
                    >
                      <span className="truncate pr-2">{link.name}</span>
                      <ArrowRight
                        size={11}
                        className="shrink-0 text-ink/40 group-hover:text-purple group-hover:translate-x-0.5 transition-all duration-200"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Col 6: Paperclip Quote Card */}
            <div className="lg:border-l lg:border-hairline/75 lg:px-4 pt-4 pb-8 flex items-center justify-center">
              <motion.div
                whileHover={{ rotate: 2, scale: 1.04, y: -3 }}
                transition={{ type: 'spring', stiffness: 300, damping: 16 }}
                className="w-[190px] sm:w-[215px] select-none cursor-default"
              >
                <img
                  src={footerNoteCard}
                  alt="Small circles Big impact"
                  className="w-full h-auto object-contain pointer-events-none drop-shadow-md"
                />
              </motion.div>
            </div>

            {/* Col 7: Back to Top */}
            <div className="lg:border-l lg:border-hairline/75 lg:pl-4 pt-1 pb-6 flex justify-start lg:justify-end items-start">
              <button
                type="button"
                onClick={scrollToTop}
                className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-white/95 px-3.5 py-1.5 text-[11px] font-medium text-ink/65 hover:text-purple hover:border-purple/40 transition-colors duration-200 shadow-sm whitespace-nowrap"
              >
                <span>Back to Top</span>
                <ArrowUp size={11} />
              </button>
            </div>
          </div>

          {/* 4. Bottom Copyright and Credits */}
          <div className="pt-4 pb-1 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <span className="font-body text-[10px] text-ink/50">
              © {currentYear} µLearn SBC Chapter. All rights reserved.
            </span>
            <span className="font-body text-[10px] text-ink/55 flex items-center md:justify-center gap-1.5">
              <Heart size={10} className="text-purple fill-purple shrink-0" />
              <span>Made by Tech Team - Mulearn SBC.</span>
            </span>
            <span className="font-mono text-[9px] font-semibold uppercase tracking-wider text-ink/45 md:pr-12">
              BUILT UNDER PRESSURE · SREE BUDDHA COLLEGE OF ENGINEERING
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
