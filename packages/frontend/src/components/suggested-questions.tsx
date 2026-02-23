import type {MessageSender} from '../types/message';

type SuggestedQuestionsProps = {
  showSuggestions: boolean;
  addMessage: (sender: MessageSender, text: string) => void;
  setUserInput: React.Dispatch<React.SetStateAction<string>>;
  setShowSuggestions: React.Dispatch<React.SetStateAction<boolean>>;
  getBotResponse: (userMessage: string) => Promise<void>;
};

export default function SuggestedQuestions({
  showSuggestions,
  addMessage,
  setUserInput,
  setShowSuggestions,
  getBotResponse,
}: SuggestedQuestionsProps) {
  const suggestedQuestions = [
    'How do I stop smoking?',
    'Tips for healthier eating',
    'How can I sleep better?',
  ];

  const handleSuggestionClick = (question: string) => {
    addMessage('user', question);
    setUserInput('');
    setShowSuggestions(false);
    getBotResponse(question);
  };

  if (showSuggestions) {
    return (
      <div className='p-3 border-t border-solid border-gray-200 bg-gray-50 transition-all duration-300 ease-in-out'>
        <p className='text-xs text-gray-500 mb-2 text-center'>Or try one of these:</p>
        <div className='flex flex-wrap gap-2 justify-center'>
          {suggestedQuestions.map((q) => (
            <button
              key={q}
              onClick={() => handleSuggestionClick(q)}
              className='bg-white text-gray-700 text-xs px-3 py-1 rounded-lg hover:bg-gray-100 border border-solid border-gray-300 transition-colors'
            >
              {q}
            </button>
          ))}
        </div>
      </div>
    );
  }
}
