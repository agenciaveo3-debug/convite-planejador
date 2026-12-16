import React, { useState } from 'react';
import {
  Store,
  Plus,
  Search,
  Star,
  Phone,
  Mail,
  Instagram,
  MapPin,
  ExternalLink,
  ShieldCheck,
  Building,
  Map,
  LayoutGrid
} from 'lucide-react';
import { Supplier, SupplierCategory } from '../../types';
import { SuppliersMapView } from '../SuppliersMapView';

interface SuppliersViewProps {
  suppliers: Supplier[];
  onAddSupplier: (newSupplier: Supplier) => void;
  onUpdateSupplierStatus: (supplierId: string, status: Supplier['status']) => void;
}

export const SuppliersView: React.FC<SuppliersViewProps> = ({
  suppliers,
  onAddSupplier,
  onUpdateSupplierStatus,
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'both' | 'map' | 'grid'>('both');
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedSupplierForModal, setSelectedSupplierForModal] = useState<Supplier | null>(null);

  // New Supplier Form State
  const [name, setName] = useState('');
  const [category, setCategory] = useState<SupplierCategory>('Buffet');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [contractValue, setContractValue] = useState<number>(10000);

  const categories: SupplierCategory[] = [
    'Buffet',
    'Fotógrafo',
    'Filmagem',
    'DJ & Som',
    'Banda & Coral',
    'Cerimonial & Assessoria',
    'Decoração & Flores',
    'Convites & Papelaria',
    'Lembrancinhas',
    'Mobiliário & Louças',
    'Bar & Drinks',
    'Vallet & Segurança',
    'Iluminação & Gerador',
    'Cabine de Fotos & 360',
    'Espaço Kids',
    'Hotel & Transfer',
    'Celebrante & Cartório',
    'Vestido & Trajes',
    'Beleza & Dia da Noiva',
    'Lua de Mel',
  ];

  const filteredSuppliers = suppliers.filter((supplier) => {
    const matchesCat = activeCategory === 'all' || supplier.category === activeCategory;
    const matchesSearch =
      supplier.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      supplier.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      supplier.contactPerson.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleCreateSupplier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newSupplier: Supplier = {
      id: `sup-${Date.now()}`,
      name,
      category,
      contactPerson,
      phone,
      email,
      instagram: '@fornecedor',
      rating: 5.0,
      nps: 95,
      city: 'São Paulo - SP',
      address: address || 'São Paulo - SP',
      coordinates: {
        lat: -23.5600 + (Math.random() - 0.5) * 0.08,
        lng: -46.6800 + (Math.random() - 0.5) * 0.08,
      },
      startingPrice: contractValue,
      status: 'contratado',
      contractValue,
      paidValue: 0,
      notes: 'Cadastrado no CRM de fornecedores.',
      portfolioImages: [
        'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80',
      ],
    };

    onAddSupplier(newSupplier);
    setName('');
    setAddress('');
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white p-6 rounded-[32px] border border-[#E5E2DA] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5F5F0] text-[#5A5A40] text-xs font-bold mb-2 border border-[#E5E2DA]">
            <Store className="w-3.5 h-3.5 text-[#C5A27D]" />
            <span>CRM & Marketplace de Fornecedores</span>
          </div>
          <h2 className="text-xl font-serif italic font-bold text-[#5A5A40]">
            Pipeline de Contratações e Parceiros
          </h2>
          <p className="text-xs text-[#726E64] mt-1">
            Gerencie contatos, valores de contrato, notas de avaliação, status e localização geográfica.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* View Mode Toggle */}
          <div className="flex items-center gap-1 bg-[#F5F5F0] p-1 rounded-full border border-[#E5E2DA]">
            <button
              onClick={() => setViewMode('both')}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                viewMode === 'both'
                  ? 'bg-[#5A5A40] text-white shadow-2xs'
                  : 'text-[#726E64] hover:text-[#2D2926]'
              }`}
            >
              Ambos
            </button>
            <button
              onClick={() => setViewMode('map')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                viewMode === 'map'
                  ? 'bg-[#5A5A40] text-white shadow-2xs'
                  : 'text-[#726E64] hover:text-[#2D2926]'
              }`}
            >
              <Map className="w-3.5 h-3.5" />
              <span>Mapa</span>
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-[#5A5A40] text-white shadow-2xs'
                  : 'text-[#726E64] hover:text-[#2D2926]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Cards</span>
            </button>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 bg-[#5A5A40] hover:bg-[#484833] text-white font-medium text-xs px-4 py-2.5 rounded-full shadow-2xs transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#C5A27D]" />
            <span>Cadastrar Fornecedor</span>
          </button>
        </div>
      </div>

      {/* Category Scrollable Bar */}
      <div className="bg-white p-3 rounded-[24px] border border-[#E5E2DA] shadow-xs overflow-x-auto scrollbar-none">
        <div className="flex items-center gap-1.5 min-w-max">
          <button
            onClick={() => setActiveCategory('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
              activeCategory === 'all'
                ? 'bg-[#5A5A40] text-white font-semibold shadow-2xs'
                : 'bg-[#F5F5F0] hover:bg-[#F9F8F4] text-[#726E64]'
            }`}
          >
            Todas as Categorias
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                activeCategory === cat
                  ? 'bg-[#5A5A40] text-white font-semibold shadow-2xs'
                  : 'bg-[#F5F5F0] hover:bg-[#F9F8F4] text-[#726E64]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Search Input */}
      <div className="bg-white p-4 rounded-[24px] border border-[#E5E2DA] shadow-xs">
        <div className="relative w-full">
          <Search className="w-4 h-4 text-[#A39F94] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar fornecedor por nome, categoria ou pessoa de contato..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs pl-9 pr-4 py-2.5 rounded-full bg-[#F5F5F0] border-none text-[#2D2926] focus:outline-none focus:ring-1 focus:ring-[#C5A27D]"
          />
        </div>
      </div>

      {/* Map Visualization Component */}
      {(viewMode === 'both' || viewMode === 'map') && (
        <SuppliersMapView suppliers={filteredSuppliers} />
      )}

      {/* Suppliers Grid Cards */}
      {(viewMode === 'both' || viewMode === 'grid') && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredSuppliers.map((sup) => {
          const isContracted = sup.status === 'contratado' || sup.status === 'pago_total';
          return (
            <div
              key={sup.id}
              className="bg-white rounded-[32px] border border-[#E5E2DA] shadow-xs overflow-hidden flex flex-col justify-between hover:border-[#C5A27D] transition-all"
            >
              {/* Card Image Banner */}
              <div className="h-36 bg-[#F5F5F0] relative overflow-hidden">
                <img
                  src={sup.portfolioImages?.[0] || 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80'}
                  alt={sup.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                
                <div className="absolute top-3 left-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-md text-[#5A5A40]">
                    {sup.category}
                  </span>
                </div>

                <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between text-white">
                  <div>
                    <h3 className="font-serif italic font-bold text-sm text-white truncate max-w-[200px]">{sup.name}</h3>
                    <p className="text-[10px] text-white/80">{sup.contactPerson}</p>
                  </div>
                  <div className="flex items-center gap-1 text-amber-300 text-xs font-bold bg-black/40 px-2 py-0.5 rounded-full">
                    <Star className="w-3 h-3 fill-amber-300" />
                    <span>{sup.rating}</span>
                  </div>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-5 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#8C887D] flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-[#C5A27D]" />
                    {sup.city}
                  </span>
                  <span className="font-serif font-bold text-[#5A5A40]">
                    R$ {sup.contractValue.toLocaleString('pt-BR')}
                  </span>
                </div>

                <div className="space-y-1 text-[11px] text-[#726E64]">
                  <p className="flex items-center gap-1.5 truncate">
                    <Phone className="w-3 h-3 text-[#5A5A40]" />
                    {sup.phone}
                  </p>
                  <p className="flex items-center gap-1.5 truncate">
                    <Mail className="w-3 h-3 text-[#5A5A40]" />
                    {sup.email}
                  </p>
                </div>

                <div className="pt-2 border-t border-[#E5E2DA] flex items-center justify-between">
                  <span
                    className={`text-[9px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider ${
                      isContracted
                        ? 'bg-[#5A5A40] text-white'
                        : 'bg-[#F9F8F4] text-[#C5A27D] border border-[#C5A27D]/40'
                    }`}
                  >
                    {isContracted ? 'CONTRATADO' : 'EM ORÇAMENTO'}
                  </span>

                  <button
                    onClick={() =>
                      onUpdateSupplierStatus(
                        sup.id,
                        isContracted ? 'orcamento' : 'contratado'
                      )
                    }
                    className="text-[10px] font-bold text-[#5A5A40] hover:text-[#C5A27D] underline cursor-pointer"
                  >
                    {isContracted ? 'Mudar status' : 'Marcar Contratado'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      )}

      {/* Add Supplier Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-[#2D2926]/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-[32px] p-6 max-w-md w-full shadow-xl border border-[#E5E2DA] space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5E2DA] pb-3">
              <h3 className="font-serif italic font-bold text-[#5A5A40] text-base">Novo Fornecedor</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-[#A39F94] hover:text-[#2D2926] text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateSupplier} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-medium text-[#5A5A40] mb-1">Nome da Empresa / Profissional</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Espaço Jardins & Gastronomia"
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
                    {categories.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-[#5A5A40] mb-1">Valor Contrato (R$)</label>
                  <input
                    type="number"
                    value={contractValue}
                    onChange={(e) => setContractValue(Number(e.target.value))}
                    className="w-full p-3 rounded-full bg-[#F5F5F0] border-none text-[#2D2926] focus:ring-1 focus:ring-[#C5A27D]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-[#5A5A40] mb-1">Pessoa de Contato</label>
                  <input
                    type="text"
                    value={contactPerson}
                    onChange={(e) => setContactPerson(e.target.value)}
                    placeholder="Ex: Carlos Oliveira"
                    className="w-full p-3 rounded-full bg-[#F5F5F0] border-none text-[#2D2926] focus:ring-1 focus:ring-[#C5A27D]"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#5A5A40] mb-1">Telefone / WhatsApp</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(11) 98888-7777"
                    className="w-full p-3 rounded-full bg-[#F5F5F0] border-none text-[#2D2926] focus:ring-1 focus:ring-[#C5A27D]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-[#5A5A40] mb-1">E-mail</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="contato@empresa.com"
                  className="w-full p-3 rounded-full bg-[#F5F5F0] border-none text-[#2D2926] focus:ring-1 focus:ring-[#C5A27D]"
                />
              </div>

              <div>
                <label className="block font-medium text-[#5A5A40] mb-1">Endereço / Bairro (para exibição no mapa)</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Ex: Av. Rebouças, 1200 - Jardins, São Paulo - SP"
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

    </div>
  );
};
