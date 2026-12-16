import React, { useState } from 'react';
import {
  Users,
  Plus,
  QrCode,
  Send,
  CheckCircle,
  Search,
  LayoutGrid,
  Trash2,
  Check,
  MapPin,
  Sparkles,
  Clock,
  AlertTriangle,
  UserCheck,
  UserX,
  Phone,
  HelpCircle,
  Shuffle,
  CircleDot,
  Square
} from 'lucide-react';
import { Guest, SeatingTable } from '../../types';

interface GuestsViewProps {
  guests: Guest[];
  tables: SeatingTable[];
  onAddGuest: (guest: Guest) => void;
  onUpdateGuestStatus: (guestId: string, status: Guest['rsvpStatus']) => void;
  onAssignGuestToTable: (guestId: string, tableId: string) => void;
  onDeleteGuest: (guestId: string) => void;
}

export const GuestsView: React.FC<GuestsViewProps> = ({
  guests,
  tables,
  onAddGuest,
  onUpdateGuestStatus,
  onAssignGuestToTable,
  onDeleteGuest,
}) => {
  const [activeTab, setActiveTab] = useState<'list' | 'invitations' | 'seating'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [batchText, setBatchText] = useState('');
  const [batchGroup, setBatchGroup] = useState<Guest['group']>('Amigos Noiva');
  const [selectedQrGuest, setSelectedQrGuest] = useState<Guest | null>(null);

  // New guest form
  const [fullName, setFullName] = useState('');
  const [group, setGroup] = useState<Guest['group']>('Amigos Noiva');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('(16) 99108-3853');
  const [plusOnesCount, setPlusOnesCount] = useState(1);
  const [dietaryRestrictions, setDietaryRestrictions] = useState('Nenhuma');

  // RSVP Metrics Calculations
  const totalGuestsCount = guests.reduce((acc, g) => acc + 1 + (g.plusOnesCount || 0), 0);

  const confirmedGuests = guests.filter((g) => g.rsvpStatus === 'confirmado');
  const confirmedPeopleCount = confirmedGuests.reduce((acc, g) => acc + 1 + (g.plusOnesCount || 0), 0);

  const pendingGuests = guests.filter((g) => g.rsvpStatus === 'pendente');
  const pendingPeopleCount = pendingGuests.reduce((acc, g) => acc + 1 + (g.plusOnesCount || 0), 0);

  const declinedGuests = guests.filter((g) => g.rsvpStatus === 'recusado');
  const declinedPeopleCount = declinedGuests.reduce((acc, g) => acc + 1 + (g.plusOnesCount || 0), 0);

  // Unassigned Guests for Seating Map
  const unassignedGuests = guests.filter((g) => !g.tableId || g.tableId === '');

  const filteredGuests = guests.filter((g) => {
    const term = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !term ||
      g.fullName.toLowerCase().includes(term) ||
      g.email.toLowerCase().includes(term) ||
      g.phone.includes(term) ||
      g.group.toLowerCase().includes(term) ||
      (g.dietaryRestrictions && g.dietaryRestrictions.toLowerCase().includes(term));

    const matchesGroup = groupFilter === 'all' || g.group === groupFilter;
    const matchesStatus = statusFilter === 'all' || g.rsvpStatus === statusFilter;
    return matchesQuery && matchesGroup && matchesStatus;
  });

  const handleCreateGuest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return;

    const newGuest: Guest = {
      id: `g-${Date.now()}`,
      fullName: fullName.trim(),
      group,
      email: email.trim() || `${fullName.toLowerCase().replace(/\s+/g, '.')}@convidado.com`,
      phone: phone.trim() || '(16) 99108-3853',
      isChild: false,
      isElderly: false,
      rsvpStatus: 'pendente',
      plusOnesCount,
      dietaryRestrictions,
      qrCodeToken: `WOS-GUEST-${Math.floor(Math.random() * 8999 + 1000)}`,
    };

    onAddGuest(newGuest);
    setFullName('');
    setShowAddModal(false);
  };

  const handleBatchImport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!batchText.trim()) return;

    // Split lines or commas
    const lines = batchText
      .split(/[\n,;]+/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    lines.forEach((name, index) => {
      const newGuest: Guest = {
        id: `g-${Date.now()}-${index}`,
        fullName: name,
        group: batchGroup,
        email: `${name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '.')}@convidado.com`,
        phone: '(16) 99108-3853',
        isChild: false,
        isElderly: false,
        rsvpStatus: 'pendente',
        plusOnesCount: 0,
        dietaryRestrictions: 'Nenhuma',
        qrCodeToken: `WOS-GUEST-${Math.floor(Math.random() * 8999 + 1000)}`,
      };
      onAddGuest(newGuest);
    });

    setBatchText('');
    setShowBatchModal(false);
  };

  const sendWhatsappReminder = (guest: Guest) => {
    const message = encodeURIComponent(
      `Olá ${guest.fullName}! 💍 Os noivos Sofia & Gabriel gostariam de confirmar sua presença no casamento! Por favor, acesse seu convite digital ou responda a esta mensagem.`
    );
    // WhatsApp number configured for reminders: 16991083853
    const targetPhone = '16991083853';
    const cleanGuestPhone = guest.phone ? guest.phone.replace(/\D/g, '') : '';
    const phoneToUse = cleanGuestPhone.length >= 10 ? cleanGuestPhone : targetPhone;
    const finalPhone = phoneToUse.startsWith('55') ? phoneToUse : `55${phoneToUse}`;
    window.open(`https://wa.me/${finalPhone}?text=${message}`, '_blank');
  };

  const handleAutoAssignUnassigned = () => {
    let unassignedList = [...unassignedGuests];
    tables.forEach((tbl) => {
      const seatedCount = guests.filter((g) => g.tableId === tbl.id).length;
      let availableSeats = tbl.capacity - seatedCount;

      while (availableSeats > 0 && unassignedList.length > 0) {
        const guestToAssign = unassignedList.shift();
        if (guestToAssign) {
          onAssignGuestToTable(guestToAssign.id, tbl.id);
          availableSeats--;
        }
      }
    });
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white p-6 rounded-[32px] border border-[#E5E2DA] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5F5F0] text-[#5A5A40] text-xs font-bold mb-2 border border-[#E5E2DA]">
            <Users className="w-3.5 h-3.5 text-[#C5A27D]" />
            <span>Gestão de Convidados, RSVP & Salão</span>
          </div>
          <h2 className="text-xl font-serif italic font-bold text-[#5A5A40]">
            Lista de Convidados & Mapa de Mesas do Salão
          </h2>
          <p className="text-xs text-[#726E64] mt-1">
            Controle do status do RSVP, acompanhantes, QR Code individual e disposição física das mesas.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowBatchModal(true)}
            className="flex items-center gap-1.5 bg-[#F5F5F0] hover:bg-[#E5E2DA] text-[#5A5A40] font-bold text-xs px-3.5 py-2.5 rounded-full border border-[#E5E2DA] transition-all cursor-pointer"
            title="Colar lista de nomes em texto puro para criação em lote"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#C5A27D]" />
            <span>Importar em Lote (Texto)</span>
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 bg-[#5A5A40] hover:bg-[#484833] text-white font-medium text-xs px-4 py-2.5 rounded-full shadow-2xs transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#C5A27D]" />
            <span>Novo Convidado</span>
          </button>
        </div>
      </div>

      {/* RSVP Summary Counter Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        
        {/* Total Guests */}
        <div className="bg-white p-4 rounded-[24px] border border-[#E5E2DA] shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold text-[#8C887D] tracking-wider">Total Convidados</span>
            <div className="p-2 rounded-xl bg-[#F5F5F0] text-[#5A5A40]">
              <Users className="w-4 h-4 text-[#C5A27D]" />
            </div>
          </div>
          <div className="mt-2">
            <p className="text-2xl font-serif font-bold text-[#5A5A40]">{totalGuestsCount}</p>
            <p className="text-[10px] text-[#726E64] mt-0.5">{guests.length} convites titulares</p>
          </div>
        </div>

        {/* Confirmed RSVP */}
        <div className="bg-emerald-50/50 p-4 rounded-[24px] border border-emerald-200 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold text-emerald-900 tracking-wider">Confirmados</span>
            <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700">
              <UserCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <p className="text-2xl font-serif font-bold text-emerald-950">{confirmedPeopleCount}</p>
            <p className="text-[10px] text-emerald-700 font-medium mt-0.5">{confirmedGuests.length} convites confirmados</p>
          </div>
        </div>

        {/* PENDING RSVP CARD - PROMINENT HIGHLIGHT */}
        <div 
          onClick={() => {
            setActiveTab('list');
            setStatusFilter(statusFilter === 'pendente' ? 'all' : 'pendente');
          }}
          className={`p-4 rounded-[24px] border transition-all cursor-pointer shadow-xs flex flex-col justify-between ${
            statusFilter === 'pendente'
              ? 'bg-amber-100 border-amber-400 ring-2 ring-amber-400/50'
              : 'bg-amber-50/80 border-amber-300/80 hover:bg-amber-100/60'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold text-amber-900 tracking-wider flex items-center gap-1">
              <AlertTriangle className="w-3 h-3 text-amber-600 animate-pulse" />
              <span>RSVP Pendente</span>
            </span>
            <div className="p-1.5 rounded-xl bg-amber-200/80 text-amber-900 font-bold text-[10px] px-2 border border-amber-300">
              {pendingGuests.length} Convites
            </div>
          </div>
          <div className="mt-2">
            <div className="flex items-baseline gap-2">
              <p className="text-2xl font-serif font-bold text-amber-950">{pendingPeopleCount}</p>
              <span className="text-[11px] font-bold text-amber-800">pessoas</span>
            </div>
            <p className="text-[10px] text-amber-800 font-medium mt-0.5 flex items-center justify-between">
              <span>Aguardando resposta</span>
              <span className="underline font-bold text-amber-900">Filtrar →</span>
            </p>
          </div>
        </div>

        {/* Declined RSVP */}
        <div className="bg-rose-50/40 p-4 rounded-[24px] border border-rose-200/60 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold text-rose-800 tracking-wider">Recusados</span>
            <div className="p-2 rounded-xl bg-rose-100/60 text-rose-700">
              <UserX className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <p className="text-2xl font-serif font-bold text-rose-950">{declinedPeopleCount}</p>
            <p className="text-[10px] text-rose-700 font-medium mt-0.5">{declinedGuests.length} convites declinados</p>
          </div>
        </div>

      </div>

      {/* Navigation Subtabs */}
      <div className="flex items-center justify-between border-b border-[#E5E2DA] pb-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('list')}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'list'
                ? 'bg-[#5A5A40] text-white shadow-2xs'
                : 'bg-[#F5F5F0] text-[#726E64] hover:bg-[#F9F8F4]'
            }`}
          >
            Lista de Convidados ({guests.length})
          </button>
          <button
            onClick={() => setActiveTab('seating')}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'seating'
                ? 'bg-[#5A5A40] text-white shadow-2xs'
                : 'bg-[#F5F5F0] text-[#726E64] hover:bg-[#F9F8F4]'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5 text-[#C5A27D]" />
            <span>Mapa de Mesas do Salão ({tables.length})</span>
            {unassignedGuests.length > 0 && (
              <span className="bg-amber-200 text-amber-900 text-[10px] font-bold px-2 py-0.2 rounded-full border border-amber-300">
                {unassignedGuests.length} sem mesa
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('invitations')}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'invitations'
                ? 'bg-[#5A5A40] text-white shadow-2xs'
                : 'bg-[#F5F5F0] text-[#726E64] hover:bg-[#F9F8F4]'
            }`}
          >
            Convite Digital & QR Code
          </button>
        </div>

        {statusFilter === 'pendente' && (
          <button
            onClick={() => setStatusFilter('all')}
            className="text-xs font-bold text-amber-900 bg-amber-100 hover:bg-amber-200 px-3 py-1 rounded-full border border-amber-300 transition-colors cursor-pointer flex items-center gap-1"
          >
            <span>Filtro Ativo: Apenas Pendentes</span>
            <span>✕</span>
          </button>
        )}
      </div>

      {/* TAB 1: LIST & RSVP */}
      {activeTab === 'list' && (
        <div className="space-y-4">
          
          {/* Filters Bar */}
          <div className="bg-white p-4 rounded-[24px] border border-[#E5E2DA] shadow-xs flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full flex items-center">
              <Search className="w-4 h-4 text-[#A39F94] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar por nome, e-mail ou telefone em tempo real..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs pl-9 pr-20 py-2.5 rounded-full bg-[#F5F5F0] border border-[#E5E2DA] text-[#2D2926] focus:outline-none focus:ring-1 focus:ring-[#C5A27D] transition-all"
              />
              {searchQuery ? (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-[#8C887D] hover:text-[#2D2926] bg-[#E5E2DA] hover:bg-[#D5D2CA] w-5 h-5 rounded-full flex items-center justify-center transition-all cursor-pointer"
                  title="Limpar pesquisa"
                >
                  ✕
                </button>
              ) : (
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-[#8C887D] bg-[#E5E2DA]/60 px-2 py-0.5 rounded-full">
                  {filteredGuests.length}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select
                value={groupFilter}
                onChange={(e) => setGroupFilter(e.target.value)}
                className="text-xs px-3.5 py-2.5 rounded-full bg-[#F5F5F0] border-none text-[#2D2926] focus:ring-1 focus:ring-[#C5A27D] cursor-pointer font-medium"
              >
                <option value="all">Todos os Grupos</option>
                <option value="Família Noiva">Família Noiva</option>
                <option value="Família Noivo">Família Noivo</option>
                <option value="Padrinhos / VIP">Padrinhos / VIP</option>
                <option value="Amigos Noiva">Amigos Noiva</option>
                <option value="Amigos Noivo">Amigos Noivo</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className={`text-xs px-3.5 py-2.5 rounded-full border-none font-bold focus:ring-1 focus:ring-[#C5A27D] cursor-pointer ${
                  statusFilter === 'pendente' 
                    ? 'bg-amber-100 text-amber-900 border border-amber-300'
                    : 'bg-[#F5F5F0] text-[#2D2926]'
                }`}
              >
                <option value="all">Todos os Status RSVP</option>
                <option value="confirmado">Confirmados</option>
                <option value="pendente">⚠️ Pendentes de Confirmação</option>
                <option value="recusado">Recusados</option>
              </select>
            </div>
          </div>

          {/* Guest Cards with Visual Highlight for Pending RSVP */}
          <div className="bg-white rounded-[32px] border border-[#E5E2DA] shadow-xs overflow-hidden divide-y divide-[#E5E2DA]">
            {filteredGuests.length === 0 ? (
              <div className="p-8 text-center text-[#8C887D] space-y-2">
                <Users className="w-8 h-8 text-[#C5A27D] mx-auto opacity-50" />
                <p className="text-xs font-bold text-[#5A5A40]">Nenhum convidado encontrado para os filtros selecionados.</p>
              </div>
            ) : (
              filteredGuests.map((g) => {
                const isConfirmed = g.rsvpStatus === 'confirmado';
                const isPending = g.rsvpStatus === 'pendente';
                const assignedTable = tables.find((t) => t.id === g.tableId);

                return (
                  <div
                    key={g.id}
                    className={`p-4 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isPending
                        ? 'bg-amber-50/50 border-l-4 border-l-amber-500 hover:bg-amber-100/40'
                        : isConfirmed
                        ? 'bg-emerald-50/20 hover:bg-emerald-50/40'
                        : 'hover:bg-[#F9F8F4]'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-xs font-bold text-[#2D2926]">{g.fullName}</p>
                        
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#F5F5F0] text-[#5A5A40] font-medium border border-[#E5E2DA]">
                          {g.group}
                        </span>

                        {/* Visual Badge for Pending vs Confirmed */}
                        {isPending && (
                          <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold border border-amber-300/80 flex items-center gap-1 shadow-2xs">
                            <AlertTriangle className="w-3 h-3 text-amber-600 shrink-0" />
                            <span>RSVP PENDENTE</span>
                          </span>
                        )}

                        {isConfirmed && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold border border-emerald-200 flex items-center gap-1">
                            <CheckCircle className="w-3 h-3 text-emerald-600 shrink-0" />
                            <span>Confirmado</span>
                          </span>
                        )}

                        {assignedTable ? (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#F5F5F0] text-[#5A5A40] font-bold border border-[#E5E2DA] flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-[#C5A27D]" />
                            <span>{assignedTable.name}</span>
                          </span>
                        ) : (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 italic">
                            Sem mesa definida
                          </span>
                        )}
                      </div>

                      <p className="text-[11px] text-[#726E64]">
                        Acompanhantes: <strong>+{g.plusOnesCount}</strong> • Restrição: {g.dietaryRestrictions || 'Nenhuma'}
                      </p>
                      <p className="text-[10px] text-[#A39F94]">
                        {g.email} • {g.phone}
                      </p>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-2 flex-wrap">
                      
                      {/* WhatsApp Reminder Button for Pending Guests */}
                      {isPending && (
                        <button
                          onClick={() => sendWhatsappReminder(g)}
                          className="text-[10px] px-3 py-1.5 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold border border-amber-300 transition-all cursor-pointer flex items-center gap-1.5"
                          title="Enviar Lembrete Amigável de RSVP por WhatsApp"
                        >
                          <Phone className="w-3 h-3 text-amber-700" />
                          <span>Lembrete WhatsApp</span>
                        </button>
                      )}

                      {/* Status Toggle Button */}
                      <button
                        onClick={() =>
                          onUpdateGuestStatus(
                            g.id,
                            isConfirmed ? 'pendente' : 'confirmado'
                          )
                        }
                        className={`text-[10px] px-3.5 py-1.5 rounded-full font-bold uppercase tracking-wider transition-all cursor-pointer ${
                          isConfirmed
                            ? 'bg-[#5A5A40] text-white shadow-2xs'
                            : 'bg-white text-amber-900 border-2 border-amber-400 hover:bg-amber-50 shadow-2xs'
                        }`}
                      >
                        {isConfirmed ? 'CONFIRMADO ✓' : 'CONFIRMAR RSVP'}
                      </button>

                      <button
                        onClick={() => setSelectedQrGuest(g)}
                        className="p-2 text-[#5A5A40] hover:bg-[#F5F5F0] rounded-full border border-[#E5E2DA] transition-colors cursor-pointer"
                        title="Ver QR Code do Convite"
                      >
                        <QrCode className="w-4 h-4 text-[#C5A27D]" />
                      </button>

                      <button
                        onClick={() => onDeleteGuest(g.id)}
                        className="text-[#A39F94] hover:text-rose-600 p-1.5 rounded-full transition-colors cursor-pointer"
                        title="Excluir Convidado"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

        </div>
      )}

      {/* TAB 2: SEATING MAP & FLOOR PLAN */}
      {activeTab === 'seating' && (
        <div className="space-y-6">
          
          {/* Top Bar for Seating Map */}
          <div className="bg-white p-5 rounded-[28px] border border-[#E5E2DA] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="font-serif italic font-bold text-[#5A5A40] text-base flex items-center gap-2">
                <LayoutGrid className="w-4 h-4 text-[#C5A27D]" />
                <span>Mapa de Mesas do Salão (Floor Plan)</span>
              </h3>
              <p className="text-xs text-[#726E64] mt-0.5">
                Organização espacial por mesa (`tableId`). Mova convidados ou aloque os pendentes com 1 clique.
              </p>
            </div>

            <div className="flex items-center gap-3">
              {unassignedGuests.length > 0 && (
                <button
                  onClick={handleAutoAssignUnassigned}
                  className="text-xs bg-[#F9F8F4] hover:bg-[#F5F5F0] text-[#5A5A40] font-bold px-3.5 py-2 rounded-full border border-[#E5E2DA] transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <Shuffle className="w-3.5 h-3.5 text-[#C5A27D]" />
                  <span>Auto-alocar Sem Mesa ({unassignedGuests.length})</span>
                </button>
              )}
            </div>
          </div>

          {/* Section for Unassigned Guests */}
          {unassignedGuests.length > 0 && (
            <div className="bg-amber-50/70 border-2 border-dashed border-amber-300 rounded-[28px] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <h4 className="text-xs font-bold text-amber-950 uppercase tracking-wider">
                    Convidados sem Mesa Definida ({unassignedGuests.length})
                  </h4>
                </div>
                <span className="text-[11px] text-amber-800 font-medium">
                  Selecione uma mesa no menu suspenso abaixo de cada convidado
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {unassignedGuests.map((g) => (
                  <div
                    key={g.id}
                    className="p-3 rounded-2xl bg-white border border-amber-200 shadow-2xs space-y-2 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#2D2926]">{g.fullName}</span>
                        <span className="text-[9px] px-2 py-0.5 rounded-full bg-[#F5F5F0] font-medium text-[#5A5A40]">
                          +{g.plusOnesCount} ac.
                        </span>
                      </div>
                      <p className="text-[10px] text-[#726E64]">{g.group}</p>
                    </div>

                    <div className="pt-1.5 border-t border-amber-100 flex items-center gap-2">
                      <span className="text-[10px] font-bold text-amber-900 shrink-0">Alocar em:</span>
                      <select
                        value={g.tableId || ''}
                        onChange={(e) => onAssignGuestToTable(g.id, e.target.value)}
                        className="w-full text-xs p-1.5 rounded-xl bg-amber-50 border border-amber-300 font-semibold text-amber-950 focus:outline-none focus:ring-1 focus:ring-amber-500 cursor-pointer"
                      >
                        <option value="">Escolher Mesa...</option>
                        {tables.map((t) => {
                          const seated = guests.filter((x) => x.tableId === t.id).length;
                          return (
                            <option key={t.id} value={t.id}>
                              {t.name} ({seated}/{t.capacity})
                            </option>
                          );
                        })}
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Table Cards Floor Plan Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {tables.map((tbl) => {
              const seatedGuests = guests.filter((g) => g.tableId === tbl.id);
              const capacityPercent = Math.min(100, Math.round((seatedGuests.length / tbl.capacity) * 100));
              const isFull = seatedGuests.length >= tbl.capacity;

              return (
                <div
                  key={tbl.id}
                  className="bg-white p-5 rounded-[28px] border border-[#E5E2DA] shadow-xs space-y-4 flex flex-col justify-between hover:shadow-md transition-shadow"
                >
                  {/* Table Header */}
                  <div className="space-y-2 border-b border-[#E5E2DA] pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="p-2 rounded-xl bg-[#F5F5F0] text-[#5A5A40]">
                          {tbl.shape === 'round' ? (
                            <CircleDot className="w-4 h-4 text-[#C5A27D]" />
                          ) : (
                            <Square className="w-4 h-4 text-[#C5A27D]" />
                          )}
                        </div>
                        <div>
                          <h4 className="font-serif font-bold text-sm text-[#5A5A40]">{tbl.name}</h4>
                          <span className="text-[10px] text-[#8C887D] font-medium uppercase tracking-wider">
                            Formato: {tbl.shape === 'round' ? 'Mesa Redonda' : tbl.shape === 'vip' ? 'Mesa VIP' : 'Retangular'}
                          </span>
                        </div>
                      </div>

                      <span className={`text-[10px] uppercase font-bold px-2.5 py-1 rounded-full border ${
                        isFull 
                          ? 'bg-amber-50 text-amber-800 border-amber-200' 
                          : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      }`}>
                        {seatedGuests.length} / {tbl.capacity} Lugares
                      </span>
                    </div>

                    {/* Capacity Progress Bar */}
                    <div className="w-full bg-[#F5F5F0] h-1.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          isFull ? 'bg-amber-500' : 'bg-[#5A5A40]'
                        }`}
                        style={{ width: `${capacityPercent}%` }}
                      />
                    </div>
                  </div>

                  {/* List of Guests at this table */}
                  <div className="space-y-2 min-h-[120px] flex-1">
                    <p className="text-[10px] uppercase tracking-wider font-bold text-[#8C887D]">
                      Convidados nesta mesa ({seatedGuests.length}):
                    </p>

                    {seatedGuests.length === 0 ? (
                      <div className="p-4 rounded-xl bg-[#F9F8F4] border border-dashed border-[#E5E2DA] text-center text-[11px] text-[#A39F94] italic">
                        Nenhum convidado alocado nesta mesa ainda.
                      </div>
                    ) : (
                      seatedGuests.map((g) => {
                        const isPending = g.rsvpStatus === 'pendente';
                        return (
                          <div
                            key={g.id}
                            className={`p-2.5 rounded-xl border flex items-center justify-between text-xs transition-colors ${
                              isPending
                                ? 'bg-amber-50/70 border-amber-200'
                                : 'bg-[#F5F5F0]/80 border-[#E5E2DA]'
                            }`}
                          >
                            <div className="space-y-0.5">
                              <div className="flex items-center gap-1.5">
                                <span className="font-bold text-[#2D2926] text-[11px]">{g.fullName}</span>
                                {isPending ? (
                                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-200 text-amber-900 font-bold">
                                    RSVP Pendente
                                  </span>
                                ) : (
                                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 font-bold">
                                    Confirmado
                                  </span>
                                )}
                              </div>
                              <p className="text-[10px] text-[#726E64]">
                                {g.group} • +{g.plusOnesCount} ac.
                              </p>
                            </div>

                            <button
                              onClick={() => onAssignGuestToTable(g.id, '')}
                              className="text-[10px] text-rose-600 hover:text-rose-800 font-bold hover:underline cursor-pointer p-1"
                              title="Remover Convidado da Mesa"
                            >
                              Remover
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Add Guest to Table Dropdown */}
                  <div className="pt-3 border-t border-[#E5E2DA]">
                    <label className="block text-[10px] font-bold text-[#8C887D] uppercase tracking-wider mb-1">
                      Adicionar Convidado a esta Mesa:
                    </label>
                    <select
                      value=""
                      onChange={(e) => {
                        if (e.target.value) {
                          onAssignGuestToTable(e.target.value, tbl.id);
                        }
                      }}
                      className="w-full text-xs p-2 rounded-xl bg-[#F5F5F0] border border-[#E5E2DA] text-[#5A5A40] font-medium focus:ring-1 focus:ring-[#C5A27D] cursor-pointer"
                    >
                      <option value="">Selecione um Convidado...</option>
                      {guests
                        .filter((g) => g.tableId !== tbl.id)
                        .map((g) => (
                          <option key={g.id} value={g.id}>
                            {g.fullName} ({g.group}) {g.tableId ? '• Mudar de Mesa' : '• Sem Mesa'}
                          </option>
                        ))}
                    </select>
                  </div>

                </div>
              );
            })}
          </div>

        </div>
      )}

      {/* TAB 3: INVITATIONS & QR CODES */}
      {activeTab === 'invitations' && (
        <div className="bg-white p-6 rounded-[32px] border border-[#E5E2DA] shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#E5E2DA] pb-3">
            <h3 className="font-serif italic font-bold text-[#5A5A40] text-sm">
              Envio de Convites Digitais & QR Code
            </h3>
            <span className="text-xs text-[#8C887D] font-bold">Convites Individuais Ativos</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {guests.map((g) => (
              <div
                key={g.id}
                className="p-4 rounded-[24px] bg-[#F9F8F4] border border-[#E5E2DA] space-y-3 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-serif font-bold text-[#5A5A40]">{g.fullName}</span>
                    <span className="text-[9px] uppercase font-bold text-[#C5A27D] bg-white px-2 py-0.5 rounded-full border border-[#E5E2DA]">
                      {g.qrCodeToken}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#726E64]">{g.email}</p>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-[#E5E2DA]">
                  <button
                    onClick={() => setSelectedQrGuest(g)}
                    className="flex-1 py-1.5 bg-white border border-[#E5E2DA] text-[#5A5A40] font-bold text-[10px] rounded-full hover:bg-[#F5F5F0] transition-colors cursor-pointer flex items-center justify-center gap-1"
                  >
                    <QrCode className="w-3.5 h-3.5 text-[#C5A27D]" />
                    <span>Ver QR Code</span>
                  </button>
                  <button
                    onClick={() => sendWhatsappReminder(g)}
                    className="py-1.5 px-3 bg-[#5A5A40] text-white font-bold text-[10px] rounded-full hover:bg-[#484833] transition-colors cursor-pointer flex items-center gap-1"
                  >
                    <Send className="w-3 h-3 text-[#C5A27D]" />
                    <span>WhatsApp</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add Guest Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-[#2D2926]/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-[32px] p-6 max-w-md w-full shadow-xl border border-[#E5E2DA] space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5E2DA] pb-3">
              <h3 className="font-serif italic font-bold text-[#5A5A40] text-base">Novo Convidado</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-[#A39F94] hover:text-[#2D2926] text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateGuest} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-medium text-[#5A5A40] mb-1">Nome Completo</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ex: Dra. Juliana Siqueira"
                  className="w-full p-3 rounded-full bg-[#F5F5F0] border-none text-[#2D2926] focus:ring-1 focus:ring-[#C5A27D]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-[#5A5A40] mb-1">Grupo</label>
                  <select
                    value={group}
                    onChange={(e) => setGroup(e.target.value as any)}
                    className="w-full p-3 rounded-full bg-[#F5F5F0] border-none text-[#2D2926] focus:ring-1 focus:ring-[#C5A27D]"
                  >
                    <option value="Família Noiva">Família Noiva</option>
                    <option value="Família Noivo">Família Noivo</option>
                    <option value="Padrinhos / VIP">Padrinhos / VIP</option>
                    <option value="Amigos Noiva">Amigos Noiva</option>
                    <option value="Amigos Noivo">Amigos Noivo</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-[#5A5A40] mb-1">Acompanhantes (+N)</label>
                  <input
                    type="number"
                    value={plusOnesCount}
                    onChange={(e) => setPlusOnesCount(Number(e.target.value))}
                    className="w-full p-3 rounded-full bg-[#F5F5F0] border-none text-[#2D2926] focus:ring-1 focus:ring-[#C5A27D]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-[#5A5A40] mb-1">E-mail</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="convidado@email.com"
                    className="w-full p-3 rounded-full bg-[#F5F5F0] border-none text-[#2D2926] focus:ring-1 focus:ring-[#C5A27D]"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#5A5A40] mb-1">Telefone / WhatsApp</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(11) 99999-9999"
                    className="w-full p-3 rounded-full bg-[#F5F5F0] border-none text-[#2D2926] focus:ring-1 focus:ring-[#C5A27D]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-[#5A5A40] mb-1">Restrições Alimentares</label>
                <input
                  type="text"
                  value={dietaryRestrictions}
                  onChange={(e) => setDietaryRestrictions(e.target.value)}
                  placeholder="Ex: Vegetariano, Sem lactose, Intolerante a glúten"
                  className="w-full p-3 rounded-full bg-[#F5F5F0] border-none text-[#2D2926] focus:ring-1 focus:ring-[#C5A27D]"
                />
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

      {/* Batch Import Modal */}
      {showBatchModal && (
        <div className="fixed inset-0 z-50 bg-[#2D2926]/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-[32px] p-6 max-w-lg w-full shadow-xl border border-[#E5E2DA] space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5E2DA] pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#C5A27D]" />
                <h3 className="font-serif italic font-bold text-[#5A5A40] text-base">
                  Importar Lista de Convidados em Lote
                </h3>
              </div>
              <button
                onClick={() => setShowBatchModal(false)}
                className="text-[#A39F94] hover:text-[#2D2926] text-xs cursor-pointer font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleBatchImport} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-[#5A5A40] mb-1">
                  Cole aqui a lista de nomes (um por linha ou separados por vírgula):
                </label>
                <textarea
                  rows={6}
                  value={batchText}
                  onChange={(e) => setBatchText(e.target.value)}
                  placeholder={`Exemplo:\nCarolina Mendes\nGustavo Alencar\nJuliana Siqueira\nFernando Castilho`}
                  className="w-full p-3.5 rounded-2xl bg-[#F5F5F0] border border-[#E5E2DA] text-[#2D2926] focus:ring-1 focus:ring-[#C5A27D] font-mono text-xs"
                  required
                />
                <p className="text-[10px] text-[#8C887D] mt-1">
                  Cada linha criará automaticamente um convidado com RSVP Pendente e número de WhatsApp pré-configurado.
                </p>
              </div>

              <div>
                <label className="block font-bold text-[#5A5A40] mb-1">Grupo Padrão para estes Convidados:</label>
                <select
                  value={batchGroup}
                  onChange={(e) => setBatchGroup(e.target.value as any)}
                  className="w-full p-3 rounded-full bg-[#F5F5F0] border border-[#E5E2DA] text-[#2D2926] focus:ring-1 focus:ring-[#C5A27D] font-medium"
                >
                  <option value="Família Noiva">Família Noiva</option>
                  <option value="Família Noivo">Família Noivo</option>
                  <option value="Padrinhos / VIP">Padrinhos / VIP</option>
                  <option value="Amigos Noiva">Amigos Noiva</option>
                  <option value="Amigos Noivo">Amigos Noivo</option>
                </select>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowBatchModal(false)}
                  className="px-4 py-2 rounded-full bg-[#F5F5F0] text-[#726E64] font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-[#5A5A40] hover:bg-[#484833] text-white font-bold flex items-center gap-1.5 shadow-2xs cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#C5A27D]" />
                  <span>Processar e Criar Convidados</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR Code Modal Preview */}
      {selectedQrGuest && (
        <div className="fixed inset-0 z-50 bg-[#2D2926]/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-[32px] p-6 max-w-sm w-full text-center shadow-2xl border border-[#E5E2DA] space-y-4">
            <h3 className="font-serif italic font-bold text-[#5A5A40] text-lg">Convite Digital de Casamento</h3>
            <p className="text-xs font-bold text-[#2D2926]">{selectedQrGuest.fullName}</p>

            <div className="p-6 bg-[#F9F8F4] border-2 border-dashed border-[#C5A27D] rounded-[24px] inline-block">
              <QrCode className="w-24 h-24 text-[#5A5A40] mx-auto" />
              <p className="text-[10px] font-mono text-[#C5A27D] mt-2 font-bold">{selectedQrGuest.qrCodeToken}</p>
            </div>

            <p className="text-[11px] text-[#726E64]">Apresente este QR Code na portaria da Estância das Orquídeas.</p>

            <button
              onClick={() => setSelectedQrGuest(null)}
              className="w-full py-2.5 bg-[#5A5A40] text-white font-bold rounded-full text-xs hover:bg-[#484833] transition-colors cursor-pointer"
            >
              Fechar
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

