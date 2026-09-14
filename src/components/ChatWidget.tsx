import React, { useState, useRef, useEffect } from 'react';
import { api } from '../lib/api';
import { ChatMessage } from '../types';
import { Sparkles, Send, Bot, User as UserIcon, Volume2, RotateCcw } from 'lucide-react';

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'm1',
    role: 'bot',
    text: `Johar! 🙏 Welcome to JharSafar AI, your official digital tourism concierge for Jharkhand, the Land of Forests and Waterfalls.

How may I assist your itinerary today?
• 🌊 **Waterfalls**: Hundru, Dassam, Jonha, and Lodh Falls
• 🌲 **Hill Retreats**: Netarhat (Magnolia Sunset Point & Pine Forests)
• 🐅 **Wildlife Safaris**: Betla National Park & Palamu Forts
• 🍲 **Authentic Cuisines**: Dhuska with Ghugni, Rugra mushrooms, Chilka Roti
• 🎨 **Artisan Crafts**: Sohrai-Khovar paintings, Dokra brass metal & Tussar Silk`,
    source: 'ai',
    model: 'gemini-2.5-flash',
    timestamp: Date.now()
  }
];

const SUGGESTIONS = [
  'Best waterfalls near Ranchi?',
  'Tell me about Netarhat sunset point',
  'What authentic foods to try in Jharkhand?',
  'Betla National Park safari timings?',
  'What is Sohrai & Khovar tribal art?'
];

export const ChatWidget: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || loading) return;

    const userMsg: ChatMessage = {
      id: 'usr_' + Date.now(),
      role: 'user',
      text,
      timestamp: Date.now()
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setLoading(true);

    try {
      const history = messages.slice(-6).map((m) => ({ role: m.role, text: m.text }));
      const res = await api.sendChat(text, history);

      const botMsg: ChatMessage = {
        id: 'bot_' + Date.now(),
        role: 'bot',
        text: res.reply,
        source: (res.source as 'ai' | 'fallback') || 'ai',
        model: res.model,
        timestamp: Date.now()
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch {
      const errorBotMsg: ChatMessage = {
        id: 'bot_err_' + Date.now(),
        role: 'bot',
        text: `Johar! Our primary server is busy right now, but feel free to explore our curated destination guides in the Stays, Guides, or Map tabs.`,
        source: 'fallback',
        timestamp: Date.now()
      };
      setMessages((prev) => [...prev, errorBotMsg]);
    } finally {
      setLoading(false);
    }
  };

  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const clean = text.replace(/[*#_`]/g, '');
      const utterance = new SpeechSynthesisUtterance(clean);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="bg-[#0b1836] border border-white/10 rounded-2xl flex flex-col h-[580px] shadow-xl overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-white/10 bg-[#07132a] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-600/30">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-white tracking-tight">
                JharSafar AI Concierge
              </h3>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 font-semibold border border-emerald-500/30">
                Gemini LLM
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Instant travel planning, waterfall routes, local cuisine & heritage
            </p>
          </div>
        </div>

        <button
          onClick={() => setMessages(INITIAL_MESSAGES)}
          title="Reset conversation"
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Suggestion Chips */}
      <div className="px-4 py-2 bg-white/[0.02] border-b border-white/5 flex items-center gap-2 overflow-x-auto scrollbar-none">
        <span className="text-[10px] text-slate-400 uppercase font-semibold whitespace-nowrap">
          Suggestions:
        </span>
        {SUGGESTIONS.map((s, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(s)}
            className="text-[11px] px-2.5 py-1 rounded-full bg-white/5 hover:bg-blue-600/20 text-blue-300 hover:text-white border border-white/10 whitespace-nowrap transition-colors cursor-pointer"
          >
            {s}
          </button>
        ))}
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4">
        {messages.map((msg) => {
          const isBot = msg.role === 'bot';
          return (
            <div
              key={msg.id}
              className={`flex gap-3 ${isBot ? 'justify-start' : 'justify-end'}`}
            >
              {isBot && (
                <div className="w-7 h-7 rounded-lg bg-emerald-600/30 border border-emerald-500/30 flex items-center justify-center flex-shrink-0 text-emerald-400 mt-0.5">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-[85%] md:max-w-[75%] rounded-2xl p-3.5 text-xs leading-relaxed ${
                  isBot
                    ? 'bg-[#0f2147] border border-white/10 text-slate-200 shadow-md'
                    : 'bg-blue-600 text-white shadow-md'
                }`}
              >
                <div className="whitespace-pre-wrap font-normal">
                  {msg.text}
                </div>

                {isBot && (
                  <div className="mt-2 pt-2 border-t border-white/10 flex items-center justify-between text-[10px] text-slate-400">
                    <span className="flex items-center gap-1">
                      <span>⚡</span>
                      <span>{msg.model || 'JharSafar Intelligence'}</span>
                    </span>

                    <button
                      onClick={() => speakText(msg.text)}
                      title="Listen to response"
                      className="p-1 hover:text-white rounded hover:bg-white/10 transition-colors"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {!isBot && (
                <div className="w-7 h-7 rounded-lg bg-blue-600/30 border border-blue-500/30 flex items-center justify-center flex-shrink-0 text-blue-400 mt-0.5">
                  <UserIcon className="w-4 h-4" />
                </div>
              )}
            </div>
          );
        })}

        {/* Loading Skeleton during AI thinking */}
        {loading && (
          <div className="flex gap-3 justify-start">
            <div className="w-7 h-7 rounded-lg bg-emerald-600/30 border border-emerald-500/30 flex items-center justify-center flex-shrink-0 text-emerald-400">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-[#0f2147] border border-white/10 rounded-2xl p-3.5 text-xs text-slate-300 w-64 space-y-2">
              <div className="flex items-center gap-2 text-[11px] text-emerald-400 font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span>Consulting Jharkhand Tourism AI...</span>
              </div>
              <div className="h-3.5 skeleton rounded w-full" />
              <div className="h-3.5 skeleton rounded w-4/5" />
              <div className="h-3.5 skeleton rounded w-2/3" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Box */}
      <div className="p-3 border-t border-white/10 bg-[#07132a]">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Ask about waterfalls, routes, safari timings, food..."
            disabled={loading}
            className="flex-1 px-3.5 py-2.5 bg-[#0b1836] border border-white/10 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 disabled:opacity-50 transition-colors"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || loading}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white rounded-xl text-xs font-semibold shadow-md shadow-blue-600/30 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>
    </div>
  );
};
