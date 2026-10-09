import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Send, Loader2, Sparkles } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';
import Markdown from 'react-markdown';
import { useSettings } from '../context/SettingsContext';

interface Message {
  role: 'user' | 'model';
  text: string;
}

const Chat: React.FC = () => {
  const navigate = useNavigate();
  const { geminiModel, setGeminiModel } = useSettings();
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: 'Olá! Sou seu assistente financeiro IA. Como posso ajudar com suas finanças hoje?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize chat session in a ref so it persists across renders
  const chatSessionRef = useRef<any>(null);

  useEffect(() => {
    if (!process.env.GEMINI_API_KEY) {
      console.warn("GEMINI_API_KEY is not set.");
      return;
    }
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const targetModel = geminiModel === 'pro' ? 'gemini-3.1-pro-preview' : 'gemini-3.5-flash';
    chatSessionRef.current = ai.chats.create({
      model: targetModel,
      config: {
        systemInstruction: 'Você é um assistente financeiro pessoal de um aplicativo de finanças chamado Lumina Finance. Você deve responder em português do Brasil e ajudar o usuário a tirar dúvidas sobre economia, gastos, dicas financeiras, ou a se organizar financeiramente. Mantenha as respostas concisas e educadas.'
      }
    });
  }, [geminiModel]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    if (!chatSessionRef.current) {
      setMessages(prev => [...prev, { role: 'model', text: 'Erro: API Gemini não configurada corretamente. Verifique sua chave no painel de configurações.' }]);
      setIsLoading(false);
      return;
    }

    try {
      // Add empty message for streaming
      setMessages(prev => [...prev, { role: 'model', text: '' }]);

      const streamResponse = await chatSessionRef.current.sendMessageStream({ message: userMessage });
      
      let fullText = '';
      for await (const chunk of streamResponse) {
        fullText += chunk.text || '';
        setMessages(prev => {
          const newMessages = [...prev];
          newMessages[newMessages.length - 1].text = fullText;
          return newMessages;
        });
      }
    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => {
        const newMessages = [...prev];
        newMessages[newMessages.length - 1].text = 'Desculpe, ocorreu um erro ao processar sua mensagem. Tente novamente mais tarde.';
        return newMessages;
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-background dark:bg-background-dark font-sans text-text-primary dark:text-text-primary-dark">
      {/* Header */}
      <div className="flex items-center justify-between p-4 md:py-6 sticky top-0 bg-background/80 dark:bg-background-dark/80 backdrop-blur-md z-10 border-b border-gray-100 dark:border-gray-800">
        <div className="flex items-center gap-2">
          <button onClick={() => navigate('/')} className="p-2 -ml-2 text-text-primary dark:text-text-primary-dark hover:bg-black/5 dark:hover:bg-white/5 rounded-full transition-colors">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="flex items-center gap-2 ml-1">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white">
              <span className="font-bold text-sm">AI</span>
            </div>
            <div>
              <h1 className="text-xl font-medium text-text-primary dark:text-text-primary-dark leading-tight">LuminIA</h1>
              <p className="text-xs text-text-secondary dark:text-text-secondary-dark">Assistente Financeiro</p>
            </div>
          </div>
        </div>

        {/* Model Selector Toggle inside Chat Header */}
        <div className="flex bg-gray-100 dark:bg-zinc-800 p-0.5 rounded-xl shrink-0 border border-gray-200/50 dark:border-zinc-700/50 shadow-xs">
          <button
            onClick={() => setGeminiModel('flash')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              geminiModel === 'flash'
                ? 'bg-white dark:bg-zinc-900 text-text-primary dark:text-text-primary-dark shadow-xs'
                : 'text-text-secondary dark:text-text-secondary-dark hover:text-text-primary'
            }`}
          >
            Flash
          </button>
          <button
            onClick={() => setGeminiModel('pro')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
              geminiModel === 'pro'
                ? 'bg-white dark:bg-zinc-900 text-text-primary dark:text-text-primary-dark shadow-xs'
                : 'text-text-secondary dark:text-text-secondary-dark hover:text-text-primary'
            }`}
          >
            Pro <Sparkles size={11} className="text-amber-500 fill-amber-500 animate-pulse" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto w-full max-w-3xl mx-auto p-4 space-y-4">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl p-4 shadow-sm shadow-black/5 ${msg.role === 'user' ? 'bg-primary text-white rounded-br-none' : 'bg-white dark:bg-white/10 border border-gray-100 dark:border-gray-800 rounded-bl-none'}`}>
              <div className={`prose dark:prose-invert max-w-none text-sm md:text-base leading-relaxed ${msg.role === 'user' ? 'text-white' : ''} [&>p]:mb-0 [&>ul]:mt-2 [&>ul]:mb-0 [&>ol]:mt-2 [&>ol]:mb-0`}>
                <Markdown>{msg.text}</Markdown>
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white dark:bg-white/10 border border-gray-100 dark:border-gray-800 rounded-2xl rounded-bl-none p-4 shadow-sm flex items-center justify-center">
              <Loader2 className="w-5 h-5 animate-spin text-primary" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Form */}
      <div className="p-4 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-background-dark/90 backdrop-blur-sm sticky bottom-0 z-10 w-full">
        <form onSubmit={handleSubmit} className="max-w-3xl mx-auto flex items-center gap-2 relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Digite sua mensagem..."
            className="flex-1 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700/50 rounded-full pl-5 pr-14 py-3.5 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all text-sm md:text-base placeholder:text-gray-400 dark:placeholder:text-gray-500 shadow-sm"
            disabled={isLoading}
          />
          <button 
            type="submit"
            disabled={!input.trim() || isLoading}
            className="absolute right-2 p-2 bg-primary text-white rounded-full hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center w-10 h-10 shadow-sm"
          >
            {isLoading ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Send size={18} className="ml-0.5" />
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Chat;
