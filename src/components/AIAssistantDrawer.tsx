import React, { useState } from 'react';
import { Bot, Send, X, Sparkles, HardHat, RefreshCw } from 'lucide-react';

interface AIAssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  time: string;
}

export const AIAssistantDrawer: React.FC<AIAssistantDrawerProps> = ({
  isOpen,
  onClose,
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      sender: 'ai',
      text: 'Hello! I am your Civil Engineering Laboratory & Quality Control AI Advisor. Ask me anything about IS/ASTM/BS testing procedures, soil classification (USCS), concrete mix design parameters, or interpreting unexpected lab test anomalies!',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: input,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    const promptText = input;
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/ai/interpret', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          testName: 'General Civil Engineering Lab Inquiry',
          category: 'General',
          standardCode: 'IS / ASTM / BS Standards',
          rawData: { query: promptText },
        }),
      });

      const data = await response.json();
      const aiText = response.ok ? data.interpretation : `Error: ${data.error || 'Server error'}`;

      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: aiText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: any) {
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: `Unable to connect to AI server. (${err.message})`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-stone-900 border-l border-stone-800 shadow-2xl flex flex-col text-stone-100">

      {/* Header */}
      <div className="p-4 bg-stone-900 border-b border-stone-800 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-amber-500 text-stone-950 flex items-center justify-center font-bold">
            <HardHat className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              <span>AI Engineering Advisor</span>
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            </h3>
            <p className="text-[10px] text-stone-400">IS 2720, IS 456, IS 516 & ASTM Code Expert</p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-1.5 rounded-lg text-stone-400 hover:text-stone-100 hover:bg-stone-800"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Quick Prompts */}
      <div className="p-3 bg-stone-950/80 border-b border-stone-800 flex gap-2 overflow-x-auto text-[11px] scrollbar-thin">
        <button
          onClick={() => setInput('What is the difference between Standard and Modified Proctor compaction test?')}
          className="px-2.5 py-1 rounded bg-stone-800 text-stone-300 hover:bg-stone-700 whitespace-nowrap border border-stone-700"
        >
          Proctor Compaction Differences
        </button>
        <button
          onClick={() => setInput('How to interpret low 7-day concrete cube strength results?')}
          className="px-2.5 py-1 rounded bg-stone-800 text-stone-300 hover:bg-stone-700 whitespace-nowrap border border-stone-700"
        >
          Low Concrete Strength Guidance
        </button>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-stone-950/40">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-xl p-3 text-xs leading-relaxed ${
                m.sender === 'user'
                  ? 'bg-amber-500 text-stone-950 font-medium'
                  : 'bg-stone-800 text-stone-200 border border-stone-700/80'
              }`}
            >
              <div className="whitespace-pre-wrap">{m.text}</div>
            </div>
            <span className="text-[10px] text-stone-500 mt-1 px-1">{m.time}</span>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-amber-400 bg-stone-900 p-3 rounded-xl border border-stone-800">
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            <span>Consulting IS/ASTM engineering standards database...</span>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-3 bg-stone-900 border-t border-stone-800 flex items-center gap-2">
        <input
          type="text"
          placeholder="Ask a civil lab question or formula..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          className="flex-1 text-xs bg-stone-950 border border-stone-800 rounded-lg p-2.5 text-stone-100 focus:outline-none focus:ring-1 focus:ring-amber-500"
        />
        <button
          onClick={handleSend}
          disabled={loading || !input.trim()}
          className="p-2.5 rounded-lg bg-amber-500 text-stone-950 font-bold hover:bg-amber-400 disabled:opacity-50"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
};
