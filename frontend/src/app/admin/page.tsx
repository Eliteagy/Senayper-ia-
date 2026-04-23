'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Diamond, MessageSquare, Clock, User, Bot } from 'lucide-react';

interface Lead {
  id: string;
  created_at: string;
  is_elite: boolean;
  utm_source?: string;
  utm_campaign?: string;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}

export default function AdminDashboard() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const res = await fetch(`${apiUrl}/api/leads`);
      const data = await res.json();
      setLeads(data);
    } catch (error) {
      console.error('Failed to fetch leads:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchMessages = async (leadId: string) => {
    try {
      const res = await fetch(`http://localhost:8000/api/leads/${leadId}/messages`);
      const data = await res.json();
      setMessages(data);
    } catch (error) {
      console.error('Failed to fetch messages:', error);
    }
  };

  const handleSelectLead = (lead: Lead) => {
    setSelectedLead(lead);
    fetchMessages(lead.id);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white flex">
      {/* Sidebar - Leads List */}
      <div className="w-1/3 border-r border-white/5 bg-black/50 flex flex-col h-screen">
        <div className="p-6 border-b border-white/5">
          <h1 className="font-playfair text-2xl flex items-center gap-3">
            <Users className="text-[#c5a059]" />
            Leads Ativas
          </h1>
          <p className="text-white/40 text-xs mt-2 uppercase tracking-widest">Painel do Consultor</p>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-2 scrollbar-hide">
          {isLoading ? (
            <p className="text-white/30 text-sm text-center mt-10">Carregando leads...</p>
          ) : leads.length === 0 ? (
            <p className="text-white/30 text-sm text-center mt-10">Nenhuma lead encontrada.</p>
          ) : (
            leads.map((lead) => (
              <button
                key={lead.id}
                onClick={() => handleSelectLead(lead)}
                className={`w-full text-left p-4 rounded-xl border transition-all ${
                  selectedLead?.id === lead.id 
                    ? 'bg-white/10 border-[#c5a059]/30' 
                    : 'bg-white/5 border-transparent hover:bg-white/10'
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <span className="text-xs text-white/50 font-mono">
                    ID: {lead.id.substring(0, 8)}...
                  </span>
                  {lead.is_elite && (
                    <span className="bg-[#c5a059]/20 text-[#c5a059] text-[10px] px-2 py-1 rounded border border-[#c5a059]/30 flex items-center gap-1 uppercase tracking-widest font-bold">
                      <Diamond size={10} /> Elite
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between text-white/40 text-xs">
                  <div className="flex items-center gap-2">
                    <Clock size={12} />
                    {new Date(lead.created_at).toLocaleString()}
                  </div>
                  {lead.utm_source && (
                    <span className="text-[9px] uppercase border border-white/10 px-1.5 rounded bg-white/5">
                      {lead.utm_source}
                    </span>
                  )}
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Main Content - Chat History */}
      <div className="w-2/3 flex flex-col h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#111] via-[#050505] to-[#050505]">
        {selectedLead ? (
          <>
            <div className="p-6 border-b border-white/5 flex justify-between items-center bg-black/40 backdrop-blur-md">
              <div>
                <h2 className="font-playfair text-xl flex items-center gap-3">
                  <MessageSquare className="text-[#c5a059]" />
                  Histórico da Sessão
                </h2>
                <div className="flex items-center gap-3 mt-1">
                  <p className="text-white/40 text-xs font-mono">ID: {selectedLead.id}</p>
                  {selectedLead.utm_source && (
                    <span className="text-[#c5a059] text-[10px] uppercase tracking-widest border border-[#c5a059]/20 px-2 py-0.5 rounded-full bg-[#c5a059]/10">
                      Origem: {selectedLead.utm_source} {selectedLead.utm_campaign ? `/ ${selectedLead.utm_campaign}` : ''}
                    </span>
                  )}
                </div>
              </div>
              {selectedLead.is_elite && (
                <div className="px-4 py-2 bg-[#c5a059]/10 text-[#c5a059] rounded border border-[#c5a059]/30 text-sm flex items-center gap-2 font-bold tracking-widest uppercase">
                  <Diamond size={16} /> Lead Alta Prioridade
                </div>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-6">
              <AnimatePresence>
                {messages.map((msg, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'}`}
                  >
                    <div className={`flex gap-4 max-w-[80%] ${msg.role === 'user' ? 'flex-row' : 'flex-row-reverse'}`}>
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center border border-white/10 shrink-0 ${msg.role === 'user' ? 'bg-white/10 text-white' : 'bg-[#c5a059]/20 text-[#c5a059]'}`}>
                        {msg.role === 'user' ? <User size={18} /> : <Bot size={18} />}
                      </div>
                      <div>
                        <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
                          msg.role === 'user' 
                            ? 'bg-white/5 text-white border border-white/10 rounded-tl-none' 
                            : 'bg-black/60 text-white/90 border border-[#c5a059]/20 rounded-tr-none font-light'
                        }`}>
                          {msg.content}
                        </div>
                        <p className={`text-[10px] text-white/30 mt-2 ${msg.role === 'user' ? 'text-left' : 'text-right'}`}>
                          {new Date(msg.created_at).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              {messages.length === 0 && (
                <div className="h-full flex items-center justify-center text-white/20 text-sm tracking-widest uppercase">
                  Nenhuma mensagem registrada nesta sessão.
                </div>
              )}
            </div>
            
            <div className="p-6 border-t border-white/5 bg-black/40">
              <button 
                className="w-full py-4 bg-[#c5a059] text-black font-bold uppercase tracking-[0.2em] rounded hover:bg-white transition-colors flex items-center justify-center gap-2"
                onClick={() => alert('Em breve: Assumir controle do chat no site em tempo real.')}
              >
                Assumir Atendimento no WhatsApp
              </button>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-white/20">
            <Diamond size={48} className="mb-4 opacity-20" />
            <p className="tracking-[0.2em] uppercase text-sm">Selecione uma lead para visualizar o histórico</p>
          </div>
        )}
      </div>
    </div>
  );
}
