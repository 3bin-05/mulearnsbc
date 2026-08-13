import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { 
  GraduationCap, 
  Users, 
  Upload, 
  Star, 
  RefreshCw, 
  Heart, 
  ShieldCheck, 
  ArrowRight
} from 'lucide-react';
import { FaDiscord, FaInstagram, FaLinkedinIn, FaWhatsapp } from 'react-icons/fa6';

// Import footer assets
import footerMuSketch from '../../assets/footer_mu_sketch.png';
import footerWordmarkSketch from '../../assets/footer_wordmark_sketch.png';
import sbceLogo from '../../assets/sbcelogo.jpg';
import footerNoteCard from '../../assets/footer_note_card.png';
import sbcLogo from '../../assets/sbc.png';

const valueBadges = [
  { icon: GraduationCap, label: 'LEARN BY DOING' },
  { icon: Users, label: 'MENTOR BY SHARING' },
  { icon: Upload, label: 'SHIP IN PUBLIC' },
  { icon: Star, label: 'EARN KARMA POINTS' },
  { icon: RefreshCw, label: 'AUTONOMOUS CIRCLES' },
  { icon: Heart, label: 'PEER LEARNING' },
  { icon: ShieldCheck, label: 'PROOF OF WORK' }
];

const resourcesLinks = [
  { name: 'µLearn Global', url: 'https://mulearn.org' },
  { name: 'Documentation', url: 'https://docs.mulearn.org' },
  { name: 'Discord Server', url: 'https://discord.gg/mTuerRmEAr' },
  { name: 'Brand Assets', url: 'https://mulearn.org/brand-assets' }
];

const contactLinks = [
  { name: 'SBCE Site', url: 'https://sbce.ac.in' },
  { name: 'mulearnsbc@gmail.com', url: 'https://mail.google.com/mail/?view=cm&fs=1&to=mulearnsbc@gmail.com' },
  { name: 'About Chapter', url: '#about' },
  { name: 'Join µLearn', url: '#circles' }
];

/**
 * Footer Layout Component (Phase 9).
 * Tone: Light (bg-white text-ink).
 * Redesigned to feature hand-drawn branding sketches, values badge horizontal ticker, link columns, and paperclip index card.
 */
