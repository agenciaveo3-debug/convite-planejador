import React, { useState } from 'react';
import { APIProvider, Map, AdvancedMarker, InfoWindow, useAdvancedMarkerRef } from '@vis.gl/react-google-maps';
import { Supplier } from '../types';
import { MapPin, Phone, Mail, Star, ExternalLink, ShieldCheck, Navigation, Key, Info } from 'lucide-react';

interface SuppliersMapViewProps {
  suppliers: Supplier[];
  onSelectSupplier?: (supplier: Supplier) => void;
}

const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  '';

const hasValidKey = Boolean(API_KEY) && API_KEY !== 'YOUR_API_KEY';

// Default center (São Paulo / Cotia area where wedding vendors are located)
const DEFAULT_CENTER = { lat: -23.5700, lng: -46.7000 };

const SupplierMarkerItem: React.FC<{
  supplier: Supplier;
  isSelected: boolean;
  onSelect: () => void;
}> = ({ supplier, isSelected, onSelect }) => {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(false);

  const isContracted = supplier.status === 'contratado' || supplier.status === 'pago_total';
  const pos = supplier.coordinates || DEFAULT_CENTER;

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={pos}
        onClick={() => {
          setInfoOpen((prev) => !prev);
          onSelect();
        }}
        title={supplier.name}
      >
        <div
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full shadow-lg border cursor-pointer transition-all ${
            isSelected || infoOpen
              ? 'bg-[#2D2926] text-white border-[#C5A27D] scale-110 z-30'
              : isContracted
              ? 'bg-[#5A5A40] text-white border-white hover:scale-105'
              : 'bg-white text-[#5A5A40] border-[#E5E2DA] hover:scale-105'
          }`}
        >
          <div
            className={`w-2 h-2 rounded-full ${
              isContracted ? 'bg-[#C5A27D]' : 'bg-[#A39F94]'
            }`}
          />
          <span className="text-[11px] font-bold whitespace-nowrap">{supplier.name.split(' ')[0]}</span>
        </div>
      </AdvancedMarker>

      {infoOpen && (
        <InfoWindow anchor={marker} onCloseClick={() => setInfoOpen(false)}>
          <div className="p-2 max-w-[240px] space-y-2 text-[#2D2926] font-sans">
            <div className="flex items-center gap-2 border-b border-[#E5E2DA] pb-2">
              <img
                src={
                  supplier.portfolioImages?.[0] ||
                  'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=400&q=80'
                }
                alt={supplier.name}
                className="w-10 h-10 rounded-xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <span className="text-[9px] uppercase font-bold text-[#C5A27D] block truncate">
                  {supplier.category}
                </span>
                <h4 className="font-serif font-bold text-xs text-[#5A5A40] truncate">
                  {supplier.name}
                </h4>
              </div>
            </div>

            <div className="text-[11px] space-y-1 text-[#726E64]">
              {supplier.address && (
                <p className="flex items-start gap-1 leading-tight">
                  <MapPin className="w-3 h-3 text-[#C5A27D] flex-shrink-0 mt-0.5" />
                  <span>{supplier.address}</span>
                </p>
              )}
              <div className="flex items-center justify-between text-[10px] pt-1 border-t border-[#E5E2DA]">
                <span className="font-bold text-[#5A5A40]">
                  R$ {supplier.contractValue.toLocaleString('pt-BR')}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full font-bold uppercase text-[8px] ${
                    isContracted
                      ? 'bg-[#5A5A40] text-white'
                      : 'bg-[#F5F5F0] text-[#726E64]'
                  }`}
                >
                  {isContracted ? 'Contratado' : 'Orçamento'}
                </span>
              </div>
            </div>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export const SuppliersMapView: React.FC<SuppliersMapViewProps> = ({
  suppliers,
  onSelectSupplier,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Filter suppliers that have coordinates or assign default spread coordinates
  const mappedSuppliers = suppliers.map((sup, idx) => {
    if (sup.coordinates) return sup;
    // Fallback coordinates spread around SP
    const offsetLat = (idx % 3 - 1) * 0.025;
    const offsetLng = (Math.floor(idx / 3) % 3 - 1) * 0.025;
    return {
      ...sup,
      coordinates: {
        lat: DEFAULT_CENTER.lat + offsetLat,
        lng: DEFAULT_CENTER.lng + offsetLng,
      },
    };
  });

  const selectedSupplier = mappedSuppliers.find((s) => s.id === selectedId);

  return (
    <div className="bg-white rounded-[32px] border border-[#E5E2DA] shadow-xs overflow-hidden p-6 space-y-5">
      
      {/* Map Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E5E2DA] pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5F5F0] text-[#5A5A40] text-xs font-bold mb-1 border border-[#E5E2DA]">
            <MapPin className="w-3.5 h-3.5 text-[#C5A27D]" />
            <span>Mapa Geográfico de Fornecedores</span>
          </div>
          <h3 className="font-serif italic font-bold text-lg text-[#5A5A40]">
            Localização dos Parceiros em São Paulo & Região
          </h3>
          <p className="text-xs text-[#726E64]">
            Visualize a distância do espaço do evento em relação aos fornecedores contratados.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold text-[#5A5A40] bg-[#F5F5F0] px-3.5 py-1.5 rounded-full border border-[#E5E2DA]">
          <span className="w-2 h-2 rounded-full bg-[#C5A27D]"></span>
          <span>{mappedSuppliers.length} Fornecedores Mapeados</span>
        </div>
      </div>

      {/* Main Container: Map + Side Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Google Map Display (2 Cols) */}
        <div className="lg:col-span-2 relative h-[450px] rounded-[24px] overflow-hidden border border-[#E5E2DA] shadow-2xs">
          {hasValidKey ? (
            <APIProvider apiKey={API_KEY} version="weekly">
              <Map
                defaultCenter={DEFAULT_CENTER}
                defaultZoom={11}
                mapId="SUPPLIERS_MAP_ID"
                internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                style={{ width: '100%', height: '100%' }}
                gestureHandling="cooperative"
              >
                {mappedSuppliers.map((sup) => (
                  <SupplierMarkerItem
                    key={sup.id}
                    supplier={sup}
                    isSelected={selectedId === sup.id}
                    onSelect={() => {
                      setSelectedId(sup.id);
                      if (onSelectSupplier) onSelectSupplier(sup);
                    }}
                  />
                ))}
              </Map>
            </APIProvider>
          ) : (
            /* FALLBACK & API KEY NOTICE SCREEN */
            <div className="w-full h-full bg-[#FAF9F6] p-6 flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#F5F5F0] border border-[#E5E2DA] flex items-center justify-center text-[#5A5A40] shadow-2xs">
                <MapPin className="w-6 h-6 text-[#C5A27D]" />
              </div>
              <div className="max-w-md space-y-1.5">
                <h4 className="font-serif italic font-bold text-[#5A5A40] text-base">
                  Visualização Geográfica dos Fornecedores
                </h4>
                <p className="text-xs text-[#726E64]">
                  Para visualizar o mapa interativo completo no Google Maps, configure a chave de API nas configurações do projeto.
                </p>
              </div>

              {/* Instructions Box */}
              <div className="bg-white p-4 rounded-2xl border border-[#E5E2DA] text-left text-xs max-w-md space-y-2 text-[#5A5A40]">
                <div className="flex items-center gap-1.5 font-bold text-[#C5A27D]">
                  <Key className="w-4 h-4" />
                  <span>Como ativar o Google Maps:</span>
                </div>
                <ol className="list-decimal list-inside space-y-1 text-[11px] text-[#726E64]">
                  <li>Obtenha uma chave em <code>console.cloud.google.com</code></li>
                  <li>Abra <strong>Settings (⚙️)</strong> → <strong>Secrets</strong></li>
                  <li>Adicione <code>GOOGLE_MAPS_PLATFORM_KEY</code> com o valor da chave</li>
                </ol>
              </div>

              {/* Simulated Interactive Vendor Location Cards */}
              <div className="w-full pt-2">
                <p className="text-[10px] uppercase font-bold text-[#A39F94] mb-2">
                  Locais Mapeados na Região Metropolita de São Paulo & Cotia
                </p>
                <div className="flex flex-wrap gap-2 justify-center">
                  {mappedSuppliers.slice(0, 5).map((sup) => (
                    <button
                      key={sup.id}
                      onClick={() => setSelectedId(sup.id)}
                      className={`text-xs px-3 py-1.5 rounded-full border transition-all flex items-center gap-1.5 cursor-pointer ${
                        selectedId === sup.id
                          ? 'bg-[#5A5A40] text-white border-[#5A5A40]'
                          : 'bg-white text-[#2D2926] border-[#E5E2DA] hover:border-[#C5A27D]'
                      }`}
                    >
                      <MapPin className="w-3 h-3 text-[#C5A27D]" />
                      <span>{sup.name.split(' ')[0]} ({sup.city})</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar: Supplier Locations List */}
        <div className="space-y-3 flex flex-col h-[450px]">
          <div className="flex items-center justify-between text-xs font-bold text-[#5A5A40]">
            <span>Endereços & PONTOS DE INTERESSE</span>
            <span className="text-[10px] text-[#8C887D]">Clique para focar</span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 scrollbar-thin">
            {mappedSuppliers.map((sup) => {
              const isSelected = selectedId === sup.id;
              const isContracted = sup.status === 'contratado' || sup.status === 'pago_total';

              return (
                <div
                  key={sup.id}
                  onClick={() => {
                    setSelectedId(sup.id);
                    if (onSelectSupplier) onSelectSupplier(sup);
                  }}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 ${
                    isSelected
                      ? 'bg-[#F9F8F4] border-[#C5A27D] shadow-2xs'
                      : 'bg-[#FAF9F6] border-[#E5E2DA] hover:border-[#C5A27D]'
                  }`}
                >
                  <img
                    src={
                      sup.portfolioImages?.[0] ||
                      'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=400&q=80'
                    }
                    alt={sup.name}
                    className="w-12 h-12 rounded-xl object-cover flex-shrink-0 border border-[#E5E2DA]"
                  />

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[9px] uppercase font-bold text-[#C5A27D] truncate">
                        {sup.category}
                      </span>
                      <span
                        className={`text-[8px] font-bold px-2 py-0.5 rounded-full uppercase ${
                          isContracted
                            ? 'bg-[#5A5A40] text-white'
                            : 'bg-[#E5E2DA] text-[#726E64]'
                        }`}
                      >
                        {isContracted ? 'Contratado' : 'Em Cotação'}
                      </span>
                    </div>

                    <h4 className="font-serif font-bold text-xs text-[#5A5A40] truncate">
                      {sup.name}
                    </h4>

                    <p className="text-[11px] text-[#726E64] flex items-center gap-1 truncate">
                      <MapPin className="w-3 h-3 text-[#C5A27D] flex-shrink-0" />
                      <span>{sup.address || sup.city}</span>
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Selected Supplier Highlight Box */}
          {selectedSupplier && (
            <div className="p-3 bg-[#5A5A40] text-white rounded-2xl text-xs space-y-1 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="font-serif italic font-bold">{selectedSupplier.name}</span>
                <span className="text-[10px] text-[#C5A27D] font-mono font-bold">
                  R$ {selectedSupplier.contractValue.toLocaleString('pt-BR')}
                </span>
              </div>
              <p className="text-[10px] text-white/80 truncate">{selectedSupplier.address}</p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
