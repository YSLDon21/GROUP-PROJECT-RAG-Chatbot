import {MessageSquare} from 'lucide-react';

type FloatingBubbleButtonProps = {
  handleToggle: () => void;
  isOpen: boolean;
};

export default function FloatingBubbleButton({handleToggle, isOpen}: FloatingBubbleButtonProps) {
  return (
    <button
      onClick={handleToggle}
      className={`
                    bg-[#DE2B37] text-white rounded-full w-16 h-16 flex items-center justify-center
                    shadow-xl hover:bg-[#c52530] focus:outline-none focus:ring-2 focus:ring-[#DE2B37]
                    focus:ring-offset-2 transition-all duration-300 ease-in-out transform hover:scale-110
                    ${isOpen ? 'opacity-0 scale-95 pointer-events-none' : 'opacity-100 scale-100'}
                `}
    >
      <MessageSquare className='w-8 h-8' />
    </button>
  );
}
