'use client';
import React, {
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
  forwardRef
} from 'react';
import {
  motion,
  AnimatePresence,
} from 'framer-motion';
import { cn } from '@/lib/utils';
import { XIcon, Plus } from 'lucide-react';

interface DialogContextType {
  isOpen: boolean;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  uniqueId: string;
}

const DialogContext = React.createContext<DialogContextType | null>(null);

function useDialog() {
  const context = useContext(DialogContext);
  if (!context) {
    throw new Error('useDialog must be used within a DialogProvider');
  }
  return context;
}

type DialogProps = {
  children: React.ReactNode;
};

export function Dialog({ children }: DialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const uniqueId = useId();

  const contextValue = useMemo(
    () => ({ isOpen, setIsOpen, uniqueId }),
    [isOpen, uniqueId]
  );

  return (
    <DialogContext.Provider value={contextValue}>
      {children}
    </DialogContext.Provider>
  );
}

type DialogTriggerProps = {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
};

export function DialogTrigger({
  children,
  className,
  style,
}: DialogTriggerProps) {
  const { setIsOpen, isOpen } = useDialog();

  const handleClick = useCallback(() => {
    setIsOpen(!isOpen);
  }, [isOpen, setIsOpen]);

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        setIsOpen(!isOpen);
      }
    },
    [isOpen, setIsOpen]
  );

  return (
    <div
      className={cn('relative cursor-pointer select-none', className)}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      style={style}
      role='button'
      tabIndex={0}
      aria-haspopup='dialog'
      aria-expanded={isOpen}
    >
      {children}
    </div>
  );
}

type DialogContainerProps = {
  children: React.ReactNode;
  className?: string;
};

export function DialogContainer({ children, className }: DialogContainerProps) {
  const { isOpen, setIsOpen, uniqueId } = useDialog();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.body.style.overflow = 'hidden';
      document.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, setIsOpen]);

  if (!mounted) return null;

  return (
    <AnimatePresence mode="wait">
      {isOpen && (
        <div key={`modal-portal-${uniqueId}`} className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-hidden">
          {/* Backdrop */}
          <motion.div
            key={`backdrop-${uniqueId}`}
            className="fixed inset-0 bg-black/75 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            onClick={() => setIsOpen(false)}
          />

          {/* Dialog Content Wrapper */}
          <div className={cn('relative z-10 w-full max-w-[720px] mx-auto pointer-events-none flex justify-center', className)}>
            <div className="pointer-events-auto w-full">
              {children}
            </div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}

type DialogContentProps = {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
};

export function DialogContent({ children, className, style }: DialogContentProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94, y: 15 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.94, y: 15 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className={cn('overflow-y-auto no-scrollbar max-h-[85vh] relative', className)}
      style={style}
      role="dialog"
      aria-modal="true"
    >
      {children}
    </motion.div>
  );
}

type DialogTitleProps = {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
};

export function DialogTitle({ children, className, style }: DialogTitleProps) {
  return (
    <div className={className} style={style}>
      {children}
    </div>
  );
}

type DialogSubtitleProps = {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
};

export function DialogSubtitle({ children, className, style }: DialogSubtitleProps) {
  return (
    <div className={className} style={style}>
      {children}
    </div>
  );
}

type DialogDescriptionProps = {
  children: React.ReactNode;
  className?: string;
  disableLayoutAnimation?: boolean;
  variants?: any;
};

export function DialogDescription({
  children,
  className,
}: DialogDescriptionProps) {
  return (
    <div className={className}>
      {children}
    </div>
  );
}

type DialogImageProps = {
  src: string;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
};

export function DialogImage({ src, alt, className, style }: DialogImageProps) {
  return (
    <img
      src={src}
      alt={alt}
      className={cn(className)}
      style={style}
    />
  );
}

type DialogCloseProps = {
  children?: React.ReactNode;
  className?: string;
  variants?: any;
};

export function DialogClose({ children, className }: DialogCloseProps) {
  const { setIsOpen } = useDialog();

  const handleClose = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setIsOpen(false);
  }, [setIsOpen]);

  return (
    <button
      onClick={handleClose}
      type="button"
      aria-label="Close dialog"
      className={cn('absolute right-5 top-5 z-20 cursor-pointer', className)}
    >
      {children || <XIcon size={20} />}
    </button>
  );
}

interface ComponentItem {
  id: number | string;
  url: { src: string };
  title: string;
  description: string;
  tags?: string[];
}

interface ComponentProps {
  items: ComponentItem[];
}

const Component = forwardRef<HTMLDivElement, ComponentProps>(({ items }, ref) => {
  return (
    <div ref={ref} className='grid grid-cols-1 md:grid-cols-3 gap-6'>
      {items.map((item) => {
        return (
          <React.Fragment key={item.id}>
            <Dialog>
              <DialogTrigger
                style={{
                  borderRadius: '16px',
                }}
                className='flex w-full flex-col overflow-hidden border border-zinc-800/80 bg-zinc-950 hover:bg-zinc-900 transition-colors cursor-pointer group shadow-lg'
              >
                <DialogImage
                  src={item.url.src}
                  alt={item.title}
                  className='h-64 w-full object-cover brightness-[0.75] group-hover:brightness-90 transition-all duration-300'
                />
                <div className='flex flex-grow flex-row items-end justify-between p-4 relative'>
                  <div>
                    <DialogTitle className='text-white text-xl font-bold font-display'>
                      {item.title}
                    </DialogTitle>
                    <p className='text-zinc-400 text-xs font-body line-clamp-2 mt-1'>
                      {item.description}
                    </p>
                  </div>
                  <button className='p-2 bg-purple/20 text-purple border border-purple/40 hover:bg-purple/30 rounded-full transition-colors shrink-0 ml-2'>
                    <Plus className='w-5 h-5' />
                  </button>
                </div>
              </DialogTrigger>
              <DialogContainer>
                <DialogContent
                  style={{
                    borderRadius: '24px',
                  }}
                  className='relative flex max-h-[85vh] w-[90vw] max-w-[850px] mx-auto flex-col overflow-y-auto border border-zinc-800 bg-zinc-950 text-white shadow-2xl z-50'
                >
                  <DialogImage
                    src={item.url.src}
                    alt={item.title}
                    className='h-72 w-full object-cover rounded-t-[24px]'
                  />
                  <div className='p-6 sm:p-8'>
                    <DialogTitle className='text-3xl sm:text-4xl font-bold font-display text-white mb-3'>
                      {item.title}
                    </DialogTitle>

                    <DialogDescription>
                      <p className='text-zinc-300 text-sm sm:text-base leading-relaxed font-body'>
                        {item.description}
                      </p>
                      {item.tags && item.tags.length > 0 && (
                        <div className='flex flex-wrap gap-2 mt-6'>
                          {item.tags.map((tag, idx) => (
                            <span
                              key={idx}
                              className='px-3 py-1 bg-purple/15 text-purple border border-purple/30 rounded-full font-mono text-xs font-semibold'
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </DialogDescription>
                  </div>
                  <DialogClose className='text-white bg-zinc-900 border border-zinc-700 p-2.5 hover:bg-zinc-800 rounded-full transition-colors' />
                </DialogContent>
              </DialogContainer>
            </Dialog>
          </React.Fragment>
        );
      })}
    </div>
  );
});

Component.displayName = 'Component';

export default Component;
