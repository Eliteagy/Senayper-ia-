'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, User, Bot, Loader2 } from 'lucide-react';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export default function ChatWidget() {
  const [sessionId] = useState(() => Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15));
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'Bem-vindo à Senaiper AI. Sou o seu Private Concierge. Como posso auxiliá-lo em sua próxima aquisição de alto padrão hoje?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const urlParams = new URLSearchParams(window.location.search);
      const utm_source = urlParams.get('utm_source') || undefined;
      const utm_campaign = urlParams.get('utm_campaign') || undefined;
      const property_url = urlParams.get('property_url') || undefined;

      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const response = await fetch(`${apiUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          session_id: sessionId, 
          messages: [...messages, userMessage],
          utm_source: utm_source,
          utm_campaign: utm_campaign,
          property_url: property_url
        }),
      });

      const data = await response.json();
      setMessages((prev) => [...prev, { role: 'assistant', content: data.content }]);
    } catch (error) {
      setMessages((prev) => [...prev, { role: 'assistant', content: 'Lamento, tive uma instabilidade na conexão. Por favor, tente novamente.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col h-[600px] w-full max-w-lg mx-auto premium-blur rounded-2xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/10"
    >
      {/* Header */}
      <div className="p-6 border-b border-white/5 bg-white/5 backdrop-blur-md flex items-center justify-between">
        <div>
          <h2 className="text-white font-playfair text-xl tracking-tight">Private Concierge</h2>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
            <p className="text-[10px] text-white/40 uppercase tracking-[0.2em]">Disponível para Atendimento</p>
          </div>
        </div>
      </div>
      
      {/* Chat Area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
        <AnimatePresence>
          {messages.map((msg, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, x: msg.role === 'user' ? 10 : -10 }}
              animate={{ opacity: 1, x: 0 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center border border-white/10 text-[10px] shrink-0 ${msg.role === 'user' ? 'bg-white/10' : 'bg-[#c5a059]/20 text-[#c5a059]'}`}>
                  {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
                </div>
                <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
                  msg.role === 'user' 
                    ? 'bg-white/5 text-white border border-white/10 rounded-tr-none' 
                    : 'bg-black/40 text-white/90 border border-white/5 rounded-tl-none font-light'
                }`}>
                  {msg.content}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {isLoading && (
          <div className="flex justify-start items-center gap-3 text-white/30 italic text-xs">
            <Loader2 size={14} className="animate-spin" />
            <span className="tracking-widest uppercase">Consultando Ativos...</span>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-6 border-t border-white/5 bg-black/20">
        <div className="relative group">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
            placeholder="Escreva sua solicitação..."
            className="w-full bg-white/5 border border-white/10 rounded-full py-4 pl-6 pr-14 text-white placeholder:text-white/20 focus:outline-none focus:border-[#c5a059]/50 transition-all text-sm"
          />
          <button 
            onClick={sendMessage}
            className="absolute right-2 top-2 bottom-2 px-4 rounded-full bg-[#c5a059] text-black hover:bg-white transition-all flex items-center justify-center group-hover:scale-105"
          >
            <Send size={16} />
          </button>
        </div>
        <p className="text-center text-[9px] text-white/20 mt-4 uppercase tracking-[0.3em]">
          Atendimento Exclusivo Senaiper AI
        </p>
      </div>
    </motion.div>
  );
}
