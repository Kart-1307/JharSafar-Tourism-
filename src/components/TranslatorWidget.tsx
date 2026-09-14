import React, { useState } from 'react';
import { api } from '../lib/api';
import { Languages, Volume2, Mic, ArrowRightLeft, Sparkles } from 'lucide-react';

export const TranslatorWidget: React.FC = () => {
  const [inputText, setInputText] = useState('Johar! How are you?');
  const [translatedText, setTranslatedText] = useState('जोहार! आप कैसे हैं?');
  const [sourceLang, setSourceLang] = useState('en');
  const [targetLang, setTargetLang] = useState('hi');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);

  const handleTranslate = async () => {
    if (!inputText.trim()) return;
    setLoading(true);
    try {
      const res = await api.translate(inputText.trim(), sourceLang, targetLang);
      setTranslatedText(res.translatedText);
    } catch {
      setTranslatedText(inputText);
    } finally {
      setLoading(false);
    }
  };

  const speakText = (text: string, lang: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      if (lang === 'hi') utterance.lang = 'hi-IN';
      else if (lang === 'bn') utterance.lang = 'bn-IN';
      else utterance.lang = 'en-IN';
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleSpeechRecognition = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Speech recognition is not supported in this browser. Please type your phrase.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = sourceLang === 'hi' ? 'hi-IN' : 'en-US';
    recognition.continuous = false;
    recognition.interimResults = false;

    setListening(true);
    recognition.onresult = (event: any) => {
      const text = event.results[0][0].transcript;
      setInputText(text);
      setListening(false);
    };
    recognition.onerror = () => {
      setListening(false);
    };
    recognition.onend = () => {
      setListening(false);
    };
    recognition.start();
  };

  const handleSwap = () => {
    const temp = sourceLang;
    setSourceLang(targetLang);
    setTargetLang(temp);
    setInputText(translatedText);
    setTranslatedText(inputText);
  };

  return (
    <div className="bg-[#0b1836] border border-white/10 rounded-2xl p-5 shadow-xl">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Languages className="w-5 h-5 text-blue-400" />
            <span>Multilingual Travel Translator</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Voice-enabled translation for Hindi, Santhali, Bengali, and Bhojpuri.
          </p>
        </div>

        <span className="text-[10px] px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30 font-semibold">
          AI Voice Enabled
        </span>
      </div>

      {/* Language Pickers & Swap */}
      <div className="flex items-center gap-2 mb-3">
        <select
          value={sourceLang}
          onChange={(e) => setSourceLang(e.target.value)}
          className="flex-1 px-3 py-2 bg-[#07132a] border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500 font-medium"
        >
          <option value="en">English</option>
          <option value="hi">Hindi (हिन्दी)</option>
          <option value="sa">Santhali (ᱥᱟᱱᱛᱟᱲᱤ)</option>
          <option value="bn">Bengali (বাংলা)</option>
          <option value="bho">Bhojpuri (भोजपुरी)</option>
        </select>

        <button
          onClick={handleSwap}
          className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition-colors"
          title="Swap Languages"
        >
          <ArrowRightLeft className="w-4 h-4" />
        </button>

        <select
          value={targetLang}
          onChange={(e) => setTargetLang(e.target.value)}
          className="flex-1 px-3 py-2 bg-[#07132a] border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500 font-medium"
        >
          <option value="hi">Hindi (हिन्दी)</option>
          <option value="sa">Santhali (ᱥᱟᱱᱛᱟᱲᱤ)</option>
          <option value="bn">Bengali (বাংলা)</option>
          <option value="bho">Bhojpuri (भोजपुरी)</option>
          <option value="en">English</option>
        </select>
      </div>

      {/* Input Box */}
      <div className="relative mb-3">
        <textarea
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          rows={3}
          placeholder="Enter tourist phrase to translate..."
          className="w-full p-3 bg-[#07132a] border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500 resize-none"
        />

        <div className="absolute bottom-3 right-3 flex items-center gap-1.5">
          <button
            onClick={handleSpeechRecognition}
            className={`p-1.5 rounded-lg border transition-colors ${
              listening
                ? 'bg-red-500/20 border-red-500 text-red-400 animate-pulse'
                : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
            }`}
            title="Speak via Microphone"
          >
            <Mic className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => speakText(inputText, sourceLang)}
            className="p-1.5 rounded-lg bg-white/5 border border-white/10 text-slate-400 hover:text-white transition-colors"
            title="Listen"
          >
            <Volume2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Translate Action Button */}
      <div className="flex justify-end mb-3">
        <button
          onClick={handleTranslate}
          disabled={loading || !inputText.trim()}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-blue-600/20 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{loading ? 'Translating...' : 'Translate'}</span>
        </button>
      </div>

      {/* Translated Result */}
      <div className="relative p-3.5 bg-black/30 border border-white/10 rounded-xl min-h-[80px] flex flex-col justify-between">
        <div className="text-xs text-white font-medium">
          {translatedText || <span className="text-slate-500 italic">Translation will appear here...</span>}
        </div>

        {translatedText && (
          <div className="flex justify-end pt-2 border-t border-white/5 mt-2">
            <button
              onClick={() => speakText(translatedText, targetLang)}
              className="flex items-center gap-1 text-[11px] text-blue-400 hover:text-blue-300 transition-colors"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Pronounce Translation</span>
            </button>
          </div>
        )}
      </div>

      {/* Quick Phrase Chips */}
      <div className="mt-3 flex items-center gap-1.5 flex-wrap">
        <span className="text-[10px] text-slate-400">Quick Phrases:</span>
        {['Johar! How are you?', 'Where is the waterfall?', 'How much is the homestay?'].map((p, idx) => (
          <button
            key={idx}
            onClick={() => {
              setInputText(p);
              setTimeout(handleTranslate, 100);
            }}
            className="text-[10px] px-2 py-0.5 rounded-md bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 transition-colors cursor-pointer"
          >
            {p}
          </button>
        ))}
      </div>
    </div>
  );
};
