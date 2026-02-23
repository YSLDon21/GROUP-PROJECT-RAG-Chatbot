import {Send, Square} from 'lucide-react';

type InputFormProps = {
  handleSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  userInput: string;
  setUserInput: (value: string) => void;
  isLoading: boolean;
  stopGeneration: () => void;
};

export default function InputForm({
  handleSubmit,
  userInput,
  setUserInput,
  isLoading,
  stopGeneration,
}: InputFormProps) {
  const handleButtonClick = (e: React.MouseEvent) => {
    if (isLoading) {
      e.preventDefault();
      stopGeneration();
    }
  };

  return (
    <div className='p-4 border-t border-gray-100 bg-white rounded-b-lg shrink-0'>
      <form onSubmit={handleSubmit} className='relative flex items-center'>
        <input
          type='text'
          value={userInput}
          onChange={(e) => setUserInput(e.target.value)}
          placeholder={isLoading ? 'AI is thinking...' : 'Type a message...'}
          className='w-full pl-4 pr-12 py-3 bg-gray-50 border border-gray-200 text-gray-900 text-sm placeholder-gray-500 rounded-full focus:outline-none focus:ring-2 focus:ring-[#DE2B37]/20 focus:bg-white focus:border-[#DE2B37]/50 transition-all duration-200'
        />
        <button
          type={isLoading ? 'button' : 'submit'}
          onClick={handleButtonClick}
          className={`
            absolute right-2 top-0 bottom-0 my-auto
            h-8 w-8 rounded-full text-white shadow-sm transition-all duration-200
            flex items-center justify-center
            ${
              userInput.trim() === '' && !isLoading
                ? 'bg-gray-300 cursor-not-allowed'
                : 'bg-[#DE2B37] hover:bg-[#c42530] hover:shadow-md transform hover:scale-105 active:scale-95'
            }
          `}
          disabled={userInput.trim() === '' && !isLoading}
        >
          {isLoading ? (
            <Square className='w-3.5 h-3.5 fill-current' />
          ) : (
            <Send className='w-4 h-4 ml-0.5' />
          )}
        </button>
      </form>
    </div>
  );
}
