import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import {
  CheckSquare,
  Plus,
  Search,
  Filter,
  Calendar,
  User,
  Trash2,
  Check,
  Trophy,
  Sparkles
} from 'lucide-react';
import { TaskItem, TaskTimeframe } from '../../types';

interface ChecklistViewProps {
  tasks: TaskItem[];
  weddingDate?: string;
  coupleNames?: string;
  onToggleTaskStatus: (taskId: string) => void;
  onAddTask: (newTask: TaskItem) => void;
  onDeleteTask: (taskId: string) => void;
}

export const ChecklistView: React.FC<ChecklistViewProps> = ({
  tasks,
  weddingDate,
  coupleNames,
  onToggleTaskStatus,
  onAddTask,
  onDeleteTask,
}) => {
  const [selectedTimeframe, setSelectedTimeframe] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);

  // AI Suggestions state
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<{
    daysRemaining: number;
    monthsRemaining: number;
    aiExplanation: string;
    suggestions: Array<{
      title: string;
      category: string;
      timeframe: TaskTimeframe;
      priority: 'alta' | 'media' | 'baixa';
      assignedTo: string;
      reasoning: string;
    }>;
  } | null>(null);

  // New task form state
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Geral');
  const [newTimeframe, setNewTimeframe] = useState<TaskTimeframe>('12_months');
  const [newAssignedTo, setNewAssignedTo] = useState('Noiva');
  const [newDueDate, setNewDueDate] = useState('2026-06-30');
  const [newPriority, setNewPriority] = useState<'alta' | 'media' | 'baixa'>('media');

  const handleSuggestWithAI = async () => {
    setIsSuggesting(true);
    try {
      const res = await fetch('/api/ai/suggest-tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          weddingDate: weddingDate || '2030-11-13',
          brideName: coupleNames || 'Sofia & Gabriel',
        }),
      });
      const data = await res.json();
      setAiSuggestions(data);
      setShowAiModal(true);
    } catch (err) {
      console.error('Erro ao buscar sugestões de IA:', err);
    } finally {
      setIsSuggesting(false);
    }
  };

  const timeframeLabels: { key: string; label: string }[] = [
    { key: 'all', label: 'Todas as Fases' },
    { key: '24_months', label: '24 Meses' },
    { key: '18_months', label: '18 Meses' },
    { key: '12_months', label: '12 Meses' },
    { key: '10_months', label: '10 Meses' },
    { key: '8_months', label: '8 Meses' },
    { key: '6_months', label: '6 Meses' },
    { key: '4_months', label: '4 Meses' },
    { key: '3_months', label: '3 Meses' },
    { key: '2_months', label: '2 Meses' },
    { key: '30_days', label: '30 Dias' },
    { key: '15_days', label: '15 Dias' },
    { key: '7_days', label: '7 Dias' },
    { key: '48_hours', label: '48 Horas' },
    { key: '24_hours', label: '24 Horas' },
    { key: 'wedding_day', label: 'Dia do Evento' },
    { key: 'post_wedding', label: 'Pós-Evento' },
  ];

  const filteredTasks = tasks.filter((task) => {
    const matchesTimeframe =
      selectedTimeframe === 'all' || task.timeframe === selectedTimeframe;
    const matchesQuery =
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.assignedTo.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === 'all' || task.status === statusFilter;
    return matchesTimeframe && matchesQuery && matchesStatus;
  });

  const totalTasks = filteredTasks.length;
  const completedTasks = filteredTasks.filter((t) => t.status === 'concluido').length;
  const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const handleToggleTask = (task: TaskItem) => {
    const isDone = task.status === 'concluido';
    if (!isDone) {
      // Trigger celebration confetti
      confetti({
        particleCount: 45,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#C5A27D', '#5A5A40', '#D4AF37', '#FAF9F6'],
      });
    }
    onToggleTaskStatus(task.id);
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newTask: TaskItem = {
      id: `task-${Date.now()}`,
      title: newTitle,
      category: newCategory,
      timeframe: newTimeframe,
      assignedTo: newAssignedTo,
      dueDate: newDueDate,
      priority: newPriority,
      status: 'pendente',
    };

    onAddTask(newTask);
    setNewTitle('');
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white p-6 rounded-[32px] border border-[#E5E2DA] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5F5F0] text-[#5A5A40] text-xs font-bold mb-2 border border-[#E5E2DA]">
            <CheckSquare className="w-3.5 h-3.5 text-[#C5A27D]" />
            <span>Checklist & Prazos • Casamento 24M</span>
          </div>
          <h2 className="text-xl font-serif italic font-bold text-[#5A5A40]">
            Matriz de Planejamento e Tarefas
          </h2>
          <p className="text-xs text-[#726E64] mt-1">
            Controle prazos, responsáveis, prioridades e acompanhamento em tempo real.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleSuggestWithAI}
            disabled={isSuggesting}
            className="flex items-center gap-2 bg-[#F9F8F4] hover:bg-[#F5F5F0] text-[#C5A27D] font-bold text-xs px-4 py-2.5 rounded-full border border-[#C5A27D]/40 shadow-2xs transition-all cursor-pointer disabled:opacity-50"
          >
            <Sparkles className={`w-4 h-4 text-[#C5A27D] ${isSuggesting ? 'animate-spin' : ''}`} />
            <span>{isSuggesting ? 'Analisando data...' : 'Sugerir com IA'}</span>
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 bg-[#5A5A40] hover:bg-[#484833] text-white font-medium text-xs px-4 py-2.5 rounded-full shadow-2xs transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#C5A27D]" />
            <span>Nova Tarefa</span>
          </button>
        </div>
      </div>

      {/* Progress Header Bar */}
      <div className="bg-white p-4.5 rounded-[24px] border border-[#E5E2DA] shadow-xs space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-[#5A5A40] flex items-center gap-1.5">
            <Trophy className="w-4 h-4 text-[#C5A27D]" />
            <span>Progresso da Fase Selecionada</span>
          </span>
          <span className="font-mono font-bold text-[#C5A27D]">
            {completedTasks} de {totalTasks} concluídas ({progressPercent}%)
          </span>
        </div>
        <div className="w-full bg-[#F5F5F0] h-3 rounded-full overflow-hidden border border-[#E5E2DA]">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="bg-gradient-to-r from-[#5A5A40] to-[#C5A27D] h-full rounded-full"
          />
        </div>
      </div>

      {/* Timeframe Scrollable Bar */}
      <div className="bg-white p-3 rounded-[24px] border border-[#E5E2DA] shadow-xs overflow-x-auto scrollbar-none">
        <div className="flex items-center gap-1.5 min-w-max">
          {timeframeLabels.map((tf) => (
            <button
              key={tf.key}
              onClick={() => setSelectedTimeframe(tf.key)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                selectedTimeframe === tf.key
                  ? 'bg-[#5A5A40] text-white font-semibold shadow-2xs'
                  : 'bg-[#F5F5F0] hover:bg-[#F9F8F4] text-[#726E64]'
              }`}
            >
              {tf.label}
            </button>
          ))}
        </div>
      </div>

      {/* Search & Status Filters */}
      <div className="bg-white p-4 rounded-[24px] border border-[#E5E2DA] shadow-xs flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-[#A39F94] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por título, categoria ou responsável..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs pl-9 pr-4 py-2.5 rounded-full bg-[#F5F5F0] border-none text-[#2D2926] focus:outline-none focus:ring-1 focus:ring-[#C5A27D]"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-[#A39F94]" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs px-3.5 py-2.5 rounded-full bg-[#F5F5F0] border-none text-[#2D2926] focus:outline-none focus:ring-1 focus:ring-[#C5A27D] cursor-pointer"
          >
            <option value="all">Todos os Status</option>
            <option value="pendente">Pendentes</option>
            <option value="em_andamento">Em Andamento</option>
            <option value="concluido">Concluídos</option>
          </select>
        </div>
      </div>

      {/* Task List Table/Cards with Framer Motion */}
      <div className="bg-white rounded-[32px] border border-[#E5E2DA] shadow-xs overflow-hidden">
        {filteredTasks.length === 0 ? (
          <div className="p-12 text-center text-[#8C887D] text-xs">
            Nenhuma tarefa encontrada para os filtros selecionados.
          </div>
        ) : (
          <div className="divide-y divide-[#E5E2DA]">
            <AnimatePresence mode="popLayout">
              {filteredTasks.map((task) => {
                const isDone = task.status === 'concluido';
                return (
                  <motion.div
                    key={task.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      backgroundColor: isDone ? '#F9F8F4' : '#FFFFFF',
                    }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.25, ease: 'easeOut' }}
                    className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isDone ? 'bg-[#F9F8F4]' : 'hover:bg-[#F5F5F0]/60'
                    }`}
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <motion.button
                        whileTap={{ scale: 0.8 }}
                        whileHover={{ scale: 1.1 }}
                        onClick={() => handleToggleTask(task)}
                        className={`mt-0.5 flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                          isDone
                            ? 'bg-[#C5A27D] text-white shadow-xs'
                            : 'border-2 border-[#C5A27D] hover:bg-[#F5F5F0]'
                        }`}
                        title={isDone ? 'Marcar como pendente' : 'Marcar como concluída'}
                      >
                        <AnimatePresence>
                          {isDone && (
                            <motion.div
                              initial={{ scale: 0, rotate: -45 }}
                              animate={{ scale: 1, rotate: 0 }}
                              exit={{ scale: 0, rotate: 45 }}
                              transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                            >
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.button>

                      <div className="space-y-1 min-w-0">
                        <div className="relative inline-block">
                          <motion.p
                            animate={{
                              color: isDone ? '#A39F94' : '#2D2926',
                            }}
                            className="text-xs font-semibold inline-block"
                          >
                            {task.title}
                          </motion.p>
                          {isDone && (
                            <motion.span
                              initial={{ width: 0 }}
                              animate={{ width: '100%' }}
                              transition={{ duration: 0.3 }}
                              className="absolute left-0 top-1/2 h-[1.5px] bg-[#A39F94] -translate-y-1/2"
                            />
                          )}
                        </div>
                        
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#726E64]">
                          <span className="bg-[#F5F5F0] text-[#5A5A40] px-2 py-0.5 rounded-full font-medium">
                            {task.category}
                          </span>
                          <span className="flex items-center gap-1 text-[#8C887D]">
                            <User className="w-3 h-3 text-[#5A5A40]" />
                            {task.assignedTo}
                          </span>
                          <span className="flex items-center gap-1 text-[#8C887D]">
                            <Calendar className="w-3 h-3 text-[#C5A27D]" />
                            {task.dueDate}
                          </span>
                          {isDone && (
                            <motion.span
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={{ opacity: 1, scale: 1 }}
                              className="inline-flex items-center gap-1 text-[10px] font-bold text-[#C5A27D] bg-[#FAF9F6] border border-[#C5A27D]/30 px-2 py-0.5 rounded-full"
                            >
                              <Sparkles className="w-3 h-3 text-[#C5A27D]" />
                              <span>Concluída 🎉</span>
                            </motion.span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-0 border-[#E5E2DA]">
                      <span
                        className={`text-[9px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider ${
                          task.priority === 'alta'
                            ? 'bg-[#5A5A40] text-white'
                            : task.priority === 'media'
                            ? 'bg-[#F9F8F4] text-[#C5A27D] border border-[#C5A27D]/30'
                            : 'bg-[#F5F5F0] text-[#726E64]'
                        }`}
                      >
                        {task.priority}
                      </span>

                      <button
                        onClick={() => onDeleteTask(task.id)}
                        className="text-[#A39F94] hover:text-rose-600 p-1.5 rounded-full hover:bg-rose-50 transition-colors cursor-pointer"
                        title="Excluir tarefa"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Add Task Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-[#2D2926]/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-[32px] p-6 max-w-md w-full shadow-xl border border-[#E5E2DA] space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5E2DA] pb-3">
              <h3 className="font-serif italic font-bold text-[#5A5A40] text-base">Adicionar Nova Tarefa</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-[#A39F94] hover:text-[#2D2926] text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-medium text-[#5A5A40] mb-1">Título da Tarefa</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Ex: Definir playlist de entrada dos padrinhos"
                  className="w-full p-3 rounded-full bg-[#F5F5F0] border-none text-[#2D2926] focus:ring-1 focus:ring-[#C5A27D]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-[#5A5A40] mb-1">Categoria</label>
                  <input
                    type="text"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full p-3 rounded-full bg-[#F5F5F0] border-none text-[#2D2926] focus:ring-1 focus:ring-[#C5A27D]"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#5A5A40] mb-1">Fase (Timeframe)</label>
                  <select
                    value={newTimeframe}
                    onChange={(e) => setNewTimeframe(e.target.value as TaskTimeframe)}
                    className="w-full p-3 rounded-full bg-[#F5F5F0] border-none text-[#2D2926] focus:ring-1 focus:ring-[#C5A27D]"
                  >
                    <option value="12_months">12 Meses</option>
                    <option value="6_months">6 Meses</option>
                    <option value="30_days">30 Dias</option>
                    <option value="wedding_day">Dia do Evento</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-[#5A5A40] mb-1">Responsável</label>
                  <select
                    value={newAssignedTo}
                    onChange={(e) => setNewAssignedTo(e.target.value)}
                    className="w-full p-3 rounded-full bg-[#F5F5F0] border-none text-[#2D2926] focus:ring-1 focus:ring-[#C5A27D]"
                  >
                    <option value="Noiva">Noiva</option>
                    <option value="Noivo">Noivo</option>
                    <option value="Cerimonial">Cerimonial</option>
                    <option value="Decorador">Decorador</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-[#5A5A40] mb-1">Prioridade</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as any)}
                    className="w-full p-3 rounded-full bg-[#F5F5F0] border-none text-[#2D2926] focus:ring-1 focus:ring-[#C5A27D]"
                  >
                    <option value="alta">Alta</option>
                    <option value="media">Média</option>
                    <option value="baixa">Baixa</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-medium text-[#5A5A40] mb-1">Data Limite</label>
                <input
                  type="date"
                  value={newDueDate}
                  onChange={(e) => setNewDueDate(e.target.value)}
                  className="w-full p-3 rounded-full bg-[#F5F5F0] border-none text-[#2D2926] focus:ring-1 focus:ring-[#C5A27D]"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-full bg-[#F5F5F0] hover:bg-[#E5E2DA] text-[#726E64]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-[#5A5A40] hover:bg-[#484833] text-white font-medium"
                >
                  Salvar Tarefa
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* AI Suggestions Modal */}
      {showAiModal && aiSuggestions && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-[32px] p-6 sm:p-8 max-w-2xl w-full border border-[#E5E2DA] shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-[#E5E2DA] pb-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5F5F0] text-[#5A5A40] text-xs font-bold border border-[#E5E2DA]">
                  <Sparkles className="w-3.5 h-3.5 text-[#C5A27D]" />
                  <span>WeddingOS AI • Analisador de Data</span>
                </div>
                <h3 className="text-xl font-serif font-bold text-[#5A5A40] pt-1">
                  3 Tarefas Prioritárias Recomendadas por IA
                </h3>
                <p className="text-xs text-[#726E64]">
                  Análise inteligente baseada na data do evento (<strong>{weddingDate ? new Date(weddingDate).toLocaleDateString('pt-BR', { timeZone: 'UTC' }) : '13/11/2030'}</strong>) e no tempo restante.
                </p>
              </div>
              <button
                onClick={() => setShowAiModal(false)}
                className="text-[#8C887D] hover:text-[#5A5A40] text-sm font-bold p-1 cursor-pointer bg-[#F5F5F0] rounded-full w-7 h-7 flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            {/* Days remaining highlight banner */}
            <div className="p-4 rounded-2xl bg-[#F9F8F4] border border-[#C5A27D]/40 flex items-center gap-3.5">
              <div className="p-3 rounded-2xl bg-[#5A5A40] text-[#C5A27D] font-mono font-bold text-center shrink-0 min-w-[70px]">
                <span className="block text-xl leading-none">{aiSuggestions.daysRemaining}</span>
                <span className="text-[9px] uppercase tracking-wider block text-white/80 mt-1">Dias Restantes</span>
              </div>
              <div>
                <p className="text-xs font-bold text-[#5A5A40]">
                  Faltam {aiSuggestions.daysRemaining} dias ({aiSuggestions.monthsRemaining} meses) para a cerimônia!
                </p>
                <p className="text-xs text-[#726E64] mt-0.5">
                  {aiSuggestions.aiExplanation}
                </p>
              </div>
            </div>

            {/* Suggested 3 Tasks List */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#5A5A40] flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#C5A27D]" />
                <span>3 Tarefas Prioritárias para o Momento Atual:</span>
              </h4>

              {aiSuggestions.suggestions.map((sug, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-[#F5F5F0]/60 border border-[#E5E2DA] space-y-2 hover:bg-[#F9F8F4] transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-[#5A5A40] text-white font-bold text-[10px] flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <p className="text-xs font-bold text-[#2D2926]">{sug.title}</p>
                    </div>
                    <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider border shrink-0 ${
                      sug.priority === 'alta'
                        ? 'bg-amber-50 text-amber-900 border-amber-200'
                        : 'bg-[#F5F5F0] text-[#5A5A40] border-[#E5E2DA]'
                    }`}>
                      {sug.priority}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-[10px] text-[#726E64] pl-7">
                    <span className="px-2 py-0.5 rounded-md bg-white border border-[#E5E2DA] font-medium text-[#5A5A40]">
                      {sug.category}
                    </span>
                    <span>•</span>
                    <span>Responsável: <strong>{sug.assignedTo}</strong></span>
                  </div>

                  <p className="text-[11px] text-[#726E64] pl-7 italic bg-white/70 p-2.5 rounded-xl border border-[#E5E2DA]/60">
                    💡 <strong>Por que agora:</strong> {sug.reasoning}
                  </p>
                </div>
              ))}
            </div>

            {/* Action buttons */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E5E2DA]">
              <button
                type="button"
                onClick={() => setShowAiModal(false)}
                className="px-4 py-2.5 rounded-full text-xs font-medium text-[#726E64] hover:bg-[#F5F5F0] transition-all cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  aiSuggestions.suggestions.forEach((sug, i) => {
                    const newTask: TaskItem = {
                      id: `ai-suggested-${Date.now()}-${i}`,
                      title: sug.title,
                      category: sug.category || 'Planejamento IA',
                      timeframe: sug.timeframe || '3_months',
                      assignedTo: sug.assignedTo || 'Noiva',
                      dueDate: weddingDate || '2030-11-13',
                      priority: sug.priority || 'alta',
                      status: 'pendente',
                      notes: sug.reasoning,
                    };
                    onAddTask(newTask);
                  });

                  confetti({
                    particleCount: 50,
                    spread: 70,
                    origin: { y: 0.6 },
                    colors: ['#C5A27D', '#5A5A40', '#D4AF37'],
                  });

                  setShowAiModal(false);
                }}
                className="flex items-center gap-2 bg-[#5A5A40] hover:bg-[#484833] text-white font-medium text-xs px-5 py-2.5 rounded-full shadow-md transition-all cursor-pointer"
              >
                <Check className="w-4 h-4 text-[#C5A27D]" />
                <span>Adicionar as 3 Tarefas ao Checklist</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

