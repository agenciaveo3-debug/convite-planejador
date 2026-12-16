import React, { useState } from 'react';
import {
  Clock,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Music
} from 'lucide-react';
import { TimelineItem, CeremonyOrder } from '../../types';

interface TimelineViewProps {
  timeline: TimelineItem[];
  ceremonyOrders: CeremonyOrder[];
  onUpdateTimelineItemStatus: (id: string, status: TimelineItem['status']) => void;
  onApplyRecalculatedTimeline: (updatedTimeline: TimelineItem[]) => void;
}

export const TimelineView: React.FC<TimelineViewProps> = ({
  timeline,
  ceremonyOrders,
  onUpdateTimelineItemStatus,
  onApplyRecalculatedTimeline,
}) => {
  const [activeTab, setActiveTab] = useState<'timeline' | 'ceremony'>('timeline');
  const [showRecalculateModal, setShowRecalculateModal] = useState(false);
  const [imprevistoReason, setImprevistoReason] = useState('Chuva forte na rodovia provocando atraso na chegada dos padrinhos');
  const [minutesShift, setMinutesShift] = useState(30);
  const [isRecalculating, setIsRecalculating] = useState(false);
  const [recalculateAdvice, setRecalculateAdvice] = useState<string | null>(null);

  const handleRunAiRecalculation = async () => {
    setIsRecalculating(true);
    try {
      const response = await fetch('/api/ai/recalculate-timeline', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventReason: imprevistoReason,
          currentTimeline: timeline,
          minutesShift,
        }),
      });

      const data = await response.json();

      if (data.recalculatedItems && Array.isArray(data.recalculatedItems)) {
        onApplyRecalculatedTimeline(data.recalculatedItems);
      } else if (data.adjustments) {
        const adjustedMap = new Map(data.adjustments.map((a: any) => [a.id, a.newTime]));
        const updated = timeline.map((item) => ({
          ...item,
          time: adjustedMap.get(item.id) || item.time,
        }));
        onApplyRecalculatedTimeline(updated);
      }

      setRecalculateAdvice(data.aiAdvice || 'Cronograma ajustado com sucesso. Todos os fornecedores do dia receberam o novo plano.');
    } catch (err) {
      console.error('Erro ao recalcular cronograma:', err);
    } finally {
      setIsRecalculating(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white p-6 rounded-[32px] border border-[#E5E2DA] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5F5F0] text-[#5A5A40] text-xs font-bold mb-2 border border-[#E5E2DA]">
            <Clock className="w-3.5 h-3.5 text-[#C5A27D]" />
            <span>Execução do Dia D • Cronograma Minuto a Minuto</span>
          </div>
          <h2 className="text-xl font-serif italic font-bold text-[#5A5A40]">
            Timeline do Dia do Casamento
          </h2>
          <p className="text-xs text-[#726E64] mt-1">
            Minuto a minuto desde as 06:00 (montagem) até a festa e saída final.
          </p>
        </div>

        <button
          onClick={() => setShowRecalculateModal(true)}
          className="flex items-center gap-2 bg-[#5A5A40] hover:bg-[#484833] text-white font-medium text-xs px-4 py-2.5 rounded-full shadow-2xs transition-all cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-[#C5A27D]" />
          <span>Recalcular por Atraso / Clima (IA)</span>
        </button>
      </div>

      {/* Navigation Subtabs */}
      <div className="flex items-center gap-2 border-b border-[#E5E2DA] pb-3">
        <button
          onClick={() => setActiveTab('timeline')}
          className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'timeline'
              ? 'bg-[#5A5A40] text-white shadow-2xs'
              : 'bg-[#F5F5F0] text-[#726E64] hover:bg-[#F9F8F4]'
          }`}
        >
          Timeline Global do Dia D
        </button>
        <button
          onClick={() => setActiveTab('ceremony')}
          className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'ceremony'
              ? 'bg-[#5A5A40] text-white shadow-2xs'
              : 'bg-[#F5F5F0] text-[#726E64] hover:bg-[#F9F8F4]'
          }`}
        >
          Cortejo & Ordem da Cerimônia
        </button>
      </div>

      {/* TAB 1: GLOBAL TIMELINE */}
      {activeTab === 'timeline' && (
        <div className="bg-white rounded-[32px] border border-[#E5E2DA] shadow-xs p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#E5E2DA] pb-3">
            <h3 className="font-serif italic font-bold text-[#5A5A40] text-sm">
              Roteiro de Montagem, Cerimônia e Festa
            </h3>
            <span className="text-xs text-[#8C887D]">{timeline.length} marcos temporais</span>
          </div>

          <div className="space-y-4 relative before:absolute before:left-6 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#E5E2DA]">
            {timeline.map((item) => {
              const isCompleted = item.status === 'concluido';
              const isCurrent = item.status === 'em_andamento';
              return (
                <div key={item.id} className="flex items-start gap-4 relative z-10">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-xs flex-shrink-0 ${
                      isCompleted
                        ? 'bg-[#5A5A40] text-white'
                        : isCurrent
                        ? 'bg-[#C5A27D] text-white shadow-md ring-4 ring-[#C5A27D]/20'
                        : 'bg-[#F5F5F0] text-[#5A5A40] border border-[#E5E2DA]'
                    }`}
                  >
                    {item.time}
                  </div>

                  <div className="flex-1 bg-[#F9F8F4] p-4 rounded-[20px] border border-[#E5E2DA] space-y-1">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-[#2D2926]">{item.title}</h4>
                      <span className="text-[10px] uppercase font-bold text-[#C5A27D] bg-white px-2 py-0.5 rounded-full border border-[#E5E2DA]">
                        {item.responsible}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#726E64]">{item.description}</p>
                    <p className="text-[10px] text-[#A39F94]">Local: {item.location}</p>

                    <div className="pt-2 flex justify-end">
                      <button
                        onClick={() =>
                          onUpdateTimelineItemStatus(
                            item.id,
                            isCompleted ? 'pendente' : 'concluido'
                          )
                        }
                        className={`text-[9px] px-3 py-1 rounded-full font-bold uppercase transition-all cursor-pointer ${
                          isCompleted
                            ? 'bg-[#5A5A40] text-white'
                            : 'bg-white text-[#C5A27D] border border-[#C5A27D]/40 hover:bg-[#F5F5F0]'
                        }`}
                      >
                        {isCompleted ? 'CONCLUÍDO' : 'MARCAR CONCLUÍDO'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: CEREMONY PROCESSION ORDER */}
      {activeTab === 'ceremony' && (
        <div className="bg-white rounded-[32px] border border-[#E5E2DA] shadow-xs p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#E5E2DA] pb-3">
            <h3 className="font-serif italic font-bold text-[#5A5A40] text-sm">
              Ordem de Entradas do Cortejo & Trilha Sonora
            </h3>
            <span className="text-xs text-[#8C887D]">{ceremonyOrders.length} entradas programadas</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ceremonyOrders.map((ord) => (
              <div
                key={ord.id}
                className="p-4 rounded-[24px] bg-[#F9F8F4] border border-[#E5E2DA] space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="w-6 h-6 rounded-full bg-[#5A5A40] text-white text-[10px] font-bold flex items-center justify-center">
                    {ord.orderNumber}
                  </span>
                  <span className="text-[10px] uppercase font-bold text-[#C5A27D]">
                    Música: {ord.musicTrack}
                  </span>
                </div>
                <h4 className="text-xs font-serif font-bold text-[#5A5A40]">{ord.title}</h4>
                <p className="text-[11px] text-[#726E64]">{ord.participants.join(', ')}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AI Recalculate Modal */}
      {showRecalculateModal && (
        <div className="fixed inset-0 z-50 bg-[#2D2926]/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-[32px] p-6 max-w-md w-full shadow-2xl border border-[#E5E2DA] space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5E2DA] pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#C5A27D]" />
                <h3 className="font-serif italic font-bold text-[#5A5A40] text-base">Ajuste de Cronograma IA</h3>
              </div>
              <button
                onClick={() => setShowRecalculateModal(false)}
                className="text-[#A39F94] hover:text-[#2D2926] text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3.5 text-xs">
              <div>
                <label className="block font-medium text-[#5A5A40] mb-1">Motivo do Imprevisto / Mudança</label>
                <input
                  type="text"
                  value={imprevistoReason}
                  onChange={(e) => setImprevistoReason(e.target.value)}
                  className="w-full p-3 rounded-full bg-[#F5F5F0] border-none text-[#2D2926] focus:ring-1 focus:ring-[#C5A27D]"
                />
              </div>

              <div>
                <label className="block font-medium text-[#5A5A40] mb-1">Atraso Estimado (Minutos)</label>
                <input
                  type="number"
                  value={minutesShift}
                  onChange={(e) => setMinutesShift(Number(e.target.value))}
                  className="w-full p-3 rounded-full bg-[#F5F5F0] border-none text-[#2D2926] focus:ring-1 focus:ring-[#C5A27D]"
                />
              </div>

              <button
                onClick={handleRunAiRecalculation}
                disabled={isRecalculating}
                className="w-full py-3 bg-[#5A5A40] hover:bg-[#484833] text-white font-medium rounded-full shadow-2xs transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {isRecalculating ? (
                  <span>Recalculando minutos com IA...</span>
                ) : (
                  <span>Reordenar Cronograma com Gemini</span>
                )}
              </button>

              {recalculateAdvice && (
                <div className="p-4 rounded-[20px] bg-[#F9F8F4] border border-[#C5A27D]/40 space-y-2 mt-3">
                  <p className="text-[11px] text-[#726E64] font-medium">{recalculateAdvice}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
