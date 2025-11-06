'use client';

import { useState } from 'react';
import ChatInterface from '../components/ChatInterface';

export default function Home() {
  return (
    // Ajusta o padding geral da página (p-4) para dar mais "ar" nas bordas
    <main className="flex min-h-screen w-screen flex-col items-center justify-center bg-[#282a36] text-[#f8f8f2] p-4">
      {/* Container que envolve o título e a interface do chat */}
      <div className="w-full max-w-4xl lg:max-w-3xl flex flex-col gap-6"> {/* max-w-3xl para torná-lo um pouco mais estreito, como o Gemini */}
        {/* Título do Chat */}
        <h1 className="text-3xl font-bold text-center">Client MCP</h1>
        
        {/* Container principal do chat: altura, bordas, sombra. Adicionei p-0 para que ChatInterface controle o padding interno. */}
        <div className="relative w-full h-[calc(100vh-12rem)] min-h-[500px] bg-[#282a36] rounded-lg shadow-2xl border border-[#44475a] flex flex-col overflow-hidden p-0"> {/* Removido padding direto aqui */}
          <ChatInterface />
        </div>
      </div>
    </main>
  );
}