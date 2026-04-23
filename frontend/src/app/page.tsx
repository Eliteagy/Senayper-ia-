'use client';

import { motion } from 'framer-motion';
import ChatWidget from '@/components/ChatWidget';
import { Shield, Globe, Award, ChevronDown } from 'lucide-react';

export default function Home() {
  return (
    <main className="min-h-screen bg-[#050505] selection:bg-[#c5a059] selection:text-black">
      {/* Dynamic Background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[70%] h-[70%] bg-[#c5a059]/5 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[50%] h-[50%] bg-[#c5a059]/5 rounded-full blur-[100px]" />
      </div>

      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 p-8 flex justify-between items-center bg-gradient-to-b from-black/50 to-transparent backdrop-blur-sm">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-xl font-playfair tracking-widest uppercase text-white"
        >
          Senaiper <span className="text-[#c5a059]">AI</span>
        </motion.div>
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="hidden md:flex gap-12 text-[10px] uppercase tracking-[0.4em] text-white/40"
        >
          <a href="#" className="hover:text-[#c5a059] transition-colors">Portfólio</a>
          <a href="#" className="hover:text-[#c5a059] transition-colors">Filosofia</a>
          <a href="#" className="hover:text-[#c5a059] transition-colors">Privacidade</a>
        </motion.div>
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 min-h-screen flex flex-col items-center justify-center px-6 pt-20">
        <div className="max-w-7xl w-full grid lg:grid-cols-2 gap-20 items-center">
          
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1 }}
            className="space-y-12"
          >
            <div className="space-y-4">
              <motion.span 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-[#c5a059] text-xs uppercase tracking-[0.5em] block"
              >
                A New Era of Wealth
              </motion.span>
              <h1 className="text-6xl md:text-8xl font-playfair leading-[1.1] text-white">
                Inteligência <br /> 
                <span className="italic font-light">Estratégica</span> em <br />
                Real Estate.
              </h1>
            </div>
            
            <p className="text-white/40 text-sm md:text-base leading-relaxed max-w-md font-light tracking-wide">
              Não apenas propriedades, mas ativos de alta liquidez. O Private Concierge da Senaiper AI utiliza modelos de dados avançados para identificar oportunidades de investimento ultra-exclusivas.
            </p>

            <div className="grid grid-cols-3 gap-8 pt-8 border-t border-white/10">
              <div>
                <p className="text-white text-xl font-playfair">€2.4B</p>
                <p className="text-[10px] text-white/30 uppercase tracking-widest mt-1">Transacionados</p>
              </div>
              <div>
                <p className="text-white text-xl font-playfair">140+</p>
                <p className="text-[10px] text-white/30 uppercase tracking-widest mt-1">Ativos Premium</p>
              </div>
              <div>
                <p className="text-white text-xl font-playfair">0.1%</p>
                <p className="text-[10px] text-white/30 uppercase tracking-widest mt-1">Seleção Rigorosa</p>
              </div>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.2 }}
            className="w-full"
          >
            <ChatWidget />
          </motion.div>

        </div>

        <motion.div 
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 text-white/20"
        >
          <ChevronDown size={24} strokeWidth={1} />
        </motion.div>
      </section>

      {/* Philosophy Section */}
      <section className="relative z-10 py-32 px-6 border-t border-white/5">
        <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-16 text-center">
          <div className="space-y-6">
            <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mx-auto border border-[#c5a059]/20">
              <Shield className="text-[#c5a059]" size={20} />
            </div>
            <h3 className="text-white font-playfair text-xl tracking-tight">Discrição Absoluta</h3>
            <p className="text-white/40 text-xs leading-relaxed uppercase tracking-widest">Protocolos de segurança e privacidade de nível institucional para cada transação.</p>
          </div>
          <div className="space-y-6">
            <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mx-auto border border-[#c5a059]/20">
              <Globe className="text-[#c5a059]" size={20} />
            </div>
            <h3 className="text-white font-playfair text-xl tracking-tight">Escopo Global</h3>
            <p className="text-white/40 text-xs leading-relaxed uppercase tracking-widest">Acesso off-market a propriedades em Lisboa, Dubai, Londres e Nova York.</p>
          </div>
          <div className="space-y-6">
            <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mx-auto border border-[#c5a059]/20">
              <Award className="text-[#c5a059]" size={20} />
            </div>
            <h3 className="text-white font-playfair text-xl tracking-tight">Excelência em Dados</h3>
            <p className="text-white/40 text-xs leading-relaxed uppercase tracking-widest">Lógica preditiva para garantir as melhores taxas de retorno e valorização.</p>
          </div>
        </div>
      </section>

      <footer className="relative z-10 py-20 border-t border-white/5 text-center">
        <p className="text-[10px] text-white/20 uppercase tracking-[1em]">Senaiper AI — Private Concierge Group</p>
      </footer>
    </main>
  );
}
