import {useState, useRef, useEffect} from 'react';
import type {MessageSender, Message} from '../types/message';

const API_ENDPOINT = 'http://127.0.0.1:5001/api/chat';

type UseBotMutationProps = {
  addMessage: (sender: MessageSender, text: string) => void;
  updateLastMessage: (text: string) => void;
};

export const useBotMutation = ({addMessage, updateLastMessage}: UseBotMutationProps) => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isThinking, setIsThinking] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const stopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsLoading(false);
    setIsThinking(false);
  };

  const sendMessage = async (userMessage: string, history: Message[]): Promise<void> => {
    // abort any previous running request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsLoading(true);
    setIsThinking(true);
    setError(null);

    try {
      const response = await fetch(API_ENDPOINT, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          message: userMessage,
          history: history,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      if (!response.body) {
        throw new Error('Response body is null');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulatedResponse = '';
      let isFirstChunk = true;

      while (true) {
        const {done, value} = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, {stream: true});
        accumulatedResponse += chunk;

        if (isFirstChunk) {
          addMessage('bot', accumulatedResponse);
          setIsThinking(false);
          isFirstChunk = false;
        } else {
          updateLastMessage(accumulatedResponse);
        }
      }
    } catch (error) {
      if ((error as Error)?.name === 'AbortError') {
        console.log('Fetch aborted');
        return;
      }

      console.error('Failed to fetch bot response:', error);
      setError('Cannot reach the AI server.');
      setIsLoading(false);
      setIsThinking(false);
    } finally {
      if (abortControllerRef.current === controller) {
        setIsLoading(false);
        setIsThinking(false);
        abortControllerRef.current = null;
      }
    }
  };

  return {isLoading, isThinking, error, sendMessage, stopGeneration};
};
