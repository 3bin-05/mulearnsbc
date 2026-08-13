import React, { useState, useEffect, useRef } from 'react';
import { X, User, Sparkles, ArrowRight, Lock, MessageSquare } from 'lucide-react';

export const WelcomeTray = () => {
  const [name, setName] = useState<string>('');
  const [inputName, setInputName] = useState<string>('');
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [hasNotification, setHasNotification] = useState<boolean>(true);
  const [greeting, setGreeting] = useState<string>('');
  const inputRef = useRef<HTMLInputElement>(null);

  // Load name and calculate greeting on mount
  useEffect(() => {
    const savedName = localStorage.getItem('mulearn_user_name');
    if (savedName) {
      setName(savedName);
      setHasNotification(false);
    }

    // Dynamic greeting calculation
    const getGreeting = () => {
      const hour = new Date().getHours();
      if (hour >= 5 && hour < 12) return 'Good morning';
      if (hour >= 12 && hour < 17) return 'Good afternoon';
      return 'Good evening';
    };
    setGreeting(getGreeting());

    // Auto-open tray logic for premium experience
    let openTimer: NodeJS.Timeout;
    let closeTimer: NodeJS.Timeout;

    if (!savedName) {
      // If name is not set, open the tray once the preloader has fully exited (~2850ms)
      openTimer = setTimeout(() => {
        setIsOpen(true);
      }, 3000);
    } else {
      // If name is set, show a friendly welcome back toast/card for 5 seconds, then auto-minimize
      openTimer = setTimeout(() => {
        setIsOpen(true);
        closeTimer = setTimeout(() => {
          setIsOpen(false);
        }, 5000);
      }, 3000);
    }

    return () => {
      clearTimeout(openTimer);
      clearTimeout(closeTimer);
    };
  }, []);

  // Handle Let's Chat submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = inputName.trim();
    if (trimmedName) {
      localStorage.setItem('mulearn_user_name', trimmedName);
      setName(trimmedName);
      setHasNotification(false);
    }
  };

  // Toggle open/close state manually
  const toggleTray = () => {
    setIsOpen(!isOpen);
    if (hasNotification) {
      setHasNotification(false);
    }
  };

  // Reset name (for testing/clearing storage)
  const handleReset = () => {
    localStorage.removeItem('mulearn_user_name');
    setName('');
    setInputName('');
    setHasNotification(true);
  };

  return (
    <div className="fixed bottom-6 right-6 z-[9998] font-sans selection:bg-purple selection:text-white">
      {/* Floating Card */}
      <div
        className={`absolute bottom-20 right-0 w-[310px] bg-white/70 backdrop-blur-md rounded-3xl p-5 border border-hairline transition-all duration-500 origin-bottom-right ${
          isOpen
            ? 'opacity-100 scale-100 translate-y-0'
            : 'opacity-0 scale-75 translate-y-10 pointer-events-none'
        } shadow-[0_8px_30px_rgba(124,58,237,0.15)]`}
      >
        {/* Close Button */}
        <button
          onClick={() => setIsOpen(false)}
          className="absolute top-4 right-4 p-1 rounded-full text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 transition-all cursor-pointer"
          aria-label="Close panel"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Content Container */}
        <div className="flex flex-col gap-4">
          {/* Header */}
          <div className="pr-6">
            <h3 className="text-lg font-bold text-ink leading-tight">
              {!name ? 'Hey there! 👋' : `${greeting}, ${name}! 👋`}
            </h3>
            <p className="text-xs text-zinc-500 mt-1.5 whitespace-pre-line leading-relaxed">
              {!name
                ? 'Welcome to MuLearn SBC!\nBefore we start, may I know your name?'
                : "Welcome to MuLearn SBC! We're thrilled to have you explore our community today."}
            </p>
          </div>

          {!name ? (
            /* Name input form */
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-semibold text-purple-dark flex items-center gap-1 px-0.5">
                  <User className="w-3.5 h-3.5" />
                  Your Name
                </label>
                <div className="relative">
                  <input
                    ref={inputRef}
                    type="text"
                    required
                    value={inputName}
                    onChange={(e) => setInputName(e.target.value)}
                    placeholder="Type your name..."
                    className="w-full bg-[#FDFDFF] border border-zinc-200 focus:border-purple/70 focus:ring-4 focus:ring-purple/10 outline-none rounded-xl py-2.5 pl-3.5 pr-9 text-xs text-ink placeholder:text-zinc-400 transition-all"
                  />
                  <Sparkles className="w-3.5 h-3.5 text-purple/40 absolute right-3.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-purple hover:bg-[#6D28D9] active:scale-[0.98] text-white font-semibold py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer text-xs"
              >
                <span>Continue</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          ) : (
            /* Logged in state showing dynamic information */
            <div className="flex flex-col gap-3">
              <div className="bg-purple-tint rounded-2xl p-3.5 border border-purple/10">
                <p className="text-[10px] text-purple font-medium uppercase tracking-wider">Personalized Portal Active</p>
                <p className="text-xs text-purple-dark font-medium mt-1">
                  You are exploring as <span className="font-bold underline">{name}</span>.
                </p>
              </div>
              <button
                onClick={handleReset}
                className="text-[10px] text-zinc-400 hover:text-purple transition-all text-left self-start cursor-pointer hover:underline"
              >
                Change name or reset configuration
              </button>
            </div>
          )}

          {/* Footer note */}
          <div className="flex items-center gap-1.5 border-t border-hairline pt-3 text-[10px] text-zinc-400">
            <Lock className="w-3.5 h-3.5 text-zinc-400/80 flex-shrink-0" />
            <span>Your name will only be used to personalize your experience.</span>
          </div>
        </div>

        {/* Card speech bubble tail */}
        <div className="absolute -bottom-2 right-5 w-4 h-4 bg-white rotate-45 border-r border-b border-hairline"></div>
      </div>

      {/* Floating Toggle Button */}
      <button
        onClick={toggleTray}
        className="w-14 h-14 rounded-full bg-purple hover:bg-purple-dark text-white flex items-center justify-center shadow-lg shadow-purple/30 hover:scale-105 active:scale-95 transition-all relative cursor-pointer"
        aria-label="Toggle greeting tray"
      >
        <MessageSquare className="w-6 h-6" />

        {/* Notification badge */}
        {hasNotification && (
          <span className="absolute top-0 right-0 w-3.5 h-3.5 bg-red-500 rounded-full border-2 border-white animate-pulse" />
        )}
      </button>
    </div>
  );
};