export default function Footer() {
  const shouldReduceMotion = useReducedMotion();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative bg-white text-ink border-t border-hairline pt-12 pb-3 select-none font-body">
      
      {/* 1. Large Branding Sketch Header (Light Background) */}
      <div className="max-w-[1180px] mx-auto px-6 mb-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left: µ Greek sketch */}
          <div className="lg:col-span-3 flex justify-center lg:justify-start">
            <img 
              src={footerMuSketch} 
              alt="mu sketch" 
              className="h-28 object-contain select-none pointer-events-none" 
            />
          </div>

          {/* Center: MULEARN SBC wordmark sketch */}
          <div className="lg:col-span-6 flex flex-col items-center text-center">
            <img 
              src={footerWordmarkSketch} 
              alt="MULEARN SBC" 
              className="h-16 object-contain select-none pointer-events-none mb-3" 
            />
            <p className="text-[13px] sm:text-[14px] text-ink/65 tracking-tight font-body">
              Students learning together. Building together. Shipping together.
            </p>
          </div>

          {/* Right: SBCE Logo */}
          <div className="lg:col-span-3 flex justify-center lg:justify-end">
            <img 
              src={sbceLogo} 
              alt="SBCE Logo" 
              className="h-20 object-contain select-none rounded-lg shadow-sm" 
            />
          </div>
        </div>
      </div>

      {/* 2. Core Values Horizontal Banner (Infinite Loop Marquee) */}
      <div className="border-t border-b border-hairline/60 py-2.5 bg-white overflow-hidden select-none w-full relative">
        <div className="flex items-center gap-8 animate-marquee whitespace-nowrap">
          {[...valueBadges, ...valueBadges].map((badge, idx) => {
            const Icon = badge.icon;
            return (
              <React.Fragment key={idx}>
                <div className="flex items-center gap-3 shrink-0">
                  <Icon size={15} className="text-purple shrink-0" />
                  <span className="font-handwritten text-[13px] sm:text-[14.5px] font-bold tracking-wider text-ink uppercase">
                    {badge.label}
                  </span>
                </div>
                <div className="h-4 w-[1.5px] bg-hairline/60 shrink-0" />
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* 3. Detailed Footer Columns */}
      <div className="max-w-[1180px] mx-auto px-6 pt-6 pb-0 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          
          {/* Column 1: Chapter Logo & Info */}
          <div className="col-span-12 md:col-span-4">
            <div className="flex items-center gap-3 mb-5 select-none">
              <img 
                src={sbcLogo} 
                alt="µlearn" 
                className="h-6 sm:h-7 object-contain pointer-events-none" 
              />
              <div className="flex flex-col border-l border-hairline pl-3">
                <span className="font-display font-bold text-sm tracking-tight text-ink">SBC</span>
                <span className="font-mono text-[9px] font-bold tracking-widest text-purple">CAMPUS CHAPTER</span>
              </div>
            </div>
            
            <p className="text-xs text-ink/65 leading-relaxed font-body mb-6 max-w-[34ch]">
              Sree Buddha College of Engineering's official chapter of µLearn Foundation. Promoting decentralized peer-to-peer technical learning, side projects, and public proof-of-work.
            </p>

            {/* Social circle buttons */}
            <div className="flex items-center gap-3">
              {/* Discord */}
              <a 
                href="https://discord.gg/mTuerRmEAr" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="w-8 h-8 rounded-full border border-hairline flex items-center justify-center text-ink/75 hover:bg-[#F3EEFF] hover:text-purple hover:border-purple/30 transition-all duration-300 bg-white shadow-sm"
                aria-label="Discord"
              >
                <FaDiscord className="w-4 h-4" />
              </a>
              {/* Instagram */}
              <a 
                href="https://www.instagram.com/mulearn.sbc" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="w-8 h-8 rounded-full border border-hairline flex items-center justify-center text-ink/75 hover:bg-[#F3EEFF] hover:text-purple hover:border-purple/30 transition-all duration-300 bg-white shadow-sm"
                aria-label="Instagram"
              >
                <FaInstagram className="w-4 h-4" />
              </a>
              {/* LinkedIn */}
              <a 
                href="https://www.linkedin.com/company/mulearnsbc" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="w-8 h-8 rounded-full border border-hairline flex items-center justify-center text-ink/75 hover:bg-[#F3EEFF] hover:text-purple hover:border-purple/30 transition-all duration-300 bg-white shadow-sm"
                aria-label="LinkedIn"
              >
                <FaLinkedinIn className="w-4 h-4" />
              </a>
              {/* WhatsApp */}
              <a 
                href="https://whatsapp.com/channel/0029VbBv02ECsU9LjmgbJh0Q" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="w-8 h-8 rounded-full border border-hairline flex items-center justify-center text-ink/75 hover:bg-[#F3EEFF] hover:text-purple hover:border-purple/30 transition-all duration-300 bg-white shadow-sm"
                aria-label="WhatsApp"
              >
                <FaWhatsapp className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Column 2: Resources Links */}
          <div className="col-span-6 md:col-span-2 md:col-start-6">
            <h4 className="font-mono text-[9px] font-bold uppercase tracking-widest text-ink/40 mb-5">
              RESOURCES
            </h4>
            <ul className="space-y-2">
              {resourcesLinks.map((link, idx) => (
                <li key={idx}>
                  <a 
                    href={link.url} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="group flex items-center justify-between text-xs text-ink/65 hover:text-purple transition-all duration-200 py-1 border-b border-dashed border-hairline/20"
                  >
                    <span>{link.name}</span>
                    <ArrowRight size={10} className="text-ink/40 group-hover:text-purple group-hover:translate-x-0.5 transition-all duration-200" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Contact links */}
          <div className="col-span-6 md:col-span-2">
            <h4 className="font-mono text-[9px] font-bold uppercase tracking-widest text-ink/40 mb-5">
              CONTACT SBC
            </h4>
            <ul className="space-y-2">
              {contactLinks.map((link, idx) => (
                <li key={idx}>
                  <a 
                    href={link.url} 
                    {...(link.url.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className="group flex items-center justify-between text-xs text-ink/65 hover:text-purple transition-all duration-200 py-1 border-b border-dashed border-hairline/20"
                  >
                    <span>{link.name}</span>
                    <ArrowRight size={10} className="text-ink/40 group-hover:text-purple group-hover:translate-x-0.5 transition-all duration-200" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Paperclip card */}
          <div className="col-span-12 md:col-span-3 flex justify-center md:justify-end">
            <motion.div
              whileHover={{ rotate: 3, scale: 1.05, y: -4 }}
              transition={{ type: "spring", stiffness: 300, damping: 15 }}
              className="w-[220px] sm:w-[240px] select-none cursor-default"
            >
              <img 
                src={footerNoteCard} 
                alt="quote card" 
                className="w-full h-auto object-contain pointer-events-none" 
              />
            </motion.div>
          </div>

        </div>

        {/* 4. Bottom copyright and credits */}
        <div className="border-t border-hairline pt-4 mt-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <span className="font-body text-[10px] text-ink/40">
            © {currentYear} µLearn SBC Chapter. All rights reserved.
          </span>
          <span className="font-body text-[10px] text-ink/50 flex items-center justify-center gap-1.5">
            <Heart size={10} className="text-purple fill-purple shrink-0 animate-pulse" />
            <span>Made by Tech Team - Mulearn SBC.</span>
          </span>
          <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-ink/40">
            BUILT UNDER PRESSURE · SREE BUDDHA COLLEGE OF ENGINEERING
          </span>
        </div>
      </div>
    </footer>
  );
}
