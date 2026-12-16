import React, { useState } from 'react';
import {
  Bot,
  Send,
  Sparkles,
  HelpCircle,
  User,
  RefreshCw,
  Image as ImageIcon,
  Palette,
  Wand2,
  Copy,
  Check,
  Maximize2,
  Download,
  Share2,
  Eye,
  Layers
} from 'lucide-react';
import { CoupleProfile, TaskItem, Supplier, FinancialExpense } from '../../types';

interface AIPlannerViewProps {
  couple: CoupleProfile;
  tasks: TaskItem[];
  suppliers: Supplier[];
  expenses: FinancialExpense[];
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

interface MoodboardData {
  title: string;
  style: string;
  conceptDescription: string;
  colorPalette: { name: string; hex: string }[];
  keyElements: string[];
  lightingAndAtmosphere: string;
  images: { title: string; url: string; category: string }[];
}

export const AIPlannerView: React.FC<AIPlannerViewProps> = ({
  couple,
  tasks,
  suppliers,
  expenses,
}) => {
  const [activeTab, setActiveTab] = useState<'chat' | 'vision'>('vision');

  // Chat State
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-init',
      sender: 'assistant',
      text: `Olá, ${couple.brideName} & ${couple.groomName}! Sou o seu **IA Wedding Planner Executivo**. Estou monitorando os dados do seu casamento em tempo real. Como posso te ajudar agora?`,
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputPrompt, setInputPrompt] = useState('');
  const [loadingChat, setLoadingChat] = useState(false);

  // AI Vision Moodboard State
  const [selectedStyle, setSelectedStyle] = useState(couple.style || 'Rústico Chic');
  const [themeColorText, setThemeColorText] = useState(couple.themeColor || 'Terracota, Verde Oliva e Creme');
  const [focusElement, setFocusElement] = useState('Mesa dos Noivos & Arranjos');
  const [customDirections, setCustomDirections] = useState('');
  const [generatingVision, setGeneratingVision] = useState(false);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [fullscreenImage, setFullscreenImage] = useState<{ title: string; url: string; category: string } | null>(null);

