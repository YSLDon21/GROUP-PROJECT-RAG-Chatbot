import BotAvatarIcon from './bot-avatar-icon';

const TypingIndicator = () => (
  <div className='flex items-start space-x-3 mb-4'>
    <div className='w-8 h-8 rounded-lg bg-gray-200 shrink-0 flex items-center justify-center'>
      <BotAvatarIcon />
    </div>
    <div className='bg-[#F3F4F6] text-[#231E4A] p-3 rounded-lg max-w-xs md:max-w-md chat-bubble-bot'>
      <div className='flex space-x-1'>
        <span
          className='w-2 h-2 bg-gray-400 rounded-full animate-pulse'
          style={{animationDelay: '0s'}}
        ></span>
        <span
          className='w-2 h-2 bg-gray-400 rounded-full animate-pulse'
          style={{animationDelay: '0.2s'}}
        ></span>
        <span
          className='w-2 h-2 bg-gray-400 rounded-full animate-pulse'
          style={{animationDelay: '0.4s'}}
        ></span>
      </div>
    </div>
  </div>
);

export default TypingIndicator;
