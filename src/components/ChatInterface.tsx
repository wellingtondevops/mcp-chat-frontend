'use client';

import React, { useState, FormEvent, useEffect, useRef, KeyboardEvent } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface Message {
  id: number;
  sender: 'user' | 'gemini' | 'loading';
  text: string;
}

export default function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const CHAT_SERVER_URL = 'http://localhost:3010/chat'; 

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  const adjustTextareaHeight = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  };

  useEffect(() => {
    adjustTextareaHeight();
  }, [input]);


  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (input.trim() === '' || isLoading) return;

    const userMessage: Message = { id: Date.now(), sender: 'user', text: input };
    setMessages((prevMessages) => [...prevMessages, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch(CHAT_SERVER_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query: userMessage.text }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Erro desconhecido' }));
        throw new Error(`Erro HTTP! status: ${response.status}. Detalhes: ${JSON.stringify(errorData)}`);
      }

      const data = await response.json();
      const geminiResponseText = data.response || 'Não foi possível obter uma resposta do Gemini.';
      const geminiMessage: Message = { id: Date.now() + 1, sender: 'gemini', text: geminiResponseText };
      setMessages((prevMessages) => [...prevMessages, geminiMessage]);

    } catch (error) {
      console.error('Erro ao enviar mensagem para o servidor:', error);
      const errorMessage: Message = { 
        id: Date.now() + 1, 
        sender: 'gemini', 
        text: `Desculpe, houve um erro ao processar sua solicitação: ${(error as Error).message}` 
      };
      setMessages((prevMessages) => [...prevMessages, errorMessage]);
    } finally {
      setIsLoading(false);
      textareaRef.current?.focus();
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as unknown as FormEvent);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#282a36] text-[#f8f8f2]">
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] md:max-w-[70%] p-3 rounded-xl shadow-md break-words text-sm ${
                message.sender === 'user'
                  ? 'bg-[#bd93f9] text-[#f8f8f2] self-end'
                  : 'bg-[#44475a] text-[#f8f8f2] self-start'
              }`}
            >
              {message.sender === 'gemini' ? (
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.text}</ReactMarkdown>
              ) : (
                message.text
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="max-w-[80%] md:max-w-[70%] p-3 rounded-xl shadow-md bg-[#44475a] text-[#f8f8f2] flex items-end">
              <span>Sexta-Feira digitando</span>
              <span className="typing-dots ml-1">
                <span className="dot dot-1">.</span>
                <span className="dot dot-2">.</span>
                <span className="dot dot-3">.</span>
              </span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <form onSubmit={handleSubmit} className="flex-none p-4 bg-[#282a36] border-t border-[#44475a] relative">
        {/* max-w-lg para o container do input */}
        <div className="relative flex w-full max-w-lg mx-auto rounded-xl shadow-lg border border-[#44475a] bg-[#44475a] min-h-[56px] items-end">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Digite sua mensagem..."
            rows={1}
            className="flex-1 resize-none bg-transparent text-[#f8f8f2] rounded-xl pl-4 pr-12 py-3 focus:outline-none placeholder-[#6272a4] scrollbar-hide text-base"
            disabled={isLoading}
            style={{ maxHeight: '150px' }}
          />
          <button
            type="submit"
            className="absolute right-3 bottom-3 bg-[#bd93f9] text-white p-2 rounded-lg hover:bg-[#ff79c6] focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
            disabled={isLoading || input.trim() === ''}
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
              <path d="M3.105 2.289a.75.75 0 00-1.026.215L.305 6.423A2.5 2.5 0 00.305 9.77v3.633a.75.75 0 001.026.215l1.774-3.666a.75.75 0 011.05-.147l5.378 5.378a.75.75 0 001.06 0l5.378-5.378a.75.75 0 011.05.147l1.774 3.666a.75.75 0 001.026-.215l-1.774-3.666a.75.75 0 01-.147-1.05L16.2 5.513a.75.75 0 00-1.06 0l-5.378 5.378a.75.75 0 01-1.06 0L3.105 2.289z" />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
}