import {useState, useEffect, useRef} from 'react';
import TypingIndicator from './components/typing-indicator';
import type {MessageSender, Message} from './types/message';
import SuggestedQuestions from './components/suggested-questions';
import ChatMessage from './components/chat-message';
import WidgetHeader from './components/widget-header';
import FloatingBubbleButton from './components/floating-bubble-button';
import ErrorMessage from './components/error-message';
import InputForm from './components/input-form';
import {useBotMutation} from './hooks/use-bot-mutation';
import usePersistentState from './hooks/use-persistent-state';

const initialMessage: Message = {
  sender: 'bot',
  text: 'Hi! I am your personal AI assistant. Click a suggestion or ask me a question!',
};
const CHAT_STORAGE_KEY = 'chat_history';

export default function App() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = usePersistentState<Message[]>(CHAT_STORAGE_KEY, [initialMessage]);
  const [userInput, setUserInput] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(true);

  const scrollViewportRef = useRef<HTMLDivElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const handleToggle = () => {
    setIsOpen(!isOpen);
  };

  const addMessage = (sender: MessageSender, text: string): void => {
    setMessages((prev) => [...prev, {sender, text}]);
  };

  const updateLastMessage = (text: string): void => {
    setMessages((prev) => {
      const newMessages = [...prev];
      if (newMessages.length > 0) {
        const lastMsg = newMessages[newMessages.length - 1];
        if (lastMsg.sender === 'bot') {
          newMessages[newMessages.length - 1] = {...lastMsg, text};
        }
      }
      return newMessages;
    });
  };

  const clearChat = () => {
    setMessages([initialMessage]);
    setShowSuggestions(true);
  };

  const {isLoading, isThinking, error, sendMessage, stopGeneration} = useBotMutation({
    addMessage,
    updateLastMessage,
  });

  useEffect(() => {
    const scrollContainer = scrollViewportRef.current;
    if (!scrollContainer) return;

    const isUserMessage = messages[messages.length - 1]?.sender === 'user';
    const {scrollTop, scrollHeight, clientHeight} = scrollContainer;
    const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
    const isNearBottom = distanceFromBottom < 150;

    if (isUserMessage || isNearBottom) {
      chatEndRef.current?.scrollIntoView({behavior: 'smooth'});
    }
  }, [messages, isLoading]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const messageText = userInput.trim();
    if (messageText === '') return;

    addMessage('user', messageText);
    setUserInput('');
    setShowSuggestions(false);

    sendMessage(messageText, messages);
  };

  return (
    <div className='grid items-end justify-items-end bottom-4 right-4'>
      <div
        className={`
                col-start-1 row-start-1
                w-[min(400px,80vw)] h-[min(550px,80vh)] bg-white rounded-lg shadow-2xl
                border border-solid border-gray-200
                flex flex-col transition-all duration-300 ease-in-out
                ${isOpen ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 translate-y-10 pointer-events-none'}
            `}
      >
        <WidgetHeader
          handleToggle={handleToggle}
          clearChat={clearChat}
          hasHistory={messages.length > 1}
        />
        <div ref={scrollViewportRef} className='flex-1 p-4 overflow-y-auto bg-gray-50'>
          {messages.map((msg, index) => (
            <ChatMessage key={index} message={msg} />
          ))}
          {isThinking && <TypingIndicator />}
          {error && <ErrorMessage error={error} />}
          <div ref={chatEndRef} />
        </div>
        <SuggestedQuestions
          showSuggestions={showSuggestions}
          addMessage={addMessage}
          setUserInput={setUserInput}
          setShowSuggestions={setShowSuggestions}
          getBotResponse={(text) => sendMessage(text, messages)}
        />
        <InputForm
          handleSubmit={handleSubmit}
          userInput={userInput}
          setUserInput={setUserInput}
          isLoading={isLoading}
          stopGeneration={stopGeneration}
        />
      </div>
      <div className='col-start-1 row-start-1'>
        <FloatingBubbleButton handleToggle={handleToggle} isOpen={isOpen} />
      </div>
    </div>
  );
}
