import React, { useState } from 'react';
import {
  Truck,
  QrCode,
  Plus
} from 'lucide-react';
import { LogisticalItem, OccurrenceLog } from '../../types';

interface OperationViewProps {
  inventory: LogisticalItem[];
  occurrences: OccurrenceLog[];
  onAddOccurrence: (occ: OccurrenceLog) => void;
  onUpdateInventoryStatus: (id: string, status: LogisticalItem['status']) => void;
}

export const OperationView: React.FC<OperationViewProps> = ({
  inventory,
  occurrences,
  onAddOccurrence,
  onUpdateInventoryStatus,
}) => {
  const [showOccurrenceModal, setShowOccurrenceModal] = useState(false);
  const [occCategory, setOccCategory] = useState<OccurrenceLog['category']>('Logística');
  const [occDescription, setOccDescription] = useState('');
  const [occSeverity, setOccSeverity] = useState<OccurrenceLog['severity']>('baixa');

  const handleCreateOccurrence = (e: React.FormEvent) => {
    e.preventDefault();
    if (!occDescription.trim()) return;

    const newOcc: OccurrenceLog = {
      id: `occ-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      reporter: 'Operador no Local',
      category: occCategory,
      description: occDescription,
      severity: occSeverity,
      resolved: false,
    };

    onAddOccurrence(newOcc);
    setOccDescription('');
    setShowOccurrenceModal(false);
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white p-6 rounded-[32px] border border-[#E5E2DA] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5F5F0] text-[#5A5A40] text-xs font-bold mb-2 border border-[#E5E2DA]">
            <Truck className="w-3.5 h-3.5 text-[#C5A27D]" />
            <span>Módulo Operacional • Dia D & Desmontagem</span>
          </div>
          <h2 className="text-xl font-serif italic font-bold text-[#5A5A40]">
            Logística, Inventário QR Code & Ocorrências
          </h2>
          <p className="text-xs text-[#726E64] mt-1">
            Controle de entrega de materiais, contagem de quebras e auditoria no local.
          </p>
        </div>

        <button
          onClick={() => setShowOccurrenceModal(true)}
          className="flex items-center gap-2 bg-[#5A5A40] hover:bg-[#484833] text-white font-medium text-xs px-4 py-2.5 rounded-full shadow-2xs transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#C5A27D]" />
          <span>Registrar Ocorrência</span>
        </button>
      </div>

      {/* Grid: Inventário & Registro de Ocorrências */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Inventário QR Code */}
        <div className="bg-white p-6 rounded-[32px] border border-[#E5E2DA] shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#E5E2DA] pb-3">
            <h3 className="font-serif italic font-bold text-[#5A5A40] text-sm flex items-center gap-2">
              <QrCode className="w-4 h-4 text-[#C5A27D]" />
              Inventário de Materiais & Louças
            </h3>
            <span className="text-xs text-[#8C887D] font-medium">{inventory.length} itens</span>
          </div>

          <div className="space-y-3">
            {inventory.map((item) => (
              <div key={item.id} className="p-3.5 rounded-[20px] bg-[#F5F5F0] border border-[#E5E2DA] flex items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <p className="text-xs font-bold text-[#2D2926]">{item.name}</p>
                  <p className="text-[11px] text-[#726E64]">
                    Qtd Solicitada: {item.quantityRequired} • Entregue: {item.quantityDelivered} • {item.supplierName}
                  </p>
                </div>

                <button
                  onClick={() =>
                    onUpdateInventoryStatus(
                      item.id,
                      item.status === 'entregue' ? 'pendente' : 'entregue'
                    )
                  }
                  className={`text-[9px] px-3 py-1 rounded-full font-bold uppercase transition-all cursor-pointer ${
                    item.status === 'entregue'
                      ? 'bg-[#5A5A40] text-white'
                      : 'bg-white text-[#C5A27D] border border-[#C5A27D]/40'
                  }`}
                >
                  {item.status === 'entregue' ? 'ENTREGUE' : 'PENDENTE'}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Histórico de Ocorrências */}
        <div className="bg-white p-6 rounded-[32px] border border-[#E5E2DA] shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#E5E2DA] pb-3">
            <h3 className="font-serif italic font-bold text-[#5A5A40] text-sm">
              Log de Ocorrências em Tempo Real
            </h3>
            <span className="text-xs text-[#8C887D] font-medium">{occurrences.length} alertas</span>
          </div>

          <div className="space-y-3">
            {occurrences.map((occ) => (
              <div key={occ.id} className="p-3.5 rounded-[20px] bg-[#F9F8F4] border border-[#E5E2DA] space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold text-[#C5A27D]">
                    {occ.category} • {occ.timestamp}
                  </span>
                  <span className="text-[9px] px-2 py-0.5 rounded-full bg-[#5A5A40] text-white font-bold uppercase">
                    {occ.severity}
                  </span>
                </div>
                <p className="text-xs font-bold text-[#2D2926]">{occ.description}</p>
                <p className="text-[10px] text-[#8C887D]">Relatado por: {occ.reporter}</p>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Add Occurrence Modal */}
      {showOccurrenceModal && (
        <div className="fixed inset-0 z-50 bg-[#2D2926]/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-[32px] p-6 max-w-md w-full shadow-xl border border-[#E5E2DA] space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5E2DA] pb-3">
              <h3 className="font-serif italic font-bold text-[#5A5A40] text-base">Registrar Ocorrência</h3>
              <button
                onClick={() => setShowOccurrenceModal(false)}
                className="text-[#A39F94] hover:text-[#2D2926] text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateOccurrence} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-medium text-[#5A5A40] mb-1">Descrição</label>
                <textarea
                  rows={3}
                  value={occDescription}
                  onChange={(e) => setOccDescription(e.target.value)}
                  placeholder="Ex: Quebra de 3 taças de cristal no transporte do buffet..."
                  className="w-full p-3 rounded-[20px] bg-[#F5F5F0] border-none text-[#2D2926] focus:ring-1 focus:ring-[#C5A27D]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-[#5A5A40] mb-1">Categoria</label>
                  <select
                    value={occCategory}
                    onChange={(e) => setOccCategory(e.target.value as any)}
                    className="w-full p-3 rounded-full bg-[#F5F5F0] border-none text-[#2D2926] focus:ring-1 focus:ring-[#C5A27D]"
                  >
                    <option value="Logística">Logística</option>
                    <option value="Atraso Fornecedor">Atraso Fornecedor</option>
                    <option value="Avarias / Quebras">Avarias / Quebras</option>
                    <option value="Clima">Clima</option>
                    <option value="Segurança / Saúde">Segurança / Saúde</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-[#5A5A40] mb-1">Gravidade</label>
                  <select
                    value={occSeverity}
                    onChange={(e) => setOccSeverity(e.target.value as any)}
                    className="w-full p-3 rounded-full bg-[#F5F5F0] border-none text-[#2D2926] focus:ring-1 focus:ring-[#C5A27D]"
                  >
                    <option value="baixa">Baixa</option>
                    <option value="media">Média</option>
                    <option value="critica">Crítica</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowOccurrenceModal(false)}
                  className="px-4 py-2 rounded-full bg-[#F5F5F0] text-[#726E64]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-[#5A5A40] hover:bg-[#484833] text-white font-medium"
                >
                  Registrar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
