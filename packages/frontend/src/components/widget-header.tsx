import {X} from 'lucide-react';

type WidgetHeaderProps = {
  handleToggle: () => void;
  clearChat: () => void;
  hasHistory: boolean;
};

export default function WidgetHeader({handleToggle, clearChat, hasHistory}: WidgetHeaderProps) {
  return (
    <div className='bg-[#DE2B37] text-white px-4 py-3 rounded-t-lg flex items-center justify-between shadow-lg shrink-0'>
      <div className='flex items-center'>
        <div className='relative w-10 h-10 mr-3'>
          <img
            className='w-10 h-10 rounded-lg border-2 border-white/50 object-cover'
            src='https://placehold.co/100x100/FFFFFF/DE2B37?text=AI'
            alt='AI Avatar'
          />
          <div className='absolute -bottom-1 -right-1 w-3 h-3 bg-green-400 rounded-full border-2 border-[#DE2B37]'></div>
        </div>
        <div>
          <h1 className='text-lg font-bold'>Your Health Assistant</h1>
          <p className='text-xs opacity-90'>Online</p>
        </div>
      </div>
      <div className='flex items-center gap-3'>
        {hasHistory && (
          <button
            onClick={clearChat}
            className='text-xs text-white/80 hover:text-white hover:underline transition-all cursor-pointer'
            title='Reset conversation'
          >
            Clear chat
          </button>
        )}
        <button
          onClick={handleToggle}
          className='text-white hover:bg-white/20 rounded-full p-1 focus:outline-none focus:ring-2 focus:ring-white transition-colors'
          title='Close Chat'
        >
          <X className='w-6 h-6' />
        </button>
      </div>
    </div>
  );
}
