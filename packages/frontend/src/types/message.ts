export type MessageSender = 'user' | 'bot';

export type Message = {
  sender: MessageSender;
  text: string;
};
