import ReactMarkdown from 'react-markdown';
import BotAvatarIcon from './bot-avatar-icon';
import type {Message} from '../types/message';

type ChatMessageProps = {
  message: Message;
};

export default function ChatMessage({message}: ChatMessageProps) {
  if (message.sender === 'user') {
    return (
      <div className='flex justify-end mb-4'>
        <div className='bg-[#DE2B37] text-white p-3 rounded-lg max-w-xs md:max-w-md chat-bubble-user'>
          <p className='text-sm whitespace-pre-wrap'>{message.text}</p>
        </div>
      </div>
    );
  }

  return (
    <div className='flex items-start space-x-3 mb-4'>
      <div className='w-8 h-8 rounded-lg bg-gray-200 shrink-0 flex items-center justify-center'>
        <BotAvatarIcon />
      </div>
      <div className='bg-[#F3F4F6] text-[#231E4A] p-3 rounded-lg max-w-xs md:max-w-md chat-bubble-bot text-sm overflow-hidden'>
        <ReactMarkdown
          components={{
            // list styles
            ul: ({node: _, ...props}) => <ul className='list-disc pl-4 mb-2' {...props} />,
            ol: ({node: _, ...props}) => <ol className='list-decimal pl-4 mb-2' {...props} />,
            li: ({node: _, ...props}) => <li className='mb-1' {...props} />,
            // spacing between paragraphs
            p: ({node: _, ...props}) => <p className='mb-2 last:mb-0' {...props} />,
            // links style
            a: ({node: _, ...props}) => (
              <a
                className='text-blue-600 underline hover:text-blue-800'
                target='_blank'
                rel='noopener noreferrer'
                {...props}
              />
            ),
            // bold text
            strong: ({node: _, ...props}) => <strong className='font-bold' {...props} />,
          }}
        >
          {message.text}
        </ReactMarkdown>
      </div>
    </div>
  );
}
