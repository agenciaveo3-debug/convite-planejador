import React, { useState } from 'react';
import {
  Zap,
  Download
} from 'lucide-react';
import { CoupleProfile, TaskItem, Supplier, FinancialExpense } from '../../types';

interface DigitalTwinViewProps {
  couple: CoupleProfile;
  tasks: TaskItem[];
  suppliers: Supplier[];
  expenses: FinancialExpense[];
  onExportDossier: () => void;
}

export const DigitalTwinView: React.FC<DigitalTwinViewProps> = ({
  couple,
  tasks,
  suppliers,
  expenses,
  onExportDossier,
}) => {
  const [automations, setAutomations] = useState([
    {
      id: 'aut-1',
      name: 'Lembrete de Vencimento de Boletos',
      trigger: '7 dias antes do vencimento do boleto',
      action: 'Enviar WhatsApp automático para o noivo',
      active: true,
    },
    {
      id: 'aut-2',
      name: 'Confirmação de RSVP por WhatsApp',
      trigger: 'Convidado lê QR Code do convite',
      action: 'Sincronizar mapa de mesas e enviar e-mail de confirmação',
      active: true,
    },
    {
      id: 'aut-3',
      name: 'Alerta de Inclemência do Tempo',
      trigger: 'Previsão de chuva > 40% no dia D',
      action: 'Ativar plano B de cobertura no bosque e notificar decorador',
      active: true,
    },
  ]);

  const toggleAutomation = (id: string) => {
    setAutomations((prev) =>
      prev.map((a) => (a.id === id ? { ...a, active: !a.active } : a))
    );
  };

  const totalSpent = expenses.reduce((acc, c) => acc + (c.actualAmount || 0), 0);
  const costPerGuest = Math.round(totalSpent / (couple.guestCount || 180));

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white p-6 rounded-[32px] border border-[#E5E2DA] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5F5F0] text-[#5A5A40] text-xs font-bold mb-2 border border-[#E5E2DA]">
            <Zap className="w-3.5 h-3.5 text-[#C5A27D]" />
            <span>Motor de Automações & Relatórios</span>
          </div>
          <h2 className="text-xl font-serif italic font-bold text-[#5A5A40]">
            Workflows Automáticos & Dossiê Executivo
          </h2>
          <p className="text-xs text-[#726E64] mt-1">
            Gere relatórios completos para cerimonial, exporte dados e gerencie gatilhos automáticos.
          </p>
        </div>

        <button
          onClick={onExportDossier}
          className="flex items-center gap-2 bg-[#5A5A40] hover:bg-[#484833] text-white font-medium text-xs px-4 py-2.5 rounded-full shadow-2xs transition-all cursor-pointer"
        >
          <Download className="w-4 h-4 text-[#C5A27D]" />
          <span>Exportar Dossiê do Casamento PDF</span>
        </button>
      </div>

      {/* Analytics Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-[24px] border border-[#E5E2DA] shadow-xs">
          <span className="text-[10px] text-[#A39F94] font-bold uppercase tracking-widest">Custo Médio por Convidado</span>
          <div className="text-2xl font-serif font-bold text-[#5A5A40] mt-1">
            R$ {costPerGuest.toLocaleString('pt-BR')}
          </div>
          <p className="text-[10px] text-[#726E64] mt-1">Base de {couple.guestCount} convidados</p>
        </div>

        <div className="bg-white p-5 rounded-[24px] border border-[#E5E2DA] shadow-xs">
          <span className="text-[10px] text-[#A39F94] font-bold uppercase tracking-widest">Aprovação do Orçamento</span>
          <div className="text-2xl font-serif font-bold text-[#2D2926] mt-1">
            {Math.round((totalSpent / (couple.totalBudget || 160000)) * 100)}%
          </div>
          <p className="text-[10px] text-[#726E64] mt-1">Do teto aprovado</p>
        </div>

        <div className="bg-white p-5 rounded-[24px] border border-[#E5E2DA] shadow-xs">
          <span className="text-[10px] text-[#A39F94] font-bold uppercase tracking-widest">Automações Ativas</span>
          <div className="text-2xl font-serif font-bold text-[#C5A27D] mt-1">
            {automations.filter((a) => a.active).length} / {automations.length}
          </div>
          <p className="text-[10px] text-[#726E64] mt-1">Workflows rodando em segundo plano</p>
        </div>
      </div>

      {/* Automations List */}
      <div className="bg-white rounded-[32px] border border-[#E5E2DA] shadow-xs p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[#E5E2DA] pb-3">
          <h3 className="font-serif italic font-bold text-[#5A5A40] text-sm">
            Configuração de Automações & Disparos WhatsApp/E-mail
          </h3>
          <span className="text-xs text-[#8C887D]">Integrações ativas</span>
        </div>

        <div className="space-y-3">
          {automations.map((aut) => (
            <div
              key={aut.id}
              className="p-4 rounded-[20px] bg-[#F5F5F0] border border-[#E5E2DA] flex items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <p className="text-xs font-bold text-[#2D2926]">{aut.name}</p>
                <p className="text-[11px] text-[#726E64]">
                  <strong>Gatilho:</strong> {aut.trigger} • <strong>Ação:</strong> {aut.action}
                </p>
              </div>

              <button
                onClick={() => toggleAutomation(aut.id)}
                className={`text-[9px] px-3.5 py-1.5 rounded-full font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  aut.active
                    ? 'bg-[#5A5A40] text-white'
                    : 'bg-white text-[#A39F94] border border-[#E5E2DA]'
                }`}
              >
                {aut.active ? 'ATIVO' : 'DESATIVADO'}
              </button>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
