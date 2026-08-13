import React, { useState, useEffect } from 'react';
import { Component as LumaSpin } from './luma-spin';

export const Preloader = () => {
  const [show, setShow] = useState(true);
  const [slideUp, setSlideUp] = useState(false);

  useEffect(() => {
    // Prevent scrolling while preloader is active
    document.body.style.overflow = 'hidden';

    const startTime = Date.now();
    let slideTimer: NodeJS.Timeout;
    let removeTimer: NodeJS.Timeout;

    const handleLoad = () => {
      const elapsed = Date.now() - startTime;
      // Ensure the preloader displays for at least 6 seconds
      const remainingTime = Math.max(0, 6000 - elapsed);

      slideTimer = setTimeout(() => {
        setSlideUp(true);
        removeTimer = setTimeout(() => {
          setShow(false);
          document.body.style.overflow = '';
        }, 850); // Wait for the 800ms slide-up transition to finish
      }, remainingTime);
    };

    // Check if the page is already fully loaded
    if (document.readyState === 'complete') {
      handleLoad();
    } else {
      window.addEventListener('load', handleLoad);
      // Fallback timer (8 seconds max) to prevent layout blocking in case of resource loading issues
      const fallbackTimer = setTimeout(handleLoad, 8000);

      return () => {
        window.removeEventListener('load', handleLoad);
        clearTimeout(fallbackTimer);
        clearTimeout(slideTimer);
        clearTimeout(removeTimer);
        document.body.style.overflow = '';
      };
    }

    return () => {
      clearTimeout(slideTimer);
      clearTimeout(removeTimer);
      document.body.style.overflow = '';
    };
  }, []);

  if (!show) return null;

  return (
    <div
      id="site-preloader"
      className={`fixed inset-0 z-[9999] flex items-center justify-center bg-white transform transition-transform duration-[800ms] [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] ${
        slideUp ? '-translate-y-full' : 'translate-y-0'
      }`}
    >
      <div className="flex flex-col items-center gap-4">
        <LumaSpin />
      </div>
    </div>
  );
};
