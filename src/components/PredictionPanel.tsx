import { useState, useRef, useEffect } from "react";
import { ChatMessage, PredictionSummary } from "../types";
import { Send, Sparkles, BrainCircuit, Calendar, Flame, Percent, RefreshCw, User, MessageSquare } from "lucide-react";

interface PredictionPanelProps {
  predictionSummary: PredictionSummary;
  onRefreshSummary?: () => void;
}

export default function PredictionPanel({ predictionSummary, onRefreshSummary }: PredictionPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "init-1",
      sender: "agent",
      text: "Hello! I am your UAE ↔ Chennai Flight Price Intelligence Agent. I continuously scan Emirates, Etihad, Air Arabia, FlyDubai, and connecting flights to predict price drops.\n\nAsk me anything, or click the pre-defined target query below to test my analytical forecasting capabilities!",
      timestamp: new Date().toLocaleTimeString()
    }
  ]);
  const [input, setInput] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Suggested quick prompts
  const quickPrompts = [
    {
      label: "⭐ Answer Core Objective",
      text: "When is the cheapest time for me to travel from UAE to Chennai this year, which airline gives the lowest fare, and alert me automatically when the price falls below 900 AED."
    },
    {
      label: "📈 Seasonal Trend Impact",
      text: "What are the most expensive times to travel and why do prices increase during June, July, and December?"
    },
    {
      label: "✈️ Airline Comparison",
      text: "Which low-cost airlines fly between UAE and Chennai, and what are their typical fare ranges?"
    }
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}-user`,
      sender: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/agent/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg].map(m => ({ sender: m.sender, text: m.text }))
        })
      });

      if (!response.ok) {
        throw new Error("Failed to contact chat server");
      }

      const data = await response.json();
      
      const agentMsg: ChatMessage = {
        id: `msg-${Date.now()}-agent`,
        sender: "agent",
        text: data.text,
        timestamp: new Date().toLocaleTimeString()
      };

      setMessages(prev => [...prev, agentMsg]);
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: `msg-${Date.now()}-error`,
        sender: "agent",
        text: "Apologies, I encountered an issue retrieving the latest flight predictions. Please verify your Gemini API Key in the Secrets panel.",
        timestamp: new Date().toLocaleTimeString()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Forecasting & Prediction Stats Card */}
      <div className="lg:col-span-1 space-y-4">
        <div className="bg-cyan-500/5 border border-cyan-500/20 rounded-2xl p-6 shadow-2xl h-full flex flex-col justify-between relative overflow-hidden">
          {/* Animated Background Highlight */}
          <div className="absolute top-[-20%] right-[-20%] w-[50%] h-[50%] bg-cyan-500/10 rounded-full blur-[40px] pointer-events-none"></div>

          <div className="relative z-10">
            <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-5">
              <h3 className="text-[11px] uppercase tracking-widest text-cyan-400 flex items-center gap-2 font-bold">
                <BrainCircuit className="h-4.5 w-4.5" /> AI Prediction Model
              </h3>
              <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 font-semibold uppercase tracking-wider">
                {predictionSummary.confidence}% CONFIDENCE
              </span>
            </div>

            {/* Prediction statistics */}
            <div className="space-y-5">
              <div>
                <p className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">Recommended Travel Window</p>
                <p className="text-2xl text-white font-light tracking-tight mt-1">
                  {predictionSummary.bestMonth} — <span className="font-medium text-cyan-400">{predictionSummary.bestDates}</span>
                </p>
              </div>

              <div className="h-px bg-white/10"></div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">Expected Fare</p>
                  <p className="text-lg font-mono text-white font-bold mt-1">{predictionSummary.expectedFareRange} AED</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">Primary Catalyst</p>
                  <p className="text-xs text-cyan-200 mt-1 font-medium leading-normal">Low Seasonal Demand</p>
                </div>
              </div>

              <div className="h-px bg-white/10"></div>

              <div>
                <p className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">Model Confidence</p>
                <div className="flex items-center gap-3 mt-1.5">
                  <span className="text-base font-mono font-bold text-cyan-400">{predictionSummary.confidence}%</span>
                  <div className="flex-1 bg-black/60 h-1.5 rounded-full overflow-hidden border border-white/5">
                    <div className="bg-gradient-to-r from-cyan-500 to-blue-500 h-full rounded-full" style={{ width: `${predictionSummary.confidence}%` }}></div>
                  </div>
                </div>
                <span className="text-[9px] text-slate-500 mt-2 block leading-relaxed uppercase tracking-wide">
                  Calculated using historical off-peak indices, seating load factors, and dynamic route monitoring.
                </span>
              </div>
            </div>
          </div>

          <div className="border-t border-white/10 pt-4 mt-6 relative z-10">
            <h4 className="text-[10px] font-semibold text-orange-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
              <Flame className="h-3.5 w-3.5 text-orange-400" /> Seasonality Analysis
            </h4>
            <div className="bg-white/5 border border-white/5 p-4 rounded-xl">
              <p className="text-xs text-slate-300 leading-relaxed font-sans">
                {predictionSummary.analysisText}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* AI Travel Assistant Chatbot */}
      <div className="lg:col-span-2 flex flex-col bg-white/5 border border-white/10 backdrop-blur-xl rounded-2xl shadow-2xl overflow-hidden h-[540px]">
        {/* Chat Header */}
        <div className="bg-black/40 px-5 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-cyan-500/10 flex items-center justify-center text-cyan-400">
              <Sparkles className="h-4.5 w-4.5 animate-pulse" />
            </div>
            <div>
              <h3 className="text-xs uppercase tracking-widest font-semibold text-white">AI Flight Intelligence Chat</h3>
              <p className="text-[9px] text-cyan-400 flex items-center gap-1 uppercase tracking-wider font-semibold mt-0.5">
                <span className="h-1.5 w-1.5 bg-cyan-400 rounded-full animate-pulse"></span> Grounded in real-time prices & historical indices
              </p>
            </div>
          </div>
          <button
            onClick={() => setMessages([
              {
                id: "init-2",
                sender: "agent",
                text: "Session refreshed! I am ready to evaluate ticket listings or analyze seasonal trends. Send your flight route queries.",
                timestamp: new Date().toLocaleTimeString()
              }
            ])}
            className="text-[10px] uppercase tracking-wider text-slate-500 hover:text-white flex items-center gap-1 font-mono hover:bg-white/10 px-2.5 py-1 rounded-lg transition-all"
          >
            Clear Session
          </button>
        </div>

        {/* Chat Conversation Stream */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-black/10 scrollbar-thin scrollbar-thumb-slate-800">
          {messages.map((m) => {
            const isAgent = m.sender === "agent";
            return (
              <div
                key={m.id}
                className={`flex gap-3 max-w-[85%] ${
                  isAgent ? "self-start" : "self-end flex-row-reverse ml-auto"
                }`}
              >
                <div className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${
                  isAgent ? "bg-black/40 border border-white/10 text-cyan-400" : "bg-gradient-to-r from-cyan-500 to-blue-600 text-white"
                }`}>
                  {isAgent ? <BrainCircuit className="h-4 w-4" /> : <User className="h-4 w-4" />}
                </div>
                <div>
                  <div className={`rounded-2xl px-4 py-3 text-xs leading-relaxed whitespace-pre-wrap ${
                    isAgent
                      ? "bg-white/5 border border-white/5 text-slate-200 rounded-tl-none"
                      : "bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-medium rounded-tr-none shadow-[0_0_15px_rgba(6,182,212,0.15)]"
                  }`}>
                    {m.text}
                  </div>
                  <span className={`text-[8px] text-slate-500 font-mono mt-1 block uppercase ${
                    isAgent ? "pl-1 text-left" : "pr-1 text-right"
                  }`}>
                    {m.timestamp}
                  </span>
                </div>
              </div>
            );
          })}
          
          {isLoading && (
            <div className="flex gap-3 max-w-[80%] self-start">
              <div className="h-8 w-8 rounded-lg bg-black/40 border border-white/10 flex items-center justify-center text-cyan-400">
                <BrainCircuit className="h-4 w-4 animate-pulse" />
              </div>
              <div className="bg-white/5 border border-white/5 rounded-2xl rounded-tl-none px-4 py-3 text-xs text-slate-400 flex items-center gap-2 font-mono">
                <span className="flex items-center gap-1">
                  <span className="h-1.5 w-1.5 bg-cyan-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                  <span className="h-1.5 w-1.5 bg-cyan-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                  <span className="h-1.5 w-1.5 bg-cyan-400 rounded-full animate-bounce"></span>
                </span>
                <span>ANALYZING FLIGHT DATABASES...</span>
              </div>
            </div>
          )}
          <div ref={scrollToBottom} />
        </div>

        {/* Suggested Quick Prompts Grid */}
        <div className="p-3 bg-black/30 border-t border-white/10 flex gap-2 overflow-x-auto scrollbar-none shrink-0">
          {quickPrompts.map((q) => (
            <button
              key={q.label}
              onClick={() => handleSendMessage(q.text)}
              disabled={isLoading}
              className="px-3 py-1.5 bg-white/5 hover:bg-white/15 border border-white/5 rounded-xl text-[10px] font-semibold text-slate-300 hover:text-white transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              {q.label}
            </button>
          ))}
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(input);
          }}
          className="p-4 bg-black/40 border-t border-white/10 flex gap-3 shrink-0"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isLoading}
            placeholder="Ask about cheap dates, low cost airlines, or peak periods..."
            className="flex-1 bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-cyan-500/50 focus:border-cyan-500/80 transition-all placeholder:text-slate-600"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="bg-cyan-500 hover:bg-cyan-400 text-black rounded-xl px-4 py-2.5 flex items-center justify-center transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-[0_0_15px_rgba(6,182,212,0.2)]"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
