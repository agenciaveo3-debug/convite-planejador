import React, { useState } from 'react';
import {
  DollarSign,
  Plus,
  FileText,
  Sparkles,
  CheckCircle,
  AlertCircle,
  Upload,
  Calendar,
  CreditCard,
  Trash2,
  Check,
  Target,
  TrendingUp,
  PieChart,
  Edit3
} from 'lucide-react';
import { FinancialExpense, OCRContractResult, SupplierCategory } from '../../types';

interface FinancialViewProps {
  expenses: FinancialExpense[];
  totalBudget: number;
  onAddExpense: (expense: FinancialExpense) => void;
  onDeleteExpense: (id: string) => void;
  onUpdateExpenseStatus: (id: string, status: FinancialExpense['status']) => void;
  onUpdateBudget?: (newBudget: number) => void;
}

export const FinancialView: React.FC<FinancialViewProps> = ({
  expenses,
  totalBudget,
  onAddExpense,
  onDeleteExpense,
  onUpdateExpenseStatus,
  onUpdateBudget,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showOcrModal, setShowOcrModal] = useState(false);
  const [ocrContractText, setOcrContractText] = useState('');
  const [isScanningOcr, setIsScanningOcr] = useState(false);
  const [ocrResult, setOcrResult] = useState<OCRContractResult | null>(null);

  // Form State
  const [supplierName, setSupplierName] = useState('');
  const [category, setCategory] = useState<SupplierCategory | 'Outros'>('Buffet');
  const [description, setDescription] = useState('');
  const [actualAmount, setActualAmount] = useState<number>(5000);
  const [paymentMethod, setPaymentMethod] = useState<'PIX' | 'Boleto' | 'Cartão de Crédito' | 'Transferência'>('PIX');
  const [dueDate, setDueDate] = useState('2026-09-15');

  // Calculations
  const totalSpent = expenses.reduce((acc, c) => acc + (c.actualAmount || 0), 0);
  const totalPaid = expenses.reduce((acc, c) => acc + (c.paidAmount || 0), 0);
  const remainingBudget = totalBudget - totalSpent;
  const spentPercent = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;
  const paidPercent = totalBudget > 0 ? Math.round((totalPaid / totalBudget) * 100) : 0;

  const handleCreateExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supplierName.trim()) return;

    const newExp: FinancialExpense = {
      id: `exp-${Date.now()}`,
      supplierName,
      category,
      description: description || 'Lançamento financeiro',
      budgetedAmount: actualAmount,
      actualAmount,
      paidAmount: 0,
      status: 'planejado',
      paymentMethod,
      dueDate,
    };

    onAddExpense(newExp);
    setShowAddModal(false);
    setSupplierName('');
  };

  const handleRunOcr = async () => {
    setIsScanningOcr(true);
    try {
      const response = await fetch('/api/ai/ocr-contract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contractText: ocrContractText || 'Contrato do serviço de Buffet Gastronomia Jardins. Valor total de R$ 39.500,00. Entrada de R$ 25.000 em PIX. Restante em boleto de R$ 14.500 em 10/09/2026.',
          fileName: 'contrato_buffet.pdf',
        }),
      });
      const data = await response.json();
      setOcrResult(data);
    } catch (err) {
      console.error('Erro OCR:', err);
    } finally {
      setIsScanningOcr(false);
    }
  };

  const handleApplyOcrToFinancials = () => {
    if (!ocrResult) return;

    const newExp: FinancialExpense = {
      id: `exp-ocr-${Date.now()}`,
      supplierName: ocrResult.supplierName || 'Fornecedor Lido por OCR',
      category: ocrResult.category || 'Buffet',
      description: `Lido de ${ocrResult.fileName || 'Contrato PDF'} via OCR`,
      budgetedAmount: ocrResult.totalContractValue || 15000,
      actualAmount: ocrResult.totalContractValue || 15000,
      paidAmount: ocrResult.installments?.[0]?.amount || 0,
      status: 'planejado',
      paymentMethod: 'PIX',
      dueDate: ocrResult.installments?.[0]?.dueDate || '2026-09-10',
    };

    onAddExpense(newExp);
    setShowOcrModal(false);
    setOcrResult(null);
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white p-6 rounded-[32px] border border-[#E5E2DA] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5F5F0] text-[#5A5A40] text-xs font-bold mb-2 border border-[#E5E2DA]">
            <DollarSign className="w-3.5 h-3.5 text-[#C5A27D]" />
            <span>Gestão Financeira & Leitura OCR</span>
          </div>
          <h2 className="text-xl font-serif italic font-bold text-[#5A5A40]">
            Controle de Custos e Auditoria
          </h2>
          <p className="text-xs text-[#726E64] mt-1">
            Planejamento orçamentário, recebimento de notas, parcelas e auditoria inteligente via OCR.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setShowOcrModal(true)}
            className="flex items-center gap-2 bg-[#F9F8F4] hover:bg-[#F5F5F0] text-[#C5A27D] font-bold text-xs px-4 py-2.5 rounded-full border border-[#C5A27D]/40 transition-all cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-[#C5A27D]" />
            <span>Audit de Contrato (OCR)</span>
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 bg-[#5A5A40] hover:bg-[#484833] text-white font-medium text-xs px-4 py-2.5 rounded-full shadow-2xs transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#C5A27D]" />
            <span>Novo Lançamento</span>
          </button>
        </div>
      </div>

      {/* Target Budget & Visual Progress Bar Section */}
      <div className="bg-white border border-[#E5E2DA] rounded-[28px] p-6 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E5E2DA] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-[#F5F5F0] text-[#5A5A40]">
              <Target className="w-5 h-5 text-[#C5A27D]" />
            </div>
            <div>
              <h3 className="text-base font-serif font-bold text-[#5A5A40] flex items-center gap-2">
                <span>Orçamento Total Pretendido (Meta)</span>
                <span className={`text-xs font-sans font-semibold px-2.5 py-0.5 rounded-full border ${
                  spentPercent > 100 
                    ? 'bg-rose-50 text-rose-700 border-rose-200' 
                    : spentPercent > 85 
                    ? 'bg-amber-50 text-amber-800 border-amber-200' 
                    : 'bg-[#F5F5F0] text-[#5A5A40] border-[#E5E2DA]'
                }`}>
                  {spentPercent}% Comprometido
                </span>
              </h3>
              <p className="text-xs text-[#726E64]">
                Acompanhamento automático e em tempo real em relação ao limite financeiro definido no perfil do casal.
              </p>
            </div>
          </div>

          {onUpdateBudget && (
            <button
              onClick={() => {
                const newB = prompt('Defina o novo Orçamento Total Pretendido (R$):', totalBudget.toString());
                if (newB && !isNaN(Number(newB)) && Number(newB) > 0) {
                  onUpdateBudget(Number(newB));
                }
              }}
              className="self-start sm:self-auto text-xs font-bold text-[#5A5A40] hover:text-[#C5A27D] flex items-center gap-1.5 bg-[#F9F8F4] px-3.5 py-2 rounded-full border border-[#E5E2DA] transition-all cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5 text-[#C5A27D]" />
              <span>Editar Meta</span>
            </button>
          )}
        </div>

        {/* Visual Progress Track */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="text-[#5A5A40] font-bold flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5 text-[#C5A27D]" />
              <span>Barra de Progresso Financeiro</span>
            </span>
            <span className="text-[#5A5A40] font-mono font-bold">
              R$ {totalSpent.toLocaleString('pt-BR')} de R$ {totalBudget.toLocaleString('pt-BR')}
            </span>
          </div>

          <div className="relative w-full h-5 bg-[#F5F5F0] rounded-full overflow-hidden p-1 border border-[#E5E2DA]">
            {/* Background Ticks */}
            <div className="absolute inset-0 flex justify-between px-3 pointer-events-none opacity-20 z-10">
              <div className="w-0.5 h-full bg-[#5A5A40]" />
              <div className="w-0.5 h-full bg-[#5A5A40]" />
              <div className="w-0.5 h-full bg-[#5A5A40]" />
              <div className="w-0.5 h-full bg-[#5A5A40]" />
            </div>

            {/* Filled Bar */}
            <div
              className={`h-full rounded-full transition-all duration-500 shadow-inner ${
                spentPercent > 100
                  ? 'bg-gradient-to-r from-amber-500 to-rose-600'
                  : spentPercent > 85
                  ? 'bg-gradient-to-r from-[#C5A27D] to-amber-600'
                  : 'bg-gradient-to-r from-[#5A5A40] to-[#C5A27D]'
              }`}
              style={{ width: `${Math.min(100, spentPercent)}%` }}
            />
          </div>

          <div className="flex justify-between text-[10px] text-[#A39F94] font-medium pt-0.5">
            <span>0%</span>
            <span>25%</span>
            <span>50%</span>
            <span>75%</span>
            <span className={spentPercent > 100 ? 'text-rose-600 font-bold' : ''}>
              100% (R$ {totalBudget.toLocaleString('pt-BR')})
            </span>
          </div>
        </div>

        {/* How Much Remains Card */}
        <div className={`p-4.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
          remainingBudget >= 0 
            ? 'bg-[#F9F8F4] border-[#C5A27D]/40 text-[#5A5A40]' 
            : 'bg-rose-50 border-rose-200 text-rose-900'
        }`}>
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl ${remainingBudget >= 0 ? 'bg-[#5A5A40] text-white' : 'bg-rose-600 text-white'}`}>
              {remainingBudget >= 0 ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider">
                {remainingBudget >= 0
                  ? 'Quanto falta para atingir a meta (Saldo Disponível):'
                  : 'Atenção: Meta Excedida!'}
              </p>
              <p className="text-xs opacity-85 mt-0.5">
                {remainingBudget >= 0
                  ? `Faltam exatamente R$ ${remainingBudget.toLocaleString('pt-BR')} para atingir o teto máximo de R$ ${totalBudget.toLocaleString('pt-BR')}.`
                  : `Os contratos acumulados excederam o limite planejado do casal em R$ ${Math.abs(remainingBudget).toLocaleString('pt-BR')}.`}
              </p>
            </div>
          </div>

          <div className="text-left sm:text-right shrink-0 bg-white/60 sm:bg-transparent p-2.5 sm:p-0 rounded-xl border sm:border-0 border-current/10">
            <span className="text-[10px] uppercase tracking-wider block font-bold opacity-75">
              {remainingBudget >= 0 ? 'Saldo Restante para Contratos' : 'Excesso sobre a Meta'}
            </span>
            <span className={`text-2xl font-serif font-bold ${remainingBudget >= 0 ? 'text-[#5A5A40]' : 'text-rose-700'}`}>
              R$ {Math.abs(remainingBudget).toLocaleString('pt-BR')}
            </span>
          </div>
        </div>
      </div>

      {/* Financial Summary Breakdown Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E5E2DA] rounded-[24px] p-5 shadow-2xs">
          <span className="text-[10px] uppercase tracking-widest text-[#A39F94] font-bold block mb-1">
            Meta Pretendida Total
          </span>
          <p className="text-2xl font-serif font-bold text-[#5A5A40]">
            R$ {totalBudget.toLocaleString('pt-BR')}
          </p>
          <p className="text-[10px] text-[#726E64] mt-2">
            Disponível restante: <strong className="text-[#5A5A40]">R$ {remainingBudget.toLocaleString('pt-BR')}</strong>
          </p>
        </div>

        <div className="bg-white border border-[#E5E2DA] rounded-[24px] p-5 shadow-2xs">
          <span className="text-[10px] uppercase tracking-widest text-[#A39F94] font-bold block mb-1">
            Comprometido (Contratado)
          </span>
          <p className="text-2xl font-serif font-bold text-[#2D2926]">
            R$ {totalSpent.toLocaleString('pt-BR')}
          </p>
          <p className="text-[10px] text-[#726E64] mt-2">
            {spentPercent}% do orçamento total alocado.
          </p>
        </div>

        <div className="bg-white border border-[#E5E2DA] rounded-[24px] p-5 shadow-2xs">
          <span className="text-[10px] uppercase tracking-widest text-[#A39F94] font-bold block mb-1">
            Total Efetivamente Quitado
          </span>
          <p className="text-2xl font-serif font-bold text-[#C5A27D]">
            R$ {totalPaid.toLocaleString('pt-BR')}
          </p>
          <p className="text-[10px] text-[#726E64] mt-2">
            Pendente a pagar: <strong>R$ {(totalSpent - totalPaid).toLocaleString('pt-BR')}</strong>
          </p>
        </div>
      </div>

      {/* Expense List */}
      <div className="bg-white rounded-[32px] border border-[#E5E2DA] shadow-xs p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[#E5E2DA] pb-3">
          <h3 className="font-serif italic font-bold text-[#5A5A40] text-sm">
            Detalhamento de Lançamentos e Contratos
          </h3>
          <span className="text-xs text-[#8C887D]">
            {expenses.length} registros financeiros
          </span>
        </div>

        <div className="space-y-3">
          {expenses.map((exp) => {
            const isPaid = exp.status === 'pago';
            return (
              <div
                key={exp.id}
                className="p-4 rounded-[20px] bg-[#F5F5F0]/50 border border-[#E5E2DA] hover:bg-[#F9F8F4] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-bold text-[#2D2926]">{exp.supplierName}</p>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#F5F5F0] text-[#5A5A40] font-medium border border-[#E5E2DA]">
                      {exp.category}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#726E64]">{exp.description}</p>
                  <div className="flex items-center gap-3 text-[10px] text-[#8C887D]">
                    <span>Forma: {exp.paymentMethod}</span>
                    <span>•</span>
                    <span>Vencimento: {exp.dueDate}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <div className="text-right">
                    <p className="text-xs font-serif font-bold text-[#5A5A40]">
                      R$ {exp.actualAmount.toLocaleString('pt-BR')}
                    </p>
                    <p className="text-[10px] text-[#A39F94]">
                      Pago: R$ {exp.paidAmount.toLocaleString('pt-BR')}
                    </p>
                  </div>

                  <button
                    onClick={() =>
                      onUpdateExpenseStatus(
                        exp.id,
                        isPaid ? 'planejado' : 'pago'
                      )
                    }
                    className={`text-[10px] px-3 py-1.5 rounded-full font-bold uppercase tracking-wider transition-all cursor-pointer ${
                      isPaid
                        ? 'bg-[#5A5A40] text-white'
                        : 'bg-[#F9F8F4] text-[#C5A27D] border border-[#C5A27D]/40'
                    }`}
                  >
                    {isPaid ? 'QUITADO' : 'MARCAR PAGO'}
                  </button>

                  <button
                    onClick={() => onDeleteExpense(exp.id)}
                    className="text-[#A39F94] hover:text-rose-600 p-1.5 rounded-full transition-colors cursor-pointer"
                    title="Excluir lançamento"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add Expense Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-[#2D2926]/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-[32px] p-6 max-w-md w-full shadow-xl border border-[#E5E2DA] space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5E2DA] pb-3">
              <h3 className="font-serif italic font-bold text-[#5A5A40] text-base">Novo Lançamento Financeiro</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-[#A39F94] hover:text-[#2D2926] text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateExpense} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-medium text-[#5A5A40] mb-1">Nome do Fornecedor / Serviço</label>
                <input
                  type="text"
                  value={supplierName}
                  onChange={(e) => setSupplierName(e.target.value)}
                  placeholder="Ex: Cerimonial Renata Lemos"
                  className="w-full p-3 rounded-full bg-[#F5F5F0] border-none text-[#2D2926] focus:ring-1 focus:ring-[#C5A27D]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-[#5A5A40] mb-1">Categoria</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full p-3 rounded-full bg-[#F5F5F0] border-none text-[#2D2926] focus:ring-1 focus:ring-[#C5A27D]"
                  >
                    <option value="Buffet">Buffet</option>
                    <option value="Espaço">Espaço</option>
                    <option value="Fotógrafo">Fotógrafo</option>
                    <option value="Decoração & Flores">Decoração</option>
                    <option value="Cerimonial & Assessoria">Cerimonial</option>
                    <option value="Bar & Drinks">Bar & Drinks</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-[#5A5A40] mb-1">Valor Total (R$)</label>
                  <input
                    type="number"
                    value={actualAmount}
                    onChange={(e) => setActualAmount(Number(e.target.value))}
                    className="w-full p-3 rounded-full bg-[#F5F5F0] border-none text-[#2D2926] focus:ring-1 focus:ring-[#C5A27D]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-[#5A5A40] mb-1">Descrição</label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ex: Sinal de 50% do contrato"
                  className="w-full p-3 rounded-full bg-[#F5F5F0] border-none text-[#2D2926] focus:ring-1 focus:ring-[#C5A27D]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-[#5A5A40] mb-1">Forma de Pagamento</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as any)}
                    className="w-full p-3 rounded-full bg-[#F5F5F0] border-none text-[#2D2926] focus:ring-1 focus:ring-[#C5A27D]"
                  >
                    <option value="PIX">PIX</option>
                    <option value="Boleto">Boleto</option>
                    <option value="Cartão de Crédito">Cartão de Crédito</option>
                    <option value="Transferência">Transferência</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-[#5A5A40] mb-1">Data Vencimento</label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full p-3 rounded-full bg-[#F5F5F0] border-none text-[#2D2926] focus:ring-1 focus:ring-[#C5A27D]"
                  />
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-full bg-[#F5F5F0] text-[#726E64]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-[#5A5A40] hover:bg-[#484833] text-white font-medium"
                >
                  Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* OCR Contract Audit Modal */}
      {showOcrModal && (
        <div className="fixed inset-0 z-50 bg-[#2D2926]/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-[32px] p-6 max-w-lg w-full shadow-2xl border border-[#E5E2DA] space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5E2DA] pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#C5A27D]" />
                <h3 className="font-serif italic font-bold text-[#5A5A40] text-base">Leitura de Contrato por OCR IA</h3>
              </div>
              <button
                onClick={() => setShowOcrModal(false)}
                className="text-[#A39F94] hover:text-[#2D2926] text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <p className="text-[#726E64]">
                Cole o texto do contrato PDF ou resumo do documento para extrair automaticamente valor, parcelas e alertas de cláusulas:
              </p>

              <textarea
                rows={4}
                value={ocrContractText}
                onChange={(e) => setOcrContractText(e.target.value)}
                placeholder="Ex: Contrato de Prestação de Serviços de Buffet Gastronomia Jardins... Valor R$ 39.500,00 com entrada e parcelas..."
                className="w-full p-3 rounded-[20px] bg-[#F5F5F0] border-none text-[#2D2926] focus:ring-1 focus:ring-[#C5A27D]"
              />

              <button
                onClick={handleRunOcr}
                disabled={isScanningOcr}
                className="w-full py-3 bg-[#5A5A40] hover:bg-[#484833] text-white font-medium rounded-full shadow-2xs transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {isScanningOcr ? (
                  <span>Auditando contrato com OCR Gemini...</span>
                ) : (
                  <>
                    <Upload className="w-4 h-4 text-[#C5A27D]" />
                    <span>Executar Leitura OCR</span>
                  </>
                )}
              </button>

              {ocrResult && (
                <div className="p-4 rounded-[20px] bg-[#F9F8F4] border border-[#C5A27D]/40 space-y-2 mt-4">
                  <div className="flex items-center justify-between font-bold text-[#5A5A40]">
                    <span>{ocrResult.supplierName}</span>
                    <span>R$ {ocrResult.totalContractValue?.toLocaleString('pt-BR')}</span>
                  </div>
                  <p className="text-[11px] text-[#726E64]">Categoria: {ocrResult.category}</p>
                  <p className="text-[11px] text-[#726E64]">Cláusulas auditadas: {ocrResult.summaryNotes}</p>

                  <button
                    onClick={handleApplyOcrToFinancials}
                    className="w-full mt-2 py-2 bg-[#C5A27D] hover:bg-[#b08c68] text-white font-bold rounded-full transition-all cursor-pointer"
                  >
                    Confirmar e Lançar no Financeiro
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
