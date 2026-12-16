import React, { useState } from 'react';
import {
  MapPin,
  Box,
  Plus
} from 'lucide-react';
import { LayoutElement } from '../../types';

interface LayoutViewProps {
  layoutElements: LayoutElement[];
  onUpdateElements: (elements: LayoutElement[]) => void;
}

export const LayoutView: React.FC<LayoutViewProps> = ({
  layoutElements,
  onUpdateElements,
}) => {
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [view3DMode, setView3DMode] = useState(false);

  const handleDragElement = (id: string, deltaX: number, deltaY: number) => {
    const updated = layoutElements.map((el) => {
      if (el.id === id) {
        return {
          ...el,
          x: Math.max(10, Math.min(700, el.x + deltaX)),
          y: Math.max(10, Math.min(450, el.y + deltaY)),
        };
      }
      return el;
    });
    onUpdateElements(updated);
  };

  const handleAddMesa = () => {
    const newMesa: LayoutElement = {
      id: `lay-${Date.now()}`,
      type: 'mesa_redonda',
      label: `Mesa ${layoutElements.length + 1}`,
      x: 300,
      y: 200,
      width: 80,
      height: 80,
      capacity: 8,
      color: '#C5A27D',
    };
    onUpdateElements([...layoutElements, newMesa]);
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white p-6 rounded-[32px] border border-[#E5E2DA] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5F5F0] text-[#5A5A40] text-xs font-bold mb-2 border border-[#E5E2DA]">
            <MapPin className="w-3.5 h-3.5 text-[#C5A27D]" />
            <span>Layout Interativo & Espaço 2D/3D</span>
          </div>
          <h2 className="text-xl font-serif italic font-bold text-[#5A5A40]">
            Planta Baixa do Salão & Pista de Dança
          </h2>
          <p className="text-xs text-[#726E64] mt-1">
            Posicione mesas, palco, pista de dança, bar e buffet no mapa interativo.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setView3DMode(!view3DMode)}
            className={`flex items-center gap-2 font-medium text-xs px-4 py-2.5 rounded-full shadow-2xs transition-all cursor-pointer ${
              view3DMode
                ? 'bg-[#5A5A40] text-white'
                : 'bg-[#F9F8F4] text-[#C5A27D] border border-[#C5A27D]/40 hover:bg-[#F5F5F0]'
            }`}
          >
            <Box className="w-4 h-4 text-[#C5A27D]" />
            <span>{view3DMode ? 'Alternar para Planta 2D' : 'Modo Isométrico 3D'}</span>
          </button>

          <button
            onClick={handleAddMesa}
            className="flex items-center gap-2 bg-[#5A5A40] hover:bg-[#484833] text-white font-medium text-xs px-4 py-2.5 rounded-full shadow-2xs transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#C5A27D]" />
            <span>Adicionar Mesa</span>
          </button>
        </div>
      </div>

      {/* Interactive Canvas Viewport */}
      <div className="bg-white p-6 rounded-[32px] border border-[#E5E2DA] shadow-xs space-y-4">
        <div className="flex items-center justify-between text-xs text-[#726E64]">
          <span className="font-serif italic font-bold text-[#5A5A40]">
            Estância das Orquídeas • Salão Principal (800m²)
          </span>
          <span className="text-[10px] bg-[#F5F5F0] px-3 py-1 rounded-full border border-[#E5E2DA]">
            Arraste os elementos para reposicionar
          </span>
        </div>

        {/* Canvas box */}
        <div className="relative w-full h-[480px] bg-[#FAF9F6] border-2 border-dashed border-[#E5E2DA] rounded-[24px] overflow-hidden">
          {layoutElements.map((el) => {
            const isSelected = selectedElementId === el.id;
            return (
              <div
                key={el.id}
                onClick={() => setSelectedElementId(el.id)}
                style={{
                  left: `${el.x}px`,
                  top: `${el.y}px`,
                  width: `${el.width}px`,
                  height: `${el.height}px`,
                }}
                className={`absolute rounded-2xl p-2 cursor-grab active:cursor-grabbing flex flex-col items-center justify-center text-center transition-shadow shadow-xs ${
                  isSelected
                    ? 'ring-2 ring-[#C5A27D] bg-white z-20'
                    : 'bg-white border border-[#E5E2DA]'
                }`}
              >
                <div
                  className="w-3 h-3 rounded-full mb-1"
                  style={{ backgroundColor: el.color || '#5A5A40' }}
                ></div>
                <span className="text-[10px] font-bold text-[#2D2926] leading-tight truncate w-full">
                  {el.label}
                </span>
                {el.capacity && (
                  <span className="text-[8px] text-[#8C887D]">
                    {el.capacity} pax
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
