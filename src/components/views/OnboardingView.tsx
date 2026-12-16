import React, { useState } from 'react';
import {
  Heart,
  Sparkles,
  Save,
  CheckCircle,
  Calendar,
  Users,
  MapPin,
  DollarSign,
  Compass,
  Lightbulb,
  Check
} from 'lucide-react';
import { CoupleProfile, TaskItem } from '../../types';

interface OnboardingViewProps {
  couple: CoupleProfile;
  onUpdateCouple: (updated: CoupleProfile) => void;
  onAddTasksFromAI: (newTasks: TaskItem[]) => void;
}

export const OnboardingView: React.FC<OnboardingViewProps> = ({
  couple,
  onUpdateCouple,
  onAddTasksFromAI,
}) => {
  const [formData, setFormData] = useState<CoupleProfile>(couple);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiResult, setAiResult] = useState<{
    planSummary?: string;
    keyAdvice?: string[];
    customTasks?: any[];
  } | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleChange = (field: keyof CoupleProfile, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateCouple(formData);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleGenerateAIPlan = async () => {
    setIsGenerating(true);
    try {
      const res = await fetch('/api/ai/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      setAiResult(data);

      if (data.customTasks && Array.isArray(data.customTasks)) {
        const formatted: TaskItem[] = data.customTasks.map((t: any, idx: number) => ({
          id: `ai-task-${Date.now()}-${idx}`,
          title: t.title,
          category: 'Planejamento IA',
          timeframe: t.timeframe || '12_months',
          assignedTo: 'Noiva & Noivo',
          dueDate: '2026-06-30',
          priority: t.priority || 'alta',
          status: 'pendente',
        }));
        onAddTasksFromAI(formatted);
      }
    } catch (err) {
      console.error('Erro ao gerar plano de IA:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      
      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold mb-2">
            <Heart className="w-3.5 h-3.5 text-emerald-600 fill-emerald-600" />
            <span>Etapa 1 • Descoberta & Perfil</span>
          </div>
          <h2 className="text-xl font-serif font-bold text-slate-900">
            Ficha de Cadastro do Casamento
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Defina a história do casal, orçamento e estilo para alimentar o motor de inteligência artificial.
          </p>
        </div>

        <button
          onClick={handleGenerateAIPlan}
          disabled={isGenerating}
          className="flex items-center gap-2 bg-gradient-to-r from-emerald-800 to-teal-800 hover:from-emerald-700 hover:to-teal-700 text-white font-medium text-xs px-5 py-3 rounded-2xl shadow-md transition-all disabled:opacity-50"
        >
          <Sparkles className={`w-4 h-4 text-amber-300 ${isGenerating ? 'animate-spin' : ''}`} />
          <span>{isGenerating ? 'Gerando Plano Estratégico...' : 'Gerar Plano por IA'}</span>
        </button>
      </div>

      {saveSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-100 text-emerald-900 text-xs font-semibold flex items-center gap-2 border border-emerald-300">
          <Check className="w-4 h-4 text-emerald-700" />
          <span>Perfil do casamento salvo com sucesso! O sistema recalculou estimativas.</span>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSave} className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-6">
        
        {/* Section 1: Casal */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider text-emerald-900 border-b border-slate-100 pb-2">
            1. Dados dos Noivos & História
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Nome do Noivo(a) 1</label>
              <input
                type="text"
                value={formData.brideName}
                onChange={(e) => handleChange('brideName', e.target.value)}
                className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Nome do Noivo(a) 2</label>
              <input
                type="text"
                value={formData.groomName}
                onChange={(e) => handleChange('groomName', e.target.value)}
                className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                required
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">História & Estilo Desejado do Casal</label>
            <textarea
              rows={3}
              value={formData.story}
              onChange={(e) => handleChange('story', e.target.value)}
              className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
              placeholder="Conte como se conheceram e as expectativas para a festa..."
            />
          </div>
        </div>

        {/* Section 2: Data & Local */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider text-emerald-900 border-b border-slate-100 pb-2">
            2. Data, Local & Convidados
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Data do Evento</label>
              <input
                type="date"
                value={formData.weddingDate}
                onChange={(e) => handleChange('weddingDate', e.target.value)}
                className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Horário de Início</label>
              <input
                type="time"
                value={formData.weddingTime}
                onChange={(e) => handleChange('weddingTime', e.target.value)}
                className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Qtd Prevista de Convidados</label>
              <input
                type="number"
                value={formData.guestCount}
                onChange={(e) => handleChange('guestCount', Number(e.target.value))}
                className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Cidade / Estado</label>
              <input
                type="text"
                value={formData.city}
                onChange={(e) => handleChange('city', e.target.value)}
                className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Espaço / Local de Eventos</label>
              <input
                type="text"
                value={formData.venueName}
                onChange={(e) => handleChange('venueName', e.target.value)}
                className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Financeiro & Estilo */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider text-emerald-900 border-b border-slate-100 pb-2 flex items-center justify-between">
            <span>3. Orçamento Pretendido & Estilo do Evento</span>
            <span className="text-[11px] font-normal text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              Meta Meta-Teto Ativa
            </span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-1 bg-emerald-50/50 p-3.5 rounded-2xl border border-emerald-200/60">
              <label className="block text-xs font-bold text-emerald-950 mb-1 flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-emerald-700" />
                <span>Orçamento Total Pretendido (Meta)</span>
              </label>
              <input
                type="number"
                value={formData.totalBudget}
                onChange={(e) => handleChange('totalBudget', Number(e.target.value))}
                className="w-full text-xs font-semibold p-2.5 rounded-xl bg-white border border-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 text-emerald-900"
                placeholder="Ex: 160000"
                required
              />
              <p className="text-[10px] text-emerald-700 mt-1.5 font-medium">
                Valor teto: <strong className="font-bold">{Number(formData.totalBudget || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</strong>
              </p>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Estilo Visual</label>
              <select
                value={formData.style}
                onChange={(e) => handleChange('style', e.target.value)}
                className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
              >
                <option value="Rústico Chic / Botânico">Rústico Chic / Botânico</option>
                <option value="Clássico & Tradicional">Clássico & Tradicional</option>
                <option value="Minimalista Moderno">Minimalista Moderno</option>
                <option value="Boho Chic / Ao Ar Livre">Boho Chic / Ao Ar Livre</option>
                <option value="Casamento na Praia">Casamento na Praia</option>
                <option value="Destination Wedding">Destination Wedding</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Destino da Lua de Mel</label>
              <input
                type="text"
                value={formData.honeymoonDestination}
                onChange={(e) => handleChange('honeymoonDestination', e.target.value)}
                className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2 border-t border-slate-100">
          <button
            type="submit"
            className="flex items-center gap-2 bg-emerald-800 hover:bg-emerald-900 text-white font-medium text-xs px-6 py-3 rounded-2xl shadow-sm transition-all"
          >
            <Save className="w-4 h-4" />
            <span>Salvar Alterações de Cadastro</span>
          </button>
        </div>

      </form>

      {/* AI Generated Plan Results Card */}
      {aiResult && (
        <div className="bg-gradient-to-br from-slate-900 to-emerald-950 text-white p-6 sm:p-8 rounded-3xl border border-emerald-800/80 shadow-xl space-y-6">
          <div className="flex items-center justify-between border-b border-emerald-800/60 pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-300" />
              <h3 className="font-serif font-bold text-lg text-white">
                Plano Estratégico Gerado por IA
              </h3>
            </div>
            <span className="bg-emerald-800/60 text-emerald-200 text-xs px-3 py-1 rounded-full font-medium">
              WeddingOS AI Engine
            </span>
          </div>

          <div className="text-xs text-emerald-100/90 leading-relaxed bg-emerald-900/30 p-4 rounded-2xl border border-emerald-800/40">
            {aiResult.planSummary}
          </div>

          {aiResult.keyAdvice && aiResult.keyAdvice.length > 0 && (
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300 mb-2 flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4" />
                Diretrizes de Sucesso Financeiro & Logístico:
              </h4>
              <ul className="space-y-2 text-xs text-emerald-50">
                {aiResult.keyAdvice.map((advice, idx) => (
                  <li key={idx} className="flex items-start gap-2 bg-emerald-900/20 p-2.5 rounded-xl">
                    <span className="text-amber-400 font-bold">•</span>
                    <span>{advice}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

    </div>
  );
};
