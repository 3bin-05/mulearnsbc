import React from 'react';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion, Variants } from "framer-motion";
import {
  ArrowUpRight,
  ArrowLeft,
  Loader2,
} from "lucide-react";
import {
  FaGithub as Github,
  FaLinkedinIn as Linkedin,
  FaTwitter as Twitter,
  FaInstagram as Instagram,
  FaGlobe as Globe,
} from "react-icons/fa";
import { useExecom } from "@/hooks/useExecom";

// Helper to resolve route usernames from database names
const getUsernameFromName = (name: string) => {
  if (!name) return '';
  const n = name.toLowerCase().trim();
  if (n.startsWith('lekshmi')) return 'lekshmi';
  if (n.startsWith('karthik')) return 'karthik';
  if (n.includes('abin s george')) return 'abin-george';
  if (n.includes('abin philip anil')) return 'abin-anil';
  if (n.includes('arjun r kurup')) return 'arjun-kurup';
  if (n.includes('arjun santhosh nair')) return 'arjun-nair';
  if (n.includes('diya thresia')) return 'diya';
  if (n.includes('mohammed adhil')) return 'adhil';
  if (n.includes('s.p devanand') || n.includes('devanand')) return 'devanand';
  if (n.includes('john c deepak')) return 'john';
  if (n.includes('akshaj a')) return 'akshaj';
  return n.split(' ')[0].replace(/[^a-z0-9]/g, '');
};

type Highlight = {
  title: string;
  description: string;
};

type SocialLink = {
  label: string;
  handle: string;
  href: string;
  icon: React.ComponentType<any>;
};

const listVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      staggerChildren: 0.08,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.35,
    },
  },
};

interface GlassmorphismPortfolioBlockProps {
  username: string;
}

