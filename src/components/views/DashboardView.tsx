import React, { useState, useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid,
  Cell
} from 'recharts';
import {
  DollarSign,
  CheckSquare,
  Users,
  Clock,
  Sparkles,
  AlertTriangle,
  Building,
  ArrowRight,
  FileText,
  ShieldCheck,
  Check,
  TrendingUp,
  Heart,
  Calendar,
  MapPin,
  Truck,
  Store,
  Plus,
  Utensils,
  Camera,
  CheckCircle2,
  XCircle,
  FileCheck,
  QrCode,
  Activity,
  Layers,
  Radio,
  Zap,
  Music,
  Wine,
  Sparkle,
  Phone,
  Mail,
  HelpCircle,
  Award
} from 'lucide-react';
import {
  UserRole,
  CoupleProfile,
  TaskItem,
  Supplier,
  FinancialExpense,
  Guest,
  LogisticalItem,
  OccurrenceLog,
  TimelineItem
} from '../../types';

interface DashboardViewProps {
  currentRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  couple: CoupleProfile;
  tasks: TaskItem[];
  suppliers: Supplier[];
  expenses: FinancialExpense[];
  guests: Guest[];
  inventory?: LogisticalItem[];
  occurrences?: OccurrenceLog[];
  timeline?: TimelineItem[];
  onNavigate: (tab: any) => void;
  onOpenQuickAI?: () => void;
  onAddOccurrence?: (occ: OccurrenceLog) => void;
  onUpdateTimelineItemStatus?: (id: string, status: TimelineItem['status']) => void;
  onUpdateInventoryStatus?: (id: string, status: LogisticalItem['status']) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  currentRole,
  onRoleChange,
  couple,
  tasks,
  suppliers,
  expenses,
  guests,
  inventory = [],
  occurrences = [],
  timeline = [],
  onNavigate,
  onOpenQuickAI,
  onAddOccurrence,
  onUpdateTimelineItemStatus,
  onUpdateInventoryStatus,
}) => {
  // Calculations
  const completedTasks = tasks.filter((t) => t.status === 'concluido').length;
  const taskProgressPct = Math.round((completedTasks / (tasks.length || 1)) * 100);

  const totalSpent = expenses.reduce((acc, curr) => acc + (curr.actualAmount || 0), 0);
  const totalPaid = expenses.reduce((acc, curr) => acc + (curr.paidAmount || 0), 0);
  const budgetPct = Math.round((totalSpent / (couple.totalBudget || 1)) * 100);

  const confirmedGuests = guests.filter((g) => g.rsvpStatus === 'confirmado');
  const confirmedCount = confirmedGuests.reduce(
    (acc, g) => acc + 1 + (g.plusOnesCount || 0),
    0
  );

  const contractedSuppliers = suppliers.filter(
    (s) => s.status === 'contratado' || s.status === 'pago_total'
  ).length;

  // Chart view mode (for Planner View)
  const [chartViewMode, setChartViewMode] = useState<'category' | 'overview'>('category');

  // Supplier Selection state (for Supplier View)
  const [selectedSupplierId, setSelectedSupplierId] = useState<string>(
    suppliers[0]?.id || ''
  );

  // Couple Approvals State (for Bride/Groom View)
  const [approvedItems, setApprovedItems] = useState<Record<string, boolean>>({
    buffet_menu: true,
    floral_palette: false,
    dj_playlist: true,
    honeymoon_list: true,
  });

  // Incident Modal State (for Operation View)
  const [showIncidentModal, setShowIncidentModal] = useState(false);
  const [newIncidentCategory, setNewIncidentCategory] = useState<OccurrenceLog['category']>('Logística');
  const [newIncidentSeverity, setNewIncidentSeverity] = useState<OccurrenceLog['severity']>('media');
  const [newIncidentDesc, setNewIncidentDesc] = useState('');

  // Category level data for Recharts BarChart
  const categoryChartData = useMemo(() => {
    const map: Record<string, { category: string; Previsto: number; Realizado: number; Quitado: number }> = {};
    
    expenses.forEach((exp) => {
      const cat = exp.category || 'Outros';
      if (!map[cat]) {
        map[cat] = { category: cat, Previsto: 0, Realizado: 0, Quitado: 0 };
      }
      map[cat].Previsto += exp.budgetedAmount || 0;
      map[cat].Realizado += exp.actualAmount || 0;
      map[cat].Quitado += exp.paidAmount || 0;
    });

    return Object.values(map)
      .sort((a, b) => b.Realizado - a.Realizado)
      .slice(0, 6);
  }, [expenses]);

  // Overall comparison data
  const overviewChartData = useMemo(() => [
    { name: 'Teto do Orçamento', Valor: couple.totalBudget || 160000, fill: '#5A5A40' },
    { name: 'Gasto / Contratado', Valor: totalSpent, fill: '#C5A27D' },
    { name: 'Já Quitado / Pago', Valor: totalPaid, fill: '#8A9A86' },
    { name: 'Saldo Livre', Valor: Math.max(0, (couple.totalBudget || 160000) - totalSpent), fill: '#D2C3B0' },
  ], [couple.totalBudget, totalSpent, totalPaid]);

  // Days remaining
  const calculateDaysRemaining = () => {
    try {
      const today = new Date();
      const wedding = new Date(`${couple.weddingDate}T12:00:00`);
      const diffTime = wedding.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays > 0 ? diffDays : 0;
    } catch {
      return 105;
    }
  };

  const daysRemaining = calculateDaysRemaining();

  const handleToggleApproval = (key: string) => {
    setApprovedItems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleCreateIncident = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newIncidentDesc.trim()) return;
    const newLog: OccurrenceLog = {
      id: `occ_${Date.now()}`,
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      reporter: 'Coordenador de Operações',
      category: newIncidentCategory,
      severity: newIncidentSeverity,
      description: newIncidentDesc,
      resolved: false
    };
    if (onAddOccurrence) {
      onAddOccurrence(newLog);
    }
    setNewIncidentDesc('');
    setShowIncidentModal(false);
  };

  const selectedSupplier = suppliers.find((s) => s.id === selectedSupplierId) || suppliers[0];

  return (
    <div className="space-y-6">
      
      {/* ROLE DASHBOARD SELECTOR HEADER */}
      <div className="bg-white border border-[#E5E2DA] rounded-[28px] p-4 sm:p-5 shadow-2xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[#E5E2DA] pb-3.5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#5A5A40] text-white flex items-center justify-center font-serif italic text-lg font-bold shadow-xs flex-shrink-0">
              {currentRole === 'noivos' && '💍'}
              {currentRole === 'assessoria' && '📋'}
              {currentRole === 'fornecedor' && '🏪'}
              {currentRole === 'operacao' && '👷'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-serif italic text-xl font-bold text-[#5A5A40]">
                  {currentRole === 'noivos' && 'Dashboard do Casal (Visão Noivos)'}
                  {currentRole === 'assessoria' && 'Centro de Comando (Assessoria & Planner)'}
                  {currentRole === 'fornecedor' && 'Portal do Fornecedor & Entregáveis'}
                  {currentRole === 'operacao' && 'Sala de Situação (Dia D Operação)'}
                </h1>
                <span className="text-[10px] bg-[#F5F5F0] text-[#5A5A40] border border-[#E5E2DA] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
                  Visão Personalizada
                </span>
              </div>
              <p className="text-xs text-[#726E64] mt-0.5">
                {currentRole === 'noivos' && 'Acompanhamento do sonho, orçamento familiar, checklist do casal e aprovação de itens.'}
                {currentRole === 'assessoria' && 'Controle executivo macro, análise de custos Recharts, matriz de riscos e SLA de prazos.'}
                {currentRole === 'fornecedor' && 'Especificações de serviços contratados, cronograma de montagem e briefing técnico.'}
                {currentRole === 'operacao' && 'Monitoramento do evento ao vivo, controle do minuto a minuto, recebimento de carga e ocorrências.'}
              </p>
            </div>
          </div>

          <button
            onClick={() => onNavigate('digital_twin')}
            className="self-start md:self-auto text-xs bg-[#F5F5F0] hover:bg-[#E5E2DA] text-[#5A5A40] font-semibold px-3.5 py-2 rounded-xl border border-[#E5E2DA] flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#C5A27D]" />
            <span>Ver Relatório Completo</span>
          </button>
        </div>

        {/* Interactive Role Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
          <button
            onClick={() => onRoleChange('noivos')}
            className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
              currentRole === 'noivos'
                ? 'bg-[#5A5A40] text-white border-[#5A5A40] shadow-xs'
                : 'bg-[#FAF9F6] text-[#2D2926] hover:bg-[#F5F5F0] border-[#E5E2DA]'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold flex items-center gap-1.5">
                <span>💍</span> Noivos
              </span>
              {currentRole === 'noivos' && <span className="w-2 h-2 rounded-full bg-[#C5A27D]"></span>}
            </div>
            <p className={`text-[10px] mt-1 ${currentRole === 'noivos' ? 'text-white/80' : 'text-[#8C887D]'}`}>
              Aprovações & Sonho
            </p>
          </button>

          <button
            onClick={() => onRoleChange('assessoria')}
            className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
              currentRole === 'assessoria'
                ? 'bg-[#5A5A40] text-white border-[#5A5A40] shadow-xs'
                : 'bg-[#FAF9F6] text-[#2D2926] hover:bg-[#F5F5F0] border-[#E5E2DA]'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold flex items-center gap-1.5">
                <span>📋</span> Planner / Assessoria
              </span>
              {currentRole === 'assessoria' && <span className="w-2 h-2 rounded-full bg-[#C5A27D]"></span>}
            </div>
            <p className={`text-[10px] mt-1 ${currentRole === 'assessoria' ? 'text-white/80' : 'text-[#8C887D]'}`}>
              KPIs & Gráficos
            </p>
          </button>

          <button
            onClick={() => onRoleChange('fornecedor')}
            className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
              currentRole === 'fornecedor'
                ? 'bg-[#5A5A40] text-white border-[#5A5A40] shadow-xs'
                : 'bg-[#FAF9F6] text-[#2D2926] hover:bg-[#F5F5F0] border-[#E5E2DA]'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold flex items-center gap-1.5">
                <span>🏪</span> Fornecedor
              </span>
              {currentRole === 'fornecedor' && <span className="w-2 h-2 rounded-full bg-[#C5A27D]"></span>}
            </div>
            <p className={`text-[10px] mt-1 ${currentRole === 'fornecedor' ? 'text-white/80' : 'text-[#8C887D]'}`}>
              Serviços & Montagem
            </p>
          </button>

          <button
            onClick={() => onRoleChange('operacao')}
            className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
              currentRole === 'operacao'
                ? 'bg-[#5A5A40] text-white border-[#5A5A40] shadow-xs'
                : 'bg-[#FAF9F6] text-[#2D2926] hover:bg-[#F5F5F0] border-[#E5E2DA]'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold flex items-center gap-1.5">
                <span>👷</span> Dia D Operação
              </span>
              {currentRole === 'operacao' && <span className="w-2 h-2 rounded-full bg-[#C5A27D]"></span>}
            </div>
            <p className={`text-[10px] mt-1 ${currentRole === 'operacao' ? 'text-white/80' : 'text-[#8C887D]'}`}>
              Ao Vivo & Logística
            </p>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* DASHBOARD VIEW 1: VISÃO NOIVOS (BRIDE & GROOM DASHBOARD)                   */}
      {/* ========================================================================= */}
      {currentRole === 'noivos' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          
          {/* Hero Banner for Couple */}
          <div className="bg-[#5A5A40] rounded-[32px] p-6 sm:p-8 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm relative overflow-hidden">
            <div className="absolute -right-10 -bottom-10 w-72 h-72 bg-[#C5A27D]/20 rounded-full blur-3xl pointer-events-none"></div>

            <div className="space-y-2 text-center md:text-left z-10">
              <div className="inline-flex items-center gap-2 bg-white/10 px-3 py-1 rounded-full text-xs font-semibold text-[#C5A27D] border border-white/10">
                <Heart className="w-3.5 h-3.5 fill-[#C5A27D]" />
                <span>O Casamento dos Sonhos • {couple.city}</span>
              </div>
              <h2 className="font-serif italic text-3xl sm:text-4xl font-bold tracking-tight text-white">
                {couple.brideName} & {couple.groomName}
              </h2>
              <p className="text-xs text-white/80 font-sans max-w-xl leading-relaxed">
                Local: <strong className="text-white">{couple.venueName}</strong> • Estilo: <strong className="text-white">{couple.style}</strong> • Cerimônia: <strong className="text-white">{couple.ceremonyType}</strong>
              </p>
            </div>

            <div className="bg-white/10 border border-white/20 backdrop-blur-md rounded-2xl p-5 text-center flex-shrink-0 min-w-[180px] z-10">
              <span className="text-[10px] uppercase tracking-widest text-[#C5A27D] font-bold block mb-1">
                Contagem Regressiva
              </span>
              <div className="text-5xl font-serif font-bold text-white">{daysRemaining}</div>
              <span className="text-xs font-serif italic text-[#C5A27D] block mt-0.5">dias para o grande dia</span>
              <span className="text-[10px] text-white/70 block mt-2 pt-2 border-t border-white/10">
                {new Date(couple.weddingDate).toLocaleDateString('pt-BR', { timeZone: 'UTC' })} às {couple.weddingTime}h
              </span>
            </div>
          </div>

          {/* Couple Quick Metrics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            <div className="bg-white border border-[#E5E2DA] rounded-[24px] p-5 space-y-2">
              <div className="flex items-center justify-between text-xs text-[#8C887D] font-bold uppercase tracking-wider">
                <span>Orçamento Familiar</span>
                <DollarSign className="w-4 h-4 text-[#5A5A40]" />
              </div>
              <div className="text-2xl font-serif font-bold text-[#5A5A40]">
                R$ {totalSpent.toLocaleString('pt-BR')}
              </div>
              <p className="text-[11px] text-[#726E64]">
                Teto definido: R$ {(couple.totalBudget || 160000).toLocaleString('pt-BR')} ({budgetPct}% consumido).
              </p>
            </div>

            <div className="bg-white border border-[#E5E2DA] rounded-[24px] p-5 space-y-2">
              <div className="flex items-center justify-between text-xs text-[#8C887D] font-bold uppercase tracking-wider">
                <span>Presenças Confirmadas</span>
                <Users className="w-4 h-4 text-[#5A5A40]" />
              </div>
              <div className="text-2xl font-serif font-bold text-[#5A5A40]">
                {confirmedCount} <span className="text-xs text-[#8C887D] font-normal font-sans">/ {couple.guestCount} convidados</span>
              </div>
              <p className="text-[11px] text-[#726E64]">
                {guests.filter((g) => g.rsvpStatus === 'pendente').length} convidados ainda aguardando confirmação.
              </p>
            </div>

            <div className="bg-white border border-[#E5E2DA] rounded-[24px] p-5 space-y-2">
              <div className="flex items-center justify-between text-xs text-[#8C887D] font-bold uppercase tracking-wider">
                <span>Tarefas dos Noivos</span>
                <CheckSquare className="w-4 h-4 text-[#5A5A40]" />
              </div>
              <div className="text-2xl font-serif font-bold text-[#5A5A40]">
                {tasks.filter((t) => (t.assignedTo === 'Noiva' || t.assignedTo === 'Noivo') && t.status === 'concluido').length}
                <span className="text-xs text-[#8C887D] font-normal font-sans"> de {tasks.filter((t) => t.assignedTo === 'Noiva' || t.assignedTo === 'Noivo').length} feitas</span>
              </div>
              <p className="text-[11px] text-[#726E64]">
                Itens pessoais (Provas, Trajes, Votos e Alianças).
              </p>
            </div>

            <div className="bg-white border border-[#E5E2DA] rounded-[24px] p-5 space-y-2">
              <div className="flex items-center justify-between text-xs text-[#8C887D] font-bold uppercase tracking-wider">
                <span>Lua de Mel</span>
                <Award className="w-4 h-4 text-[#C5A27D]" />
              </div>
              <div className="text-lg font-serif font-bold text-[#5A5A40] truncate">
                {couple.honeymoonDestination || 'Maldivas / Itália'}
              </div>
              <p className="text-[11px] text-[#726E64]">
                Viagem dos sonhos após a celebração.
              </p>
            </div>

          </div>

          {/* Couple Approvals Section (Decisões & Mimos) */}
          <div className="bg-white border border-[#E5E2DA] rounded-[32px] p-6 shadow-xs space-y-5">
            <div className="flex items-center justify-between border-b border-[#E5E2DA] pb-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#C5A27D] block">
                  Aprovações Pendentes dos Noivos
                </span>
                <h3 className="font-serif italic text-lg font-bold text-[#5A5A40]">
                  Decisões Importantes para o Dia D
                </h3>
                <p className="text-xs text-[#726E64]">
                  Revise e aprove as propostas preparadas pela Assessoria e Fornecedores.
                </p>
              </div>
              <span className="text-xs font-bold bg-[#F5F5F0] text-[#5A5A40] px-3 py-1.5 rounded-full border border-[#E5E2DA]">
                4 Itens em Pauta
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Approval Card 1: Buffet */}
              <div className="bg-[#FAF9F6] border border-[#E5E2DA] rounded-2xl p-4 flex flex-col justify-between space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#5A5A40] text-white flex items-center justify-center">
                      <Utensils className="w-4 h-4 text-[#C5A27D]" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-[#2D2926]">Menu de Degustação de Buffet</h4>
                      <p className="text-[11px] text-[#726E64]">Opção Franco-Americana com Ilha de Risottos</p>
                    </div>
                  </div>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${approvedItems.buffet_menu ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                    {approvedItems.buffet_menu ? 'Aprovado pelo Casal' : 'Pendente de Aprovação'}
                  </span>
                </div>
                <p className="text-[11px] text-[#726E64] bg-white p-2.5 rounded-xl border border-[#E5E2DA]">
                  Entradas: Canapés quentes e frios. Pratos Principais: Filé Mignon ao Molho Madeira & Robalo com Ervas.
                </p>
                <button
                  onClick={() => handleToggleApproval('buffet_menu')}
                  className={`w-full py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    approvedItems.buffet_menu
                      ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                      : 'bg-[#5A5A40] text-white hover:bg-[#484833]'
                  }`}
                >
                  {approvedItems.buffet_menu ? '✓ Cardápio Aprovado' : 'Aprovar Cardápio do Buffet'}
                </button>
              </div>

              {/* Approval Card 2: Decoração */}
              <div className="bg-[#FAF9F6] border border-[#E5E2DA] rounded-2xl p-4 flex flex-col justify-between space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#5A5A40] text-white flex items-center justify-center">
                      <Sparkles className="w-4 h-4 text-[#C5A27D]" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-[#2D2926]">Projeto Floral & Paleta de Cores</h4>
                      <p className="text-[11px] text-[#726E64]">Paleta Marsala, Off-White e Ouro Velho</p>
                    </div>
                  </div>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${approvedItems.floral_palette ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                    {approvedItems.floral_palette ? 'Aprovado pelo Casal' : 'Aguardando Aprovação'}
                  </span>
                </div>
                <p className="text-[11px] text-[#726E64] bg-white p-2.5 rounded-xl border border-[#E5E2DA]">
                  Arranjos suspensos para o salão, túnel de luzes na entrada e gazebo florido no altar externo.
                </p>
                <button
                  onClick={() => handleToggleApproval('floral_palette')}
                  className={`w-full py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    approvedItems.floral_palette
                      ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                      : 'bg-[#5A5A40] text-white hover:bg-[#484833]'
                  }`}
                >
                  {approvedItems.floral_palette ? '✓ Projeto Floral Aprovado' : 'Aprovar Projeto Floral'}
                </button>
              </div>

              {/* Approval Card 3: DJ & Músicas */}
              <div className="bg-[#FAF9F6] border border-[#E5E2DA] rounded-2xl p-4 flex flex-col justify-between space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#5A5A40] text-white flex items-center justify-center">
                      <Music className="w-4 h-4 text-[#C5A27D]" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-[#2D2926]">Roteiro Musical & Valsa</h4>
                      <p className="text-[11px] text-[#726E64]">Músicas de Cerimônia e Entrada de Festa</p>
                    </div>
                  </div>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${approvedItems.dj_playlist ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                    {approvedItems.dj_playlist ? 'Aprovado pelo Casal' : 'Pendente'}
                  </span>
                </div>
                <p className="text-[11px] text-[#726E64] bg-white p-2.5 rounded-xl border border-[#E5E2DA]">
                  Entrada Noivo: 'A Thousand Years'. Entrada Noiva: 'Marcha Nupcial + Perfect'. Valsa: 'At Last'.
                </p>
                <button
                  onClick={() => handleToggleApproval('dj_playlist')}
                  className={`w-full py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    approvedItems.dj_playlist
                      ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                      : 'bg-[#5A5A40] text-white hover:bg-[#484833]'
                  }`}
                >
                  {approvedItems.dj_playlist ? '✓ Playlist Aprovada' : 'Aprovar Playlist'}
                </button>
              </div>

              {/* Approval Card 4: Lista de Presentes */}
              <div className="bg-[#FAF9F6] border border-[#E5E2DA] rounded-2xl p-4 flex flex-col justify-between space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#5A5A40] text-white flex items-center justify-center">
                      <Award className="w-4 h-4 text-[#C5A27D]" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-[#2D2926]">Site do Casal & Cota de Presentes</h4>
                      <p className="text-[11px] text-[#726E64]">Inclusão de cotas para a Lua de Mel</p>
                    </div>
                  </div>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${approvedItems.honeymoon_list ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                    {approvedItems.honeymoon_list ? 'Aprovado pelo Casal' : 'Pendente'}
                  </span>
                </div>
                <p className="text-[11px] text-[#726E64] bg-white p-2.5 rounded-xl border border-[#E5E2DA]">
                  14 cotas criadas (Passeio de Barco, Jantar Romântico, Spa de Casal). R$ 18.400 arrecadados.
                </p>
                <button
                  onClick={() => handleToggleApproval('honeymoon_list')}
                  className={`w-full py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    approvedItems.honeymoon_list
                      ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                      : 'bg-[#5A5A40] text-white hover:bg-[#484833]'
                  }`}
                >
                  {approvedItems.honeymoon_list ? '✓ Site & Cotas Aprovadas' : 'Aprovar Cotas'}
                </button>
              </div>

            </div>
          </div>

          {/* Couple Personal Checklist Tasks */}
          <div className="bg-white border border-[#E5E2DA] rounded-[32px] p-6 shadow-xs space-y-4">
            <div className="flex justify-between items-center border-b border-[#E5E2DA] pb-3">
              <h3 className="font-serif italic text-lg font-bold text-[#5A5A40]">
                Minha Lista Pessoal (Noiva & Noivo)
              </h3>
              <button
                onClick={() => onNavigate('checklist')}
                className="text-xs text-[#C5A27D] font-bold underline hover:text-[#5A5A40] cursor-pointer"
              >
                Ver Checklist Completo →
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {tasks
                .filter((t) => t.assignedTo === 'Noiva' || t.assignedTo === 'Noivo' || t.assignedTo === 'Cerimonial')
                .slice(0, 6)
                .map((task) => (
                  <div key={task.id} className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-[#E5E2DA] flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className={`text-xs font-bold truncate ${task.status === 'concluido' ? 'line-through text-[#8C887D]' : 'text-[#2D2926]'}`}>
                        {task.title}
                      </p>
                      <p className="text-[10px] text-[#8C887D]">
                        Responsável: <strong className="text-[#5A5A40]">{task.assignedTo}</strong> • Vencimento: {task.dueDate}
                      </p>
                    </div>
                    <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase flex-shrink-0 ${task.status === 'concluido' ? 'bg-emerald-100 text-emerald-800' : 'bg-[#F5F5F0] text-[#726E64]'}`}>
                      {task.status}
                    </span>
                  </div>
                ))}
            </div>
          </div>

        </div>
      )}

      {/* ========================================================================= */}
      {/* DASHBOARD VIEW 2: ASSESSORIA & PLANNER (EXECUTIVE COMMAND CENTER)          */}
      {/* ========================================================================= */}
      {currentRole === 'assessoria' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          
          {/* Top Hero + AI Executive Diagnosis */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            <div className="lg:col-span-5 bg-[#5A5A40] rounded-[32px] p-7 text-white flex flex-col justify-between shadow-sm relative overflow-hidden">
              <div className="space-y-3 z-10">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[#C5A27D] font-bold">
                    Painel Executivo • Assessoria
                  </span>
                  <span className="text-xs bg-white/10 px-3 py-1 rounded-full text-white/90 border border-white/10">
                    SLA do Projeto
                  </span>
                </div>

                <div className="my-2">
                  <div className="text-4xl font-serif font-bold text-white">{daysRemaining} dias</div>
                  <p className="text-xs text-white/80 font-sans mt-1">
                    {couple.brideName} & {couple.groomName} • {couple.venueName}
                  </p>
                </div>

                <div className="space-y-1 pt-2">
                  <div className="flex justify-between text-[11px] text-white/80">
                    <span>Cronograma Macro Concluído</span>
                    <strong className="text-[#C5A27D]">{taskProgressPct}%</strong>
                  </div>
                  <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                    <div className="h-full bg-[#C5A27D] rounded-full" style={{ width: `${taskProgressPct}%` }}></div>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-xs z-10">
                <span className="text-white/70">12 Fornecedores Ativos</span>
                <button
                  onClick={() => onNavigate('checklist')}
                  className="font-bold text-[#C5A27D] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>Gerenciar Cronograma</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 bg-white rounded-[32px] p-6 border border-[#E5E2DA] flex flex-col justify-between shadow-xs">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-2xl bg-[#F5F5F0] flex items-center justify-center text-[#5A5A40] border border-[#E5E2DA]">
                      <Sparkles className="w-4 h-4 text-[#C5A27D]" />
                    </div>
                    <h3 className="font-serif italic text-lg font-bold text-[#5A5A40]">
                      Diagnóstico de Risco Planner AI
                    </h3>
                  </div>
                  {onOpenQuickAI && (
                    <button
                      onClick={onOpenQuickAI}
                      className="text-xs font-bold text-[#C5A27D] hover:text-[#5A5A40] underline transition-colors cursor-pointer"
                    >
                      Auditoria Geral →
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  <div className="p-4 bg-[#F9F8F4] rounded-2xl border-l-4 border-[#C5A27D] space-y-1">
                    <p className="text-[10px] uppercase tracking-wider font-bold text-[#5A5A40]">Aviso de Vencimentos</p>
                    <p className="text-xs leading-relaxed text-[#726E64]">
                      "2 fornecedores possuem parcelas a vencer nos próximos 15 dias (Buffet e Decoração). Total: R$ 22.500."
                    </p>
                  </div>

                  <div className="p-4 bg-[#F9F8F4] rounded-2xl border-l-4 border-[#5A5A40] space-y-1">
                    <p className="text-[10px] uppercase tracking-wider font-bold text-[#5A5A40]">SLA de RSVP & Mapeamento</p>
                    <p className="text-xs leading-relaxed text-[#726E64]">
                      "78% das confirmações concluídas. É recomendado acionar o disparo de lembrete WhatsApp para os 38 pendentes."
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-[#E5E2DA] flex items-center justify-between text-xs">
                <span className="text-[#8C887D]">Auditoria em tempo real via Gemini AI</span>
                <button
                  onClick={() => onNavigate('ai_planner')}
                  className="text-xs font-bold text-[#5A5A40] hover:text-[#C5A27D] flex items-center gap-1 cursor-pointer"
                >
                  <span>Abrir Assistente Inteligente</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

          </div>

          {/* Planner KPIs Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            <button
              onClick={() => onNavigate('financial')}
              className="bg-white border border-[#E5E2DA] rounded-[24px] p-5 flex flex-col justify-center shadow-2xs hover:border-[#C5A27D] transition-all text-left cursor-pointer group"
            >
              <span className="text-[10px] uppercase tracking-widest text-[#A39F94] font-bold mb-1.5 flex items-center justify-between">
                <span>Orçamento Alocado</span>
                <DollarSign className="w-3.5 h-3.5 text-[#5A5A40] group-hover:text-[#C5A27D]" />
              </span>
              <div className="text-2xl font-serif text-[#5A5A40] font-bold">
                R$ {totalSpent.toLocaleString('pt-BR')}
              </div>
              <p className="text-[10px] text-[#A39F94] mt-2">
                Margem disponível: R$ {Math.max(0, (couple.totalBudget || 160000) - totalSpent).toLocaleString('pt-BR')}
              </p>
            </button>

            <button
              onClick={() => onNavigate('checklist')}
              className="bg-white border border-[#E5E2DA] rounded-[24px] p-5 flex flex-col justify-center shadow-2xs hover:border-[#C5A27D] transition-all text-left cursor-pointer group"
            >
              <span className="text-[10px] uppercase tracking-widest text-[#A39F94] font-bold mb-1.5 flex items-center justify-between">
                <span>Conclusão de Tarefas</span>
                <CheckSquare className="w-3.5 h-3.5 text-[#5A5A40] group-hover:text-[#C5A27D]" />
              </span>
              <div className="text-2xl font-serif text-[#5A5A40] font-bold">
                {completedTasks} / {tasks.length}
              </div>
              <p className="text-[10px] text-[#A39F94] mt-2">
                {taskProgressPct}% do cronograma entregue dentro do prazo.
              </p>
            </button>

            <button
              onClick={() => onNavigate('guests')}
              className="bg-white border border-[#E5E2DA] rounded-[24px] p-5 flex flex-col justify-center shadow-2xs hover:border-[#C5A27D] transition-all text-left cursor-pointer group"
            >
              <span className="text-[10px] uppercase tracking-widest text-[#A39F94] font-bold mb-1.5 flex items-center justify-between">
                <span>Adesão do RSVP</span>
                <Users className="w-3.5 h-3.5 text-[#5A5A40] group-hover:text-[#C5A27D]" />
              </span>
              <div className="text-2xl font-serif text-[#5A5A40] font-bold">
                {confirmedCount} convidados
              </div>
              <p className="text-[10px] text-[#8C887D] mt-2">
                Capacidade do salão: {couple.guestCount} lugares.
              </p>
            </button>

            <button
              onClick={() => onNavigate('suppliers')}
              className="bg-white border border-[#E5E2DA] rounded-[24px] p-5 flex flex-col justify-center shadow-2xs hover:border-[#C5A27D] transition-all text-left cursor-pointer group"
            >
              <span className="text-[10px] uppercase tracking-widest text-[#A39F94] font-bold mb-1.5 flex items-center justify-between">
                <span>Rede de Fornecedores</span>
                <Building className="w-3.5 h-3.5 text-[#5A5A40] group-hover:text-[#C5A27D]" />
              </span>
              <div className="text-2xl font-serif text-[#5A5A40] font-bold">
                {contractedSuppliers} de {suppliers.length}
              </div>
              <p className="text-[10px] text-[#8C887D] mt-2">
                Contratos validados com assinatura.
              </p>
            </button>

          </div>

          {/* Recharts BarChart Visualization */}
          <div className="bg-white border border-[#E5E2DA] rounded-[32px] p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E5E2DA] pb-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5F5F0] text-[#5A5A40] text-xs font-bold mb-1 border border-[#E5E2DA]">
                  <TrendingUp className="w-3.5 h-3.5 text-[#C5A27D]" />
                  <span>Análise Financeira Executiva • Recharts</span>
                </div>
                <h3 className="font-serif italic text-lg font-bold text-[#5A5A40]">
                  Comparativo Orçamento Previsto vs. Realizado por Categoria
                </h3>
              </div>

              <div className="flex items-center gap-2 bg-[#F5F5F0] p-1 rounded-full border border-[#E5E2DA]">
                <button
                  onClick={() => setChartViewMode('category')}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    chartViewMode === 'category'
                      ? 'bg-[#5A5A40] text-white shadow-2xs'
                      : 'text-[#726E64] hover:text-[#2D2926]'
                  }`}
                >
                  Por Categoria
                </button>
                <button
                  onClick={() => setChartViewMode('overview')}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    chartViewMode === 'overview'
                      ? 'bg-[#5A5A40] text-white shadow-2xs'
                      : 'text-[#726E64] hover:text-[#2D2926]'
                  }`}
                >
                  Consolidado
                </button>
              </div>
            </div>

            <div className="h-[300px] w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                {chartViewMode === 'category' ? (
                  <BarChart data={categoryChartData} margin={{ top: 10, right: 10, left: 0, bottom: 25 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E2DA" />
                    <XAxis
                      dataKey="category"
                      tick={{ fill: '#726E64', fontSize: 11, fontWeight: 500 }}
                      axisLine={{ stroke: '#E5E2DA' }}
                      tickLine={false}
                      interval={0}
                    />
                    <YAxis
                      tick={{ fill: '#726E64', fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(val) => `R$ ${(val / 1000).toFixed(0)}k`}
                    />
                    <Tooltip
                      content={({ active, payload, label }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="bg-[#2D2926] text-white p-3 rounded-2xl text-xs shadow-xl border border-[#5A5A40] space-y-1">
                              <p className="font-bold text-[#C5A27D] border-b border-white/10 pb-1 mb-1">{label}</p>
                              {payload.map((entry: any, index: number) => (
                                <div key={`tooltip-${index}`} className="flex items-center justify-between gap-4 text-[11px]">
                                  <span>{entry.name}:</span>
                                  <span className="font-mono font-bold">R$ {Number(entry.value).toLocaleString('pt-BR')}</span>
                                </div>
                              ))}
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Legend verticalAlign="top" align="right" wrapperStyle={{ fontSize: '11px', paddingBottom: '10px' }} />
                    <Bar dataKey="Previsto" fill="#E5E2DA" radius={[6, 6, 0, 0]} name="Previsto" />
                    <Bar dataKey="Realizado" fill="#C5A27D" radius={[6, 6, 0, 0]} name="Contratado" />
                    <Bar dataKey="Quitado" fill="#5A5A40" radius={[6, 6, 0, 0]} name="Quitado" />
                  </BarChart>
                ) : (
                  <BarChart data={overviewChartData} layout="vertical" margin={{ top: 10, right: 30, left: 40, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E2DA" />
                    <XAxis type="number" tick={{ fill: '#726E64', fontSize: 10 }} tickFormatter={(val) => `R$ ${(val / 1000).toFixed(0)}k`} />
                    <YAxis type="category" dataKey="name" tick={{ fill: '#5A5A40', fontSize: 11, fontWeight: 600 }} width={130} />
                    <Tooltip formatter={(value: any) => [`R$ ${Number(value).toLocaleString('pt-BR')}`, 'Valor']} />
                    <Bar dataKey="Valor" radius={[0, 8, 8, 0]} barSize={24}>
                      {overviewChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>

          {/* Matrix of Pending Items & Risk Alerts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            <div className="bg-white border border-[#E5E2DA] rounded-[32px] p-6 space-y-4">
              <div className="flex justify-between items-center border-b border-[#E5E2DA] pb-3">
                <h3 className="font-serif italic text-base font-bold text-[#5A5A40]">
                  Pendências Críticas da Assessoria
                </h3>
                <span className="text-[10px] bg-rose-100 text-rose-800 font-bold px-2.5 py-0.5 rounded-full">
                  3 Ações Recomendadas
                </span>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-2xl bg-[#FAF9F6] border border-[#E5E2DA] flex items-center justify-between">
                  <div>
                    <p className="font-bold text-[#2D2926]">Contrato de Filmagem sem Anexo</p>
                    <p className="text-[11px] text-[#8C887D]">Fornecedor: CineWedding • Faltam cláusulas de drone</p>
                  </div>
                  <button onClick={() => onNavigate('suppliers')} className="text-[11px] text-[#C5A27D] font-bold underline">
                    Resolver
                  </button>
                </div>

                <div className="p-3 rounded-2xl bg-[#FAF9F6] border border-[#E5E2DA] flex items-center justify-between">
                  <div>
                    <p className="font-bold text-[#2D2926]">Disparo de Lembretes de RSVP</p>
                    <p className="text-[11px] text-[#8C887D]">38 convidados pendentes há mais de 10 dias</p>
                  </div>
                  <button onClick={() => onNavigate('guests')} className="text-[11px] text-[#C5A27D] font-bold underline">
                    Disparar
                  </button>
                </div>

                <div className="p-3 rounded-2xl bg-[#FAF9F6] border border-[#E5E2DA] flex items-center justify-between">
                  <div>
                    <p className="font-bold text-[#2D2926]">Alocação da Mesa dos Padrinhos</p>
                    <p className="text-[11px] text-[#8C887D]">Mesa 4 excede a capacidade em 2 lugares</p>
                  </div>
                  <button onClick={() => onNavigate('guests')} className="text-[11px] text-[#C5A27D] font-bold underline">
                    Ajustar
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-[#FAF9F6] border border-[#E5E2DA] rounded-[32px] p-6 space-y-4">
              <div className="flex justify-between items-center border-b border-[#E5E2DA] pb-3">
                <h3 className="font-serif italic text-base font-bold text-[#5A5A40]">
                  Pipeline do CRM de Fornecedores
                </h3>
                <button onClick={() => onNavigate('suppliers')} className="text-xs text-[#C5A27D] font-bold underline">
                  Abrir CRM →
                </button>
              </div>

              <div className="space-y-2.5">
                {suppliers.slice(0, 4).map((sup) => (
                  <div key={sup.id} className="p-3 rounded-2xl bg-white border border-[#E5E2DA] flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-[#2D2926]">{sup.name}</p>
                      <p className="text-[10px] text-[#8C887D]">{sup.category} • {sup.contactPerson}</p>
                    </div>
                    <span className="font-mono font-bold text-[#5A5A40]">
                      R$ {sup.contractValue.toLocaleString('pt-BR')}
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>
      )}

      {/* ========================================================================= */}
      {/* DASHBOARD VIEW 3: FORNECEDOR (PARTNER PORTAL & DELIVERABLES)               */}
      {/* ========================================================================= */}
      {currentRole === 'fornecedor' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          
          {/* Supplier Selector Header Bar */}
          <div className="bg-white border border-[#E5E2DA] rounded-[28px] p-5 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#C5A27D] block">
                Portal do Parceiro Contratado
              </span>
              <h2 className="font-serif italic text-xl font-bold text-[#5A5A40]">
                Ficha Técnica & Entregáveis de Serviço
              </h2>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-xs font-bold text-[#726E64] flex-shrink-0">Selecione o Fornecedor:</span>
              <select
                value={selectedSupplierId}
                onChange={(e) => setSelectedSupplierId(e.target.value)}
                className="w-full sm:w-auto text-xs font-bold px-3 py-2 rounded-xl border border-[#E5E2DA] bg-[#F5F5F0] text-[#2D2926] cursor-pointer"
              >
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.category}: {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Detailed Supplier Spec Card */}
          {selectedSupplier && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Column: Supplier Profile & Financials */}
              <div className="lg:col-span-5 space-y-4">
                
                <div className="bg-white border border-[#E5E2DA] rounded-[32px] p-6 space-y-4">
                  <div className="flex items-center justify-between border-b border-[#E5E2DA] pb-3">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-[#A39F94] tracking-wider block">Empresa Contratada</span>
                      <h3 className="font-serif italic text-xl font-bold text-[#5A5A40]">{selectedSupplier.name}</h3>
                      <p className="text-xs text-[#C5A27D] font-bold">{selectedSupplier.category}</p>
                    </div>
                    <span className="text-xs bg-[#F5F5F0] text-[#5A5A40] font-bold px-3 py-1 rounded-full border border-[#E5E2DA]">
                      ★ {selectedSupplier.rating}.0
                    </span>
                  </div>

                  <div className="space-y-2 text-xs text-[#726E64]">
                    <div className="flex items-center justify-between">
                      <span>Contato Responsável:</span>
                      <strong className="text-[#2D2926]">{selectedSupplier.contactPerson}</strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Telefone / WhatsApp:</span>
                      <strong className="text-[#2D2926]">{selectedSupplier.phone}</strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>E-mail Corporativo:</span>
                      <strong className="text-[#2D2926]">{selectedSupplier.email}</strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>CNPJ Registrado:</span>
                      <strong className="text-[#2D2926]">{selectedSupplier.cnpj || '12.345.678/0001-90'}</strong>
                    </div>
                  </div>

                  <div className="bg-[#FAF9F6] border border-[#E5E2DA] p-4 rounded-2xl space-y-2">
                    <span className="text-[10px] uppercase font-bold text-[#A39F94] block">Balanço do Contrato</span>
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs text-[#726E64]">Valor Total:</span>
                      <span className="font-serif font-bold text-lg text-[#5A5A40]">R$ {selectedSupplier.contractValue.toLocaleString('pt-BR')}</span>
                    </div>
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs text-[#726E64]">Já Recebido:</span>
                      <span className="font-serif font-bold text-sm text-emerald-800">R$ {selectedSupplier.paidValue.toLocaleString('pt-BR')}</span>
                    </div>
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs text-[#726E64]">Saldo Pendente:</span>
                      <span className="font-serif font-bold text-sm text-[#C5A27D]">R$ {(selectedSupplier.contractValue - selectedSupplier.paidValue).toLocaleString('pt-BR')}</span>
                    </div>
                  </div>
                </div>

                {/* Technical Documents Box */}
                <div className="bg-[#F5F5F0] border border-[#E5E2DA] rounded-[28px] p-5 space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#5A5A40] flex items-center gap-1.5">
                    <FileCheck className="w-4 h-4 text-[#C5A27D]" />
                    Documentos e Anexos Técnicos
                  </h4>
                  <div className="space-y-2 text-xs">
                    <div className="bg-white p-3 rounded-xl border border-[#E5E2DA] flex items-center justify-between">
                      <span>Contrato de Prestação de Serviços (PDF)</span>
                      <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">Assinado</span>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-[#E5E2DA] flex items-center justify-between">
                      <span>Rider Técnico & Planta Baixa</span>
                      <span className="text-[10px] font-bold text-[#5A5A40] bg-[#F5F5F0] px-2 py-0.5 rounded-full">Validado</span>
                    </div>
                  </div>
                </div>

              </div>

              {/* Right Column: Technical Deliverables & Load-in Timeline */}
              <div className="lg:col-span-7 space-y-4">
                
                {/* Deliverables Specs */}
                <div className="bg-white border border-[#E5E2DA] rounded-[32px] p-6 space-y-4">
                  <div className="border-b border-[#E5E2DA] pb-3">
                    <span className="text-[10px] font-bold uppercase text-[#C5A27D] tracking-wider block">Especificações de Serviço</span>
                    <h3 className="font-serif italic text-lg font-bold text-[#5A5A40]">Entregáveis e Cláusulas Operacionais</h3>
                  </div>

                  <div className="space-y-3 text-xs text-[#726E64]">
                    <div className="p-3.5 bg-[#FAF9F6] border border-[#E5E2DA] rounded-2xl space-y-1">
                      <strong className="text-[#2D2926] font-bold block">1. Escopo de Atendimento e Equipe no Local:</strong>
                      <p>
                        Fornecimento de serviços completos para até 180 convidados com equipe especializada uniformizada, coordenação de montagem e suporte durante todo o evento.
                      </p>
                    </div>

                    <div className="p-3.5 bg-[#FAF9F6] border border-[#E5E2DA] rounded-2xl space-y-1">
                      <strong className="text-[#2D2926] font-bold block">2. Horários e Tolerâncias de Montagem:</strong>
                      <p>
                        Abertura do espaço para carga/descarga a partir das 08:00h do Dia D. Testes operacionais concluídos impreterivelmente até as 16:00h.
                      </p>
                    </div>

                    <div className="p-3.5 bg-[#FAF9F6] border border-[#E5E2DA] rounded-2xl space-y-1">
                      <strong className="text-[#2D2926] font-bold block">3. Requisitos de Infraestrutura Exigidos:</strong>
                      <p>
                        Rede elétrica estabilizada 220V dedicada, acesso a ponto de água potável, espaço para vestiário/alimentação da equipe de staff.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Technical Load-in Schedule */}
                <div className="bg-white border border-[#E5E2DA] rounded-[32px] p-6 space-y-4">
                  <div className="border-b border-[#E5E2DA] pb-3 flex justify-between items-center">
                    <h3 className="font-serif italic text-lg font-bold text-[#5A5A40]">Cronograma Técnico do Dia D (Load-in)</h3>
                    <span className="text-xs bg-[#F5F5F0] text-[#5A5A40] font-bold px-3 py-1 rounded-full border border-[#E5E2DA]">
                      Horário Oficial
                    </span>
                  </div>

                  <div className="space-y-2.5 text-xs">
                    <div className="p-3 bg-[#FAF9F6] border border-[#E5E2DA] rounded-2xl flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-bold text-[#5A5A40] bg-white px-2.5 py-1 rounded-lg border border-[#E5E2DA]">08:00</span>
                        <span>Chegada do caminhão e descarga de equipamentos/mobiliário</span>
                      </div>
                      <span className="text-[10px] text-emerald-800 font-bold bg-emerald-100 px-2 py-0.5 rounded-full">Confirmado</span>
                    </div>

                    <div className="p-3 bg-[#FAF9F6] border border-[#E5E2DA] rounded-2xl flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-bold text-[#5A5A40] bg-white px-2.5 py-1 rounded-lg border border-[#E5E2DA]">14:00</span>
                        <span>Passagem de cabo, testes elétricos e alinhamento decorativo</span>
                      </div>
                      <span className="text-[10px] text-[#5A5A40] font-bold bg-[#F5F5F0] px-2 py-0.5 rounded-full">Agendado</span>
                    </div>

                    <div className="p-3 bg-[#FAF9F6] border border-[#E5E2DA] rounded-2xl flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-bold text-[#5A5A40] bg-white px-2.5 py-1 rounded-lg border border-[#E5E2DA]">16:00</span>
                        <span>Passagem de som final & Reunião de briefing com Cerimonial</span>
                      </div>
                      <span className="text-[10px] text-[#5A5A40] font-bold bg-[#F5F5F0] px-2 py-0.5 rounded-full">Agendado</span>
                    </div>

                    <div className="p-3 bg-[#FAF9F6] border border-[#E5E2DA] rounded-2xl flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-bold text-[#5A5A40] bg-white px-2.5 py-1 rounded-lg border border-[#E5E2DA]">03:30</span>
                        <span>Desmontagem (Load-out) e liberação do salão do evento</span>
                      </div>
                      <span className="text-[10px] text-[#726E64] font-bold">Previsto</span>
                    </div>
                  </div>
                </div>

              </div>

            </div>
          )}

        </div>
      )}

      {/* ========================================================================= */}
      {/* DASHBOARD VIEW 4: DIA D OPERAÇÃO (LIVE EVENT SITUATION ROOM)               */}
      {/* ========================================================================= */}
      {currentRole === 'operacao' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          
          {/* Realtime Status Banner & Clock */}
          <div className="bg-[#2D2926] text-white rounded-[32px] p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-lg border border-[#5A5A40] relative overflow-hidden">
            <div className="space-y-2 text-center md:text-left z-10">
              <div className="inline-flex items-center gap-2 bg-rose-500/20 text-rose-300 px-3 py-1 rounded-full text-xs font-bold border border-rose-500/30">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
                <span>SALA DE SITUAÇÃO AO VIVO • EVENTO EM ANDAMENTO</span>
              </div>
              <h2 className="font-serif italic text-2xl sm:text-3xl font-bold text-white">
                Operação Dia D • {couple.brideName} & {couple.groomName}
              </h2>
              <p className="text-xs text-white/80 font-mono">
                Local: {couple.venueName} • Cerimônia: {couple.ceremonyType} • Recepção Ativa
              </p>
            </div>

            <div className="flex items-center gap-4 bg-white/10 border border-white/20 p-4 rounded-2xl flex-shrink-0 z-10">
              <div className="text-right">
                <span className="text-[10px] uppercase tracking-widest text-[#C5A27D] font-bold block">Próximo Marco</span>
                <span className="text-sm font-bold text-white">17:15 - Entrada dos Padrinhos</span>
              </div>
              <button
                onClick={() => setShowIncidentModal(true)}
                className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-md transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <AlertTriangle className="w-4 h-4" />
                <span>Registrar Ocorrência</span>
              </button>
            </div>
          </div>

          {/* Quick Operational Counters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            <div className="bg-white border border-[#E5E2DA] rounded-[24px] p-5 space-y-1">
              <span className="text-[10px] font-bold uppercase text-[#8C887D] tracking-wider block">Presença no Salão</span>
              <div className="text-2xl font-serif font-bold text-[#5A5A40]">
                {confirmedCount} <span className="text-xs text-[#8C887D] font-sans font-normal">presentes</span>
              </div>
              <p className="text-[11px] text-[#726E64]">Check-in de entrada via QR Code ativo.</p>
            </div>

            <div className="bg-white border border-[#E5E2DA] rounded-[24px] p-5 space-y-1">
              <span className="text-[10px] font-bold uppercase text-[#8C887D] tracking-wider block">Logística de Carga</span>
              <div className="text-2xl font-serif font-bold text-[#5A5A40]">
                {inventory.filter((i) => i.status === 'entregue' || i.status === 'verificado').length} / {inventory.length}
              </div>
              <p className="text-[11px] text-[#726E64]">Itens de infraestrutura conferidos.</p>
            </div>

            <div className="bg-white border border-[#E5E2DA] rounded-[24px] p-5 space-y-1">
              <span className="text-[10px] font-bold uppercase text-[#8C887D] tracking-wider block">Etapas do Roteiro</span>
              <div className="text-2xl font-serif font-bold text-[#5A5A40]">
                {timeline.filter((t) => t.status === 'concluido').length} / {timeline.length}
              </div>
              <p className="text-[11px] text-[#726E64]">Marcos do minuto a minuto concluídos.</p>
            </div>

            <div className="bg-white border border-[#E5E2DA] rounded-[24px] p-5 space-y-1">
              <span className="text-[10px] font-bold uppercase text-[#8C887D] tracking-wider block">Ocorrências Logadas</span>
              <div className="text-2xl font-serif font-bold text-amber-700">
                {occurrences.length} registros
              </div>
              <p className="text-[11px] text-[#726E64]">Avisos e tratativas de campo.</p>
            </div>

          </div>

          {/* Minute by Minute Control Panel */}
          <div className="bg-white border border-[#E5E2DA] rounded-[32px] p-6 shadow-xs space-y-4">
            <div className="flex justify-between items-center border-b border-[#E5E2DA] pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase text-[#C5A27D] tracking-wider block">Cronograma em Tempo Real</span>
                <h3 className="font-serif italic text-lg font-bold text-[#5A5A40]">Monitor Minuto a Minuto da Cerimônia e Festa</h3>
              </div>
              <button onClick={() => onNavigate('timeline')} className="text-xs text-[#C5A27D] font-bold underline">
                Ver Roteiro Detalhado →
              </button>
            </div>

            <div className="space-y-3">
              {timeline.slice(0, 5).map((item) => (
                <div key={item.id} className="p-3.5 bg-[#FAF9F6] border border-[#E5E2DA] rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-[#5A5A40] bg-white px-3 py-1.5 rounded-xl border border-[#E5E2DA] text-sm">
                      {item.time}
                    </span>
                    <div>
                      <p className="font-bold text-[#2D2926] text-sm">{item.title}</p>
                      <p className="text-[11px] text-[#8C887D]">{item.location} • Responsável: <strong className="text-[#5A5A40]">{item.responsible}</strong></p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase ${
                      item.status === 'concluido'
                        ? 'bg-emerald-100 text-emerald-800'
                        : item.status === 'em_execucao'
                        ? 'bg-amber-100 text-amber-800 animate-pulse'
                        : 'bg-[#F5F5F0] text-[#726E64]'
                    }`}>
                      {item.status}
                    </span>

                    {onUpdateTimelineItemStatus && (
                      <select
                        value={item.status}
                        onChange={(e) => onUpdateTimelineItemStatus(item.id, e.target.value as any)}
                        className="text-[11px] font-bold p-1 rounded-xl border border-[#E5E2DA] bg-white text-[#2D2926] cursor-pointer"
                      >
                        <option value="pendente">Pendente</option>
                        <option value="em_execucao">Em Execução</option>
                        <option value="concluido">Concluído</option>
                        <option value="atrasado">Atrasado</option>
                      </select>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Incidents Log Table */}
          <div className="bg-white border border-[#E5E2DA] rounded-[32px] p-6 shadow-xs space-y-4">
            <div className="flex justify-between items-center border-b border-[#E5E2DA] pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase text-[#C5A27D] tracking-wider block">Ocorrências do Evento</span>
                <h3 className="font-serif italic text-lg font-bold text-[#5A5A40]">Registro de Imprevistos e Resoluções em Campo</h3>
              </div>
              <button
                onClick={() => setShowIncidentModal(true)}
                className="bg-[#5A5A40] text-white text-xs font-bold px-3 py-1.5 rounded-xl cursor-pointer"
              >
                + Nova Ocorrência
              </button>
            </div>

            <div className="space-y-2.5">
              {occurrences.length === 0 ? (
                <p className="text-xs text-[#8C887D] italic text-center py-4">Nenhuma ocorrência registrada até o momento.</p>
              ) : (
                occurrences.map((occ) => (
                  <div key={occ.id} className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-[#E5E2DA] flex items-center justify-between text-xs gap-3">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-[#8C887D]">{occ.timestamp}</span>
                        <span className="font-bold text-[#2D2926]">{occ.category}</span>
                        <span className={`text-[9px] px-2 py-0.2 rounded-full font-bold uppercase ${
                          occ.severity === 'alta' || occ.severity === 'critica'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {occ.severity}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#726E64]">{occ.description}</p>
                    </div>
                    <span className="text-[10px] text-[#8C887D] font-bold flex-shrink-0">
                      Por: {occ.reporter}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      )}

      {/* Incident Modal */}
      {showIncidentModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E5E2DA] rounded-[32px] p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-[#E5E2DA] pb-3">
              <h3 className="font-serif italic text-lg font-bold text-[#5A5A40]">Registrar Ocorrência no Dia D</h3>
              <button onClick={() => setShowIncidentModal(false)} className="text-xs font-bold text-[#726E64]">✕</button>
            </div>

            <form onSubmit={handleCreateIncident} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-[#2D2926] block mb-1">Categoria:</label>
                <select
                  value={newIncidentCategory}
                  onChange={(e) => setNewIncidentCategory(e.target.value as any)}
                  className="w-full p-2.5 rounded-xl border border-[#E5E2DA] bg-[#F5F5F0] font-medium text-[#2D2926]"
                >
                  <option value="Clima">Clima / Tempo</option>
                  <option value="Atraso">Atraso de Cronograma</option>
                  <option value="Quebra/Avaria">Quebra / Avaria</option>
                  <option value="Logística">Logística / Carga</option>
                  <option value="Conflito">Conflito / Convidado</option>
                  <option value="Outro">Outro</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-[#2D2926] block mb-1">Severidade:</label>
                <select
                  value={newIncidentSeverity}
                  onChange={(e) => setNewIncidentSeverity(e.target.value as any)}
                  className="w-full p-2.5 rounded-xl border border-[#E5E2DA] bg-[#F5F5F0] font-medium text-[#2D2926]"
                >
                  <option value="baixa">Baixa</option>
                  <option value="media">Média</option>
                  <option value="alta">Alta</option>
                  <option value="critica">Crítica</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-[#2D2926] block mb-1">Descrição do Imprevisto:</label>
                <textarea
                  value={newIncidentDesc}
                  onChange={(e) => setNewIncidentDesc(e.target.value)}
                  placeholder="Ex: Leve chuva na área externa. Acionado o plano B para tenda interna..."
                  rows={3}
                  className="w-full p-2.5 rounded-xl border border-[#E5E2DA] bg-[#F5F5F0] font-medium text-[#2D2926]"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowIncidentModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-[#726E64] hover:bg-[#F5F5F0]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-[#5A5A40] text-white hover:bg-[#484833]"
                >
                  Salvar Ocorrência
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* FOOTER SYSTEM STATUS BAR */}
      <div className="h-12 flex flex-col sm:flex-row items-center justify-between px-6 bg-white border border-[#E5E2DA] rounded-full gap-2 sm:gap-0 shadow-2xs">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-[#5A5A40]">
            <span className="w-2 h-2 rounded-full bg-emerald-600"></span> WeddingOS Ativo
          </span>
          <span className="h-4 w-px bg-[#E5E2DA]"></span>
          <span className="text-[10px] text-[#A39F94]">
            Modo Atual: <strong className="text-[#5A5A40] uppercase">{currentRole}</strong> • Sincronizado
          </span>
        </div>
        <div className="flex items-center gap-6">
          <button
            onClick={() => onNavigate('digital_twin')}
            className="text-[10px] font-bold uppercase tracking-widest text-[#C5A27D] hover:text-[#5A5A40] cursor-pointer"
          >
            Exportar Dossiê
          </button>
          <button
            onClick={() => onNavigate('onboarding')}
            className="text-[10px] font-bold uppercase tracking-widest text-[#5A5A40] hover:text-[#C5A27D] cursor-pointer"
          >
            Editar Perfil
          </button>
        </div>
      </div>

    </div>
  );
};
