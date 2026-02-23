type ErrorMessageProps = {
  error: string;
};

export default function ErrorMessage({error}: ErrorMessageProps) {
  return (
    <div
      className='bg-[#FFF1F0] border-l-4 border-[#DE2B37] text-[#DE2B37] p-3 rounded-r-lg'
      role='alert'
    >
      <p className='font-bold text-sm'>Error</p>
      <p className='text-xs'>{error}</p>
    </div>
  );
}
