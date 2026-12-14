import {LayoutGrid, MessageCircle} from 'lucide-react';
import {type FC, useCallback} from 'react';

import MagneticButton from '../../motion/MagneticButton';

const HeroCTA: FC = () => {
  const openChat = useCallback((): void => {
    globalThis.dispatchEvent(new CustomEvent('chat:open'));
  }, []);

  return (
    <div className="mt-8 flex flex-wrap items-center justify-center gap-2 sm:gap-4">
      <MagneticButton
        className="h-12 rounded-xl has-[>svg]:px-3 sm:h-14 sm:text-base sm:has-[>svg]:px-6 bg-primary text-white hover:bg-primary/90 shadow-[0_8px_24px_-12px_rgba(79,70,229,0.6)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        href="#projects"
        size="lg"
        variant="default">
        <LayoutGrid aria-hidden className="size-4 sm:size-5" /> See my work
      </MagneticButton>
      <MagneticButton
        ariaLabel="Contact me — open chat"
        className="h-12 rounded-xl has-[>svg]:px-3 sm:h-14 sm:text-base sm:has-[>svg]:px-6 bg-white text-neutral-900 hover:bg-white/90 shadow-[0_8px_24px_-12px_rgba(0,0,0,0.25)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 cursor-pointer"
        onClick={openChat}
        size="lg"
        variant="secondary">
        <MessageCircle aria-hidden className="size-4 sm:size-5" /> Contact me
      </MagneticButton>
    </div>
  );
};

HeroCTA.displayName = 'HeroCTA';

export default HeroCTA;