export function GlassmorphismPortfolioBlock({ username }: GlassmorphismPortfolioBlockProps) {
  const { members, loading } = useExecom();

  // Find member in DB
  const member = React.useMemo(() => {
    if (!members || members.length === 0) return null;
    return members.find(m => getUsernameFromName(m.name) === username);
  }, [members, username]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-purple/60">
        <Loader2 className="w-8 h-8 animate-spin" />
        <span className="mt-4 font-mono text-xs uppercase tracking-widest text-[#3d3929]/60">Loading Profile...</span>
      </div>
    );
  }

  if (!member) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-6">
        <h3 className="font-display font-semibold text-2xl text-[#1a1811] mb-2">Profile Not Found</h3>
        <p className="text-sm text-[#3d3929]/70 mb-6 max-w-sm">
          We couldn't find a leadership profile for the username "{username}".
        </p>
        <Button onClick={() => window.location.href = '/execom'} variant="outline" className="rounded-full">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Team
        </Button>
      </div>
    );
  }

  // Map Social links
  const socialLinks: SocialLink[] = [];
  if (member.socials?.linkedin) {
    socialLinks.push({
      label: "LinkedIn",
      handle: member.name,
      href: member.socials.linkedin,
      icon: Linkedin,
    });
  }
  if (member.socials?.github) {
    socialLinks.push({
      label: "GitHub",
      handle: member.socials.github.split('/').pop() || "GitHub Profile",
      href: member.socials.github,
      icon: Github,
    });
  }
  if (member.socials?.instagram) {
    socialLinks.push({
      label: "Instagram",
      handle: member.socials.instagram.split('/').pop() || "Instagram Profile",
      href: member.socials.instagram,
      icon: Instagram,
    });
  }
  if (member.socials?.twitter) {
    socialLinks.push({
      label: "Twitter",
      handle: member.socials.twitter.split('/').pop() || "Twitter Profile",
      href: member.socials.twitter,
      icon: Twitter,
    });
  }
  if (member.socials?.website) {
    socialLinks.push({
      label: "Website",
      handle: "Personal Portfolio",
      href: member.socials.website,
      icon: Globe,
    });
  }

  const highlights: Highlight[] = [
    {
      title: "Role Focus",
      description: member.roleTitle || member.position || "ExeCom Member",
    },
    {
      title: "About",
      description: member.bio || "Active enabler driving workshops, peer learning, and community engagement at Sree Buddha College of Engineering.",
    },
    {
      title: "Availability",
      description: "Open to collaborate on peer learning circles, hackathons, and technology enforcements.",
    },
  ];

  const profileImage = member.imageUrl || "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&h=400&q=80";

  return (
    <section className="relative min-h-[80vh] overflow-hidden px-6 py-12 lg:py-16">
      <div className="mx-auto max-w-6xl">
        {/* Back Link */}
        <div className="mb-8 text-left">
          <button
            onClick={() => window.location.href = '/execom'}
            className="inline-flex items-center gap-2 text-purple hover:text-purple-dark font-mono text-xs uppercase tracking-wider transition-colors active:scale-95 duration-200"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Team
          </button>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="relative overflow-hidden rounded-3xl border border-purple/20 bg-white/75 p-8 backdrop-blur-2xl md:p-12 shadow-[0_20px_50px_rgba(124,58,237,0.06),_0_2px_8px_rgba(124,58,237,0.02)]"
        >
          {/* Glass gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-purple/[0.03] via-transparent to-transparent pointer-events-none" />

          <div className="relative grid gap-12 lg:grid-cols-2">
            {/* Left column - Main content */}
            <div className="space-y-8 text-left">
              <Badge
                variant="outline"
                className="inline-flex items-center gap-2 rounded-full border-purple/20 bg-purple-tint px-4 py-1.5 text-xs uppercase tracking-[0.3em] text-purple backdrop-blur transition-colors"
              >
                ExeCom Member
              </Badge>

              <div className="space-y-4">
                <motion.h2
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  className="text-2xl sm:text-3xl font-display font-semibold tracking-tight text-[#1a1811]"
                >
                  {member.name}
                </motion.h2>
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  className="max-w-xl text-sm sm:text-base leading-relaxed text-[#2b281d] font-body"
                >
                  {member.roleTitle || member.position} contributing to the µLearn campus chapter at Sree Buddha College of Engineering.
                </motion.p>
              </div>

              {/* Highlights grid */}
              <div className="grid gap-4 sm:grid-cols-1">
                {highlights.map((item, index) => (
                  <motion.div
                    key={item.title}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: 0.1 * index }}
                    whileHover={{ y: -4, scale: 1.015 }}
                    className="group relative overflow-hidden rounded-2xl border border-purple/15 bg-white/90 p-5 backdrop-blur transition-all hover:border-purple/35 hover:shadow-[0_12px_28px_rgba(124,58,237,0.08)]"
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-purple/[0.02] via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 -z-10" />
                    <div className="relative space-y-2">
                      <p className="text-[10px] font-mono font-bold uppercase tracking-[0.25em] text-purple/60">
                        {item.title}
                      </p>
                      <p className="text-xs sm:text-sm leading-relaxed text-[#2b281d]">
                        {item.description}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* CTA Buttons */}
              {member.socials?.linkedin && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                  className="grid grid-cols-1 gap-4"
                >
                  <Button
                    size="lg"
                    onClick={() => window.open(member.socials.linkedin, "_blank")}
                    className="h-12 w-full gap-2 rounded-full px-8 text-xs font-mono uppercase tracking-[0.25em] transition-all hover:shadow-lg sm:w-auto"
                  >
                    Connect on LinkedIn
                    <ArrowUpRight className="h-4 w-4" />
                  </Button>
                </motion.div>
              )}
            </div>

            {/* Right column - Profile card */}
            <div className="relative">
              <div className="absolute inset-0 rounded-[32px] bg-gradient-to-b from-purple/10 via-transparent to-transparent blur-3xl" />
              <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-[28px] border border-purple/20 bg-white/90 p-8 backdrop-blur-xl shadow-[0_15px_35px_rgba(124,58,237,0.08)]">
                <div className="flex flex-col items-center text-center">
                  {/* Avatar with glow */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5 }}
                    className="relative mb-6"
                  >
                    <div className="absolute left-1/2 top-1/2 h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple/10 blur-2xl" />
                    <img
                      src={profileImage}
                      alt={member.name}
                      referrerPolicy="no-referrer"
                      className="relative h-32 w-32 rounded-full border border-purple/15 object-cover shadow-[0_20px_50px_rgba(124,58,237,0.12)]"
                    />
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className="space-y-1"
                  >
                    <h3 className="text-xl sm:text-2xl font-display font-semibold tracking-tight text-[#1a1811]">
                      {member.name}
                    </h3>
                    <p className="text-[10px] font-mono font-bold uppercase tracking-[0.35em] text-purple/70">
                      {member.roleTitle || member.position}
                    </p>
                  </motion.div>

                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                    className="mt-4 max-w-sm text-xs sm:text-sm leading-relaxed text-[#2b281d] font-body"
                  >
                    {member.bio || "Enabling peer learning and student developer activities across the campus."}
                  </motion.p>
                </div>

                {/* Social links */}
                {socialLinks.length > 0 && (
                  <motion.div
                    variants={listVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-80px" }}
                    className="mt-8 flex flex-col gap-3"
                  >
                    {socialLinks.map((social) => {
                      const Icon = social.icon;
                      return (
                        <motion.a
                          key={social.label}
                          variants={itemVariants}
                          href={social.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group flex items-center justify-between rounded-2xl border border-purple/15 bg-white/95 px-4 py-3 text-left transition-all hover:-translate-y-1 hover:border-purple/35 hover:bg-white hover:shadow-[0_10px_25px_rgba(124,58,237,0.08)]"
                          whileHover={{ scale: 1.01 }}
                          whileTap={{ scale: 0.985 }}
                        >
                          <div className="flex items-center gap-3">
                            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-purple/5 bg-[#FAF9FF] text-purple shadow-sm transition-all group-hover:shadow-md">
                              <Icon className="h-4 w-4" />
                            </span>
                            <div>
                              <p className="text-xs sm:text-sm font-semibold text-[#1a1811]">
                                {social.label}
                              </p>
                              <p className="text-[10px] sm:text-xs text-[#3d3929]/50 truncate max-w-[160px] sm:max-w-[220px]">
                                {social.handle}
                              </p>
                            </div>
                          </div>
                          <ArrowUpRight className="h-4 w-4 text-purple/40 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-purple" />
                        </motion.a>
                      );
                    })}
                  </motion.div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
