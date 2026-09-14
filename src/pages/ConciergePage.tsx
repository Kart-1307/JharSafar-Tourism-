import React from 'react';
import { ChatWidget } from '../components/ChatWidget';
import { TranslatorWidget } from '../components/TranslatorWidget';
import { Sparkles, ShieldCheck } from 'lucide-react';

export const ConciergePage: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-pink-400" />
            <span>AI Concierge & Multilingual Voice Translator</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Powered by Gemini LLM with deep domain grounding in Jharkhand's geography, cuisine, waterfalls, and local dialects.
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Gemini LLM Active</span>
        </div>
      </div>

      {/* Two Column Layout: Chat on Left/Main, Translator on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7">
          <ChatWidget />
        </div>

        <div className="lg:col-span-5 space-y-6">
          <TranslatorWidget />

          {/* Quick Cultural Tips Card */}
          <div className="p-4 rounded-2xl bg-[#0b1836] border border-white/10 text-xs space-y-2.5">
            <h4 className="font-bold text-white flex items-center gap-2">
              <span>🌾</span>
              <span>Jharkhand Cultural Etiquette</span>
            </h4>
            <ul className="space-y-1.5 text-slate-300 list-disc list-inside text-[11px] leading-relaxed">
              <li>Greet locals warmly with <strong>"Johar"</strong> (arms gently folded or hands joined).</li>
              <li>Always seek permission before photographing tribal ceremonies or rural village courtyards.</li>
              <li>At sacred groves (Sarna Sthal), remove footwear as a mark of ecological and spiritual respect.</li>
              <li>Waterfalls experience rapid current spikes; adhere strictly to safety barricades and warning sirens.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