  const [activeMoodboard, setActiveMoodboard] = useState<MoodboardData>({
    title: `Sinfonia Botânica & Tons Terrosos • ${couple.brideName} & ${couple.groomName}`,
    style: couple.style || 'Rústico Chic',
    conceptDescription: `Projeto cenográfico exclusivo desenvolvido para a ${couple.venueName || 'Estância ao Ar Livre'}. A composição visual combina móveis de madeira maciça de demolição com linho cru em tom areia, louças de cerâmica artesanal fosca e uma vegetação abundante composta por eucaliptos, capim dos pampas e orquídeas em tons terracota.`,
    colorPalette: [
      { name: "Terracota Queimado", hex: "#C57B57" },
      { name: "Verde Sálvia", hex: "#8A9A86" },
      { name: "Creme Areia", hex: "#F5F5F0" },
      { name: "Carvalho Rústico", hex: "#5A5A40" },
      { name: "Dourado Envelhecido", hex: "#C5A27D" }
    ],
    keyElements: [
      "Mesa dos noivos em madeira nobre com caminho orgânico de eucaliptos e velas cilíndricas",
      "Louças em cerâmica artesanal e taças de cristal lapidado amber",
      "Arranjos aéreos suspensos com iluminação pontual de cortina de led quente (2700K)",
      "Lounge VIP com poltronas vintage de vime e letreiro neon personalizado"
    ],
    lightingAndAtmosphere: "Iluminação cênica de temperatura quente (2700K) com velas de diferentes alturas e ilhas de luz focal sobre o bolo e buffet.",
    images: [
      { title: 'Arranjos Orgânicos e Mesas de Madeira Maciça', url: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1000&q=80', category: 'Mesas & Flores' },
      { title: 'Luzes Quentes Suspensas e Cordões de Led', url: 'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1000&q=80', category: 'Luzes & Atmosphere' },
      { title: 'Altar de Madeira ao Ar Livre no Bosque', url: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1000&q=80', category: 'Cerimônia' },
      { title: 'Mesa de Doces com Velas e Detalhes Dourados', url: 'https://images.unsplash.com/photo-1535141192574-5d4897c13136?auto=format&fit=crop&w=1000&q=80', category: 'Doces & Bolo' },
    ]
  });

  const quickQuestions = [
    'Quanto falta do nosso orçamento?',
    'Quais tarefas estão com o prazo vencido ou próximo?',
    'Qual o status das contratações de fornecedores?',
    'Temos algum risco de conflito de horários no dia?',
    'Dicas de economia sem perder a elegância',
  ];

  const stylePresets = [
    'Rústico Chic',
    'Boho Elegante',
    'Clássico Minimalista',
    'Tropical Luxo',
    'Jardim Botânico',
    'Industrial Moderno'
  ];

  const focusAreaPresets = [
    'Mesa dos Noivos & Arranjos',
    'Cerimônia & Altar Externa',
    'Bolo & Mesa de Doces',
    'Lounge VIP & Iluminação',
    'Bar & Cocktails',
    'Papelaria & Save The Date'
  ];

  const handleSendMessage = async (queryText?: string) => {
    const textToSend = queryText || inputPrompt;
    if (!textToSend.trim() || loadingChat) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!queryText) setInputPrompt('');
    setLoadingChat(true);

    const totalSpent = expenses.reduce((acc, c) => acc + (c.actualAmount || 0), 0);
    const pendingTasks = tasks.filter((t) => t.status !== 'concluido').length;

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          contextData: {
            brideName: couple.brideName,
            groomName: couple.groomName,
            weddingDate: couple.weddingDate,
            city: couple.city,
            budgetTotal: couple.totalBudget,
            spentTotal: totalSpent,
            guestCount: couple.guestCount,
            suppliersCount: suppliers.length,
            pendingTasksCount: pendingTasks,
          },
        }),
      });

      const data = await response.json();

      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'assistant',
        text: data.reply || 'Desculpe, não consegui processar a resposta.',
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      console.error('Erro na conversa com a IA:', err);
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        sender: 'assistant',
        text: 'Ocorreu uma falha temporária ao comunicar com o modelo Gemini. Por favor, tente novamente.',
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoadingChat(false);
    }
  };

  const handleGenerateMoodboard = async () => {
    setGeneratingVision(true);
    try {
      const response = await fetch('/api/ai/generate-moodboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          style: selectedStyle,
          themeColor: themeColorText,
          venue: couple.venueName,
          element: focusElement,
          brideName: couple.brideName,
          groomName: couple.groomName,
          customPrompt: customDirections,
        }),
      });

      const data = await response.json();
      if (data && data.title) {
        setActiveMoodboard(data);
      }
    } catch (error) {
      console.error('Erro ao gerar moodboard visual por IA:', error);
    } finally {
      setGeneratingVision(false);
    }
  };

  const copyToClipboard = (hex: string) => {
    navigator.clipboard.writeText(hex);
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 2000);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      
      {/* Header Banner in Natural Tones */}
      <div className="bg-[#5A5A40] p-6 sm:p-8 rounded-[32px] text-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="space-y-1 z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#C5A27D] text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Motor Criativo & Visão Por IA • Gemini 3.6-Flash</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-serif italic font-bold text-white mt-1">
            WeddingOS AI Planner & Visual Studio
          </h2>
          <p className="text-xs text-white/80 max-w-xl leading-relaxed">
            Gere moodboards conceituais, paletas de cores refinadas e consulte o seu assistente executivo de casamento.
          </p>
        </div>

        {/* Tab Switcher Buttons */}
        <div className="flex items-center gap-2 bg-white/10 p-1.5 rounded-full border border-white/15 z-10 self-start md:self-auto">
          <button
            onClick={() => setActiveTab('vision')}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'vision'
                ? 'bg-white text-[#5A5A40] shadow-sm'
                : 'text-white/80 hover:text-white hover:bg-white/10'
            }`}
          >
            <Palette className="w-4 h-4 text-[#C5A27D]" />
            <span>AI Vision & Moodboards</span>
          </button>

          <button
            onClick={() => setActiveTab('chat')}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'chat'
                ? 'bg-white text-[#5A5A40] shadow-sm'
                : 'text-white/80 hover:text-white hover:bg-white/10'
            }`}
          >
            <Bot className="w-4 h-4 text-[#C5A27D]" />
            <span>Chat Executivo IA</span>
          </button>
        </div>
      </div>

      {/* TAB 1: AI VISION & MOODBOARDS STUDIO */}
      {activeTab === 'vision' && (
        <div className="space-y-6">
          
          {/* Controls Box */}
          <div className="bg-white p-6 rounded-[32px] border border-[#E5E2DA] shadow-xs space-y-5">
            <div className="flex items-center justify-between border-b border-[#E5E2DA] pb-3">
              <div className="flex items-center gap-2">
                <Wand2 className="w-4 h-4 text-[#C5A27D]" />
                <h3 className="font-serif italic font-bold text-[#5A5A40] text-sm">
                  Gerador de Estética & Decoração Cenográfica por IA
                </h3>
              </div>
              <span className="text-[10px] bg-[#F5F5F0] text-[#726E64] px-3 py-1 rounded-full font-medium border border-[#E5E2DA]">
                Estilo Atual: {couple.style || 'Rústico Chic'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              
              {/* Preset Style Select */}
              <div>
                <label className="block font-bold text-[#5A5A40] mb-1.5">Estilo do Casamento</label>
                <select
                  value={selectedStyle}
                  onChange={(e) => setSelectedStyle(e.target.value)}
                  className="w-full p-3 rounded-2xl bg-[#F5F5F0] border border-[#E5E2DA] text-[#2D2926] font-medium focus:ring-1 focus:ring-[#C5A27D] outline-none"
                >
                  {stylePresets.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>

              {/* Theme Color Input */}
              <div>
                <label className="block font-bold text-[#5A5A40] mb-1.5">Paleta de Cores Desejada</label>
                <input
                  type="text"
                  value={themeColorText}
                  onChange={(e) => setThemeColorText(e.target.value)}
                  placeholder="Ex: Terracota, Verde Oliva e Dourado"
                  className="w-full p-3 rounded-2xl bg-[#F5F5F0] border border-[#E5E2DA] text-[#2D2926] font-medium focus:ring-1 focus:ring-[#C5A27D] outline-none"
                />
              </div>

              {/* Focus Area Select */}
              <div>
                <label className="block font-bold text-[#5A5A40] mb-1.5">Foco de Cenografia</label>
                <select
                  value={focusElement}
                  onChange={(e) => setFocusElement(e.target.value)}
                  className="w-full p-3 rounded-2xl bg-[#F5F5F0] border border-[#E5E2DA] text-[#2D2926] font-medium focus:ring-1 focus:ring-[#C5A27D] outline-none"
                >
                  {focusAreaPresets.map((fa) => (
                    <option key={fa} value={fa}>{fa}</option>
                  ))}
                </select>
              </div>

            </div>

            {/* Custom Directions */}
            <div>
              <label className="block font-bold text-[#5A5A40] mb-1.5 text-xs">
                Orientações Especiais para a IA (Opcional)
              </label>
              <input
                type="text"
                value={customDirections}
                onChange={(e) => setCustomDirections(e.target.value)}
                placeholder="Ex: Adicionar iluminação suspensa com lâmpadas vintage de filamento, flores desidratadas e louças artesanais de cerâmica..."
                className="w-full p-3.5 rounded-2xl bg-[#F5F5F0] border border-[#E5E2DA] text-xs text-[#2D2926] focus:ring-1 focus:ring-[#C5A27D] outline-none"
              />
            </div>

            {/* Generate Button */}
            <div className="flex justify-end pt-1">
              <button
                onClick={handleGenerateMoodboard}
                disabled={generatingVision}
                className="bg-[#5A5A40] hover:bg-[#484833] disabled:opacity-50 text-white font-medium text-xs px-6 py-3 rounded-full shadow-2xs transition-all flex items-center gap-2 cursor-pointer"
              >
                {generatingVision ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-[#C5A27D]" />
                    <span>Criando Moodboard Visual com IA...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4 text-[#C5A27D]" />
                    <span>Gerar Moodboard Visual por IA</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* ACTIVE MOODBOARD PRESENTATION */}
          <div className="bg-white rounded-[32px] border border-[#E5E2DA] shadow-xs p-6 sm:p-8 space-y-6">
            
            {/* Title & Metadata Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E5E2DA] pb-6">
              <div>
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#C5A27D] font-bold block mb-1">
                  Conceito Cenográfico Exclusivo • {activeMoodboard.style}
                </span>
                <h3 className="text-xl sm:text-2xl font-serif italic font-bold text-[#5A5A40]">
                  {activeMoodboard.title}
                </h3>
                <p className="text-xs text-[#726E64] mt-1">
                  Criado para {couple.brideName} & {couple.groomName} • {couple.venueName}
                </p>
              </div>

              {/* Color Palette Swatches */}
              <div className="bg-[#FAF9F6] p-3 rounded-2xl border border-[#E5E2DA] space-y-1.5">
                <span className="text-[10px] uppercase tracking-wider text-[#A39F94] font-bold block">
                  Paleta de Cores do Projeto
                </span>
                <div className="flex items-center gap-2">
                  {activeMoodboard.colorPalette.map((col, idx) => (
                    <div
                      key={idx}
                      onClick={() => copyToClipboard(col.hex)}
                      title={`${col.name}: ${col.hex} (Clique para copiar)`}
                      className="group relative cursor-pointer flex flex-col items-center"
                    >
                      <div
                        className="w-7 h-7 rounded-full border border-black/10 shadow-2xs transition-transform group-hover:scale-110"
                        style={{ backgroundColor: col.hex }}
                      ></div>
                      <span className="text-[8px] font-mono text-[#726E64] mt-1 group-hover:text-[#5A5A40]">
                        {col.hex}
                      </span>
                    </div>
                  ))}
                </div>
                {copiedHex && (
                  <p className="text-[9px] text-[#C5A27D] font-bold text-center">
                    Código {copiedHex} copiado!
                  </p>
                )}
              </div>
            </div>

            {/* Concept Text Summary */}
            <div className="p-5 rounded-2xl bg-[#F9F8F4] border border-[#E5E2DA] space-y-2">
              <span className="text-[10px] uppercase tracking-widest font-bold text-[#5A5A40]">
                Direção Criativa & Proposta Visual
              </span>
              <p className="text-xs leading-relaxed text-[#2D2926] font-sans">
                {activeMoodboard.conceptDescription}
              </p>
            </div>

            {/* Visual Image Grid */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-[0.2em] font-bold text-[#5A5A40] flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-[#C5A27D]" />
                  <span>Galeria de Inspirações Visuais e Materiais</span>
                </span>
                <span className="text-[10px] text-[#8C887D]">Clique na imagem para expandir</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {activeMoodboard.images.map((img, idx) => (
                  <div
                    key={idx}
                    onClick={() => setFullscreenImage(img)}
                    className="group relative bg-[#FAF9F6] rounded-2xl border border-[#E5E2DA] overflow-hidden shadow-2xs cursor-pointer hover:border-[#C5A27D] transition-all"
                  >
                    <div className="h-48 w-full overflow-hidden bg-[#E5E2DA]">
                      <img
                        src={img.url}
                        alt={img.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-3 bg-white space-y-1">
                      <span className="text-[9px] uppercase tracking-wider font-bold text-[#C5A27D]">
                        {img.category}
                      </span>
                      <p className="text-xs font-bold text-[#2D2926] truncate">{img.title}</p>
                    </div>

                    <div className="absolute top-2 right-2 bg-[#2D2926]/70 backdrop-blur-xs text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                      <Maximize2 className="w-3.5 h-3.5" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Key Elements & Lighting Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
              
              {/* Key Elements */}
              <div className="bg-[#F5F5F0] p-5 rounded-2xl border border-[#E5E2DA] space-y-3">
                <span className="text-[10px] uppercase tracking-wider font-bold text-[#5A5A40] block">
                  Elementos Cenográficos Principais
                </span>
                <ul className="space-y-2 text-xs text-[#2D2926]">
                  {activeMoodboard.keyElements.map((el, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#C5A27D] mt-1.5 flex-shrink-0"></span>
                      <span>{el}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Lighting & Atmosphere */}
              <div className="bg-[#F5F5F0] p-5 rounded-2xl border border-[#E5E2DA] space-y-3">
                <span className="text-[10px] uppercase tracking-wider font-bold text-[#5A5A40] block">
                  Clima & Iluminação Cenográfica
                </span>
                <p className="text-xs leading-relaxed text-[#2D2926]">
                  {activeMoodboard.lightingAndAtmosphere}
                </p>
                <div className="pt-2 border-t border-[#E5E2DA] flex items-center justify-between text-[10px] text-[#726E64]">
                  <span>Projeto pré-aprovado para a assessoria</span>
                  <span className="font-bold text-[#5A5A40]">100% Personalizado por IA</span>
                </div>
              </div>

            </div>

          </div>

        </div>
      )}

      {/* TAB 2: CHAT EXECUTIVO IA */}
      {activeTab === 'chat' && (
        <div className="space-y-6">
          
          {/* Suggested Quick Question Chips */}
          <div className="space-y-2">
            <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#A39F94] block px-1">
              Perguntas Frequentes Rápidas
            </span>
            <div className="flex flex-wrap gap-2">
              {quickQuestions.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(q)}
                  className="text-xs bg-white hover:bg-[#F9F8F4] text-[#2D2926] border border-[#E5E2DA] hover:border-[#C5A27D] px-4 py-2 rounded-full transition-all shadow-2xs font-medium flex items-center gap-1.5 cursor-pointer"
                >
                  <HelpCircle className="w-3.5 h-3.5 text-[#5A5A40]" />
                  <span>{q}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Chat Messages Box */}
          <div className="bg-white rounded-[32px] border border-[#E5E2DA] shadow-xs flex flex-col h-[500px] overflow-hidden">
            
            {/* Messages Stream */}
            <div className="flex-1 p-6 overflow-y-auto space-y-4">
              {messages.map((msg) => {
                const isAI = msg.sender === 'assistant';
                return (
                  <div
                    key={msg.id}
                    className={`flex gap-3 max-w-3xl ${
                      isAI ? 'mr-auto' : 'ml-auto flex-row-reverse'
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-2xl flex items-center justify-center flex-shrink-0 text-xs font-bold ${
                        isAI
                          ? 'bg-[#5A5A40] text-white shadow-xs'
                          : 'bg-[#C5A27D] text-white'
                      }`}
                    >
                      {isAI ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                    </div>

                    <div
                      className={`p-4 rounded-[20px] text-xs leading-relaxed space-y-1 shadow-2xs ${
                        isAI
                          ? 'bg-[#F9F8F4] text-[#2D2926] border border-[#E5E2DA]'
                          : 'bg-[#5A5A40] text-white'
                      }`}
                    >
                      <div className="whitespace-pre-wrap">{msg.text}</div>
                      <div
                        className={`text-[10px] text-right mt-1 ${
                          isAI ? 'text-[#A39F94]' : 'text-white/70'
                        }`}
                      >
                        {msg.timestamp}
                      </div>
                    </div>
                  </div>
                );
              })}

              {loadingChat && (
                <div className="flex items-center gap-2 text-xs text-[#5A5A40] font-medium bg-[#F5F5F0] p-3.5 rounded-2xl w-max border border-[#E5E2DA]">
                  <RefreshCw className="w-4 h-4 animate-spin text-[#C5A27D]" />
                  <span>O IA Wedding Planner está analisando os dados em tempo real...</span>
                </div>
              )}
            </div>

            {/* Input Bar */}
            <div className="p-4 bg-[#FAF9F6] border-t border-[#E5E2DA]">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  placeholder="Pergunte qualquer coisa sobre seu casamento..."
                  value={inputPrompt}
                  onChange={(e) => setInputPrompt(e.target.value)}
                  className="flex-1 text-xs p-3.5 px-5 rounded-full bg-[#F5F5F0] border-none text-[#2D2926] focus:ring-1 focus:ring-[#C5A27D] outline-none"
                />
                <button
                  type="submit"
                  disabled={loadingChat || !inputPrompt.trim()}
                  className="bg-[#5A5A40] hover:bg-[#484833] disabled:opacity-50 text-white w-10 h-10 rounded-full shadow-2xs transition-all flex items-center justify-center cursor-pointer"
                >
                  <Send className="w-4 h-4 text-[#C5A27D]" />
                </button>
              </form>
            </div>

          </div>

        </div>
      )}

      {/* FULLSCREEN IMAGE MODAL */}
      {fullscreenImage && (
        <div
          onClick={() => setFullscreenImage(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 cursor-pointer"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-[32px] overflow-hidden max-w-3xl w-full border border-[#E5E2DA] shadow-2xl space-y-0"
          >
            <div className="relative h-[400px] sm:h-[500px] w-full bg-black flex items-center justify-center">
              <img
                src={fullscreenImage.url}
                alt={fullscreenImage.title}
                referrerPolicy="no-referrer"
                className="max-h-full max-w-full object-contain"
              />
              <button
                onClick={() => setFullscreenImage(null)}
                className="absolute top-4 right-4 bg-white/20 hover:bg-white/40 text-white w-9 h-9 rounded-full flex items-center justify-center text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="p-6 bg-white flex items-center justify-between gap-4">
              <div>
                <span className="text-[10px] uppercase font-bold text-[#C5A27D]">
                  {fullscreenImage.category}
                </span>
                <h4 className="text-base font-serif italic font-bold text-[#5A5A40]">
                  {fullscreenImage.title}
                </h4>
              </div>
              <button
                onClick={() => setFullscreenImage(null)}
                className="bg-[#5A5A40] text-white text-xs px-5 py-2.5 rounded-full font-bold"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
