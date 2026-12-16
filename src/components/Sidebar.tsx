import React, { useRef, useEffect } from 'react';
import {
  LayoutDashboard,
  Heart,
  CheckSquare,
  Bot,
  Store,
  DollarSign,
  Users,
  Clock,
  MapPin,
  Truck,
  Zap,
  Sparkles,
  Menu,
  X,
  ChevronRight
} from 'lucide-react';

export type TabId =
  | 'dashboard'
  | 'onboarding'
  | 'checklist'
  | 'ai_planner'
  | 'suppliers'
  | 'financial'
  | 'guests'
  | 'timeline'
  | 'layout'
  | 'operation'
  | 'digital_twin';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: TabId) => void;
  pendingTasksCount?: number;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
  onOpenMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  pendingTasksCount = 0,
  isOpenMobile = false,
  onCloseMobile,
  onOpenMobile,
}) => {
  const activeTabRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (activeTabRef.current) {
      activeTabRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center',
      });
    }
  }, [activeTab]);

  const menuItems: { id: TabId; label: string; icon: React.ReactNode; badge?: string | number; badgeBg?: string }[] = [
    {
      id: 'dashboard',
      label: 'Dashboard Executivo',
      icon: <LayoutDashboard className="w-4 h-4 flex-shrink-0" />,
    },
    {
      id: 'onboarding',
      label: 'Perfil & Descoberta',
      icon: <Heart className="w-4 h-4 flex-shrink-0" />,
    },
    {
      id: 'checklist',
      label: 'Checklist & Prazos',
      icon: <CheckSquare className="w-4 h-4 flex-shrink-0" />,
      badge: pendingTasksCount > 0 ? pendingTasksCount : undefined,
      badgeBg: 'bg-[#F5F5F0] text-[#5A5A40] border border-[#E5E2DA]',
    },
    {
      id: 'ai_planner',
      label: 'IA Wedding Planner',
      icon: <Bot className="w-4 h-4 flex-shrink-0" />,
      badge: 'GEMINI',
      badgeBg: 'bg-[#F9F8F4] text-[#C5A27D] border border-[#C5A27D]/40 font-bold',
    },
    {
      id: 'suppliers',
      label: 'Fornecedores & CRM',
      icon: <Store className="w-4 h-4 flex-shrink-0" />,
    },
    {
      id: 'financial',
      label: 'Financeiro & Contratos',
      icon: <DollarSign className="w-4 h-4 flex-shrink-0" />,
    },
    {
      id: 'guests',
      label: 'Convidados & Mesas',
      icon: <Users className="w-4 h-4 flex-shrink-0" />,
    },
    {
      id: 'timeline',
      label: 'Cronograma Minuto a Minuto',
      icon: <Clock className="w-4 h-4 flex-shrink-0" />,
    },
    {
      id: 'layout',
      label: 'Planta 2D/3D & Layout',
      icon: <MapPin className="w-4 h-4 flex-shrink-0" />,
    },
    {
      id: 'operation',
      label: 'Operação & Dia D',
      icon: <Truck className="w-4 h-4 flex-shrink-0" />,
    },
    {
      id: 'digital_twin',
      label: 'Automações & Analytics',
      icon: <Zap className="w-4 h-4 flex-shrink-0" />,
    },
  ];

  const activeItem = menuItems.find((item) => item.id === activeTab) || menuItems[0];

  return (
    <>
      {/* Mobile & Tablet Bar (under Top Navbar) */}
      <div className="lg:hidden w-full bg-white border-b border-[#E5E2DA] px-3 py-2 flex items-center justify-between z-20 shadow-2xs">
        <div className="flex items-center gap-2 min-w-0 pr-2">
          <span className="text-[10px] font-bold text-[#A39F94] uppercase tracking-wider flex-shrink-0">
            Aba Ativa:
          </span>
          <div className="flex items-center gap-2 bg-[#F5F5F0] border border-[#E5E2DA] px-2.5 py-1 rounded-xl text-xs font-medium text-[#5A5A40] truncate">
            <span className="text-[#5A5A40]">{activeItem.icon}</span>
            <span className="truncate font-semibold">{activeItem.label}</span>
            {activeItem.badge && (
              <span className={`text-[9px] px-1.5 py-0.2 rounded-full font-bold ${activeItem.badgeBg || 'bg-[#C5A27D] text-white'}`}>
                {activeItem.badge}
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenMobile}
          className="flex items-center gap-1.5 bg-[#5A5A40] hover:bg-[#484833] text-white text-xs font-medium px-3 py-1.5 rounded-xl transition-all shadow-2xs cursor-pointer flex-shrink-0 select-none"
        >
          <Menu className="w-3.5 h-3.5 text-[#C5A27D]" />
          <span>Menu Abas ({menuItems.length})</span>
          <ChevronRight className="w-3.5 h-3.5 text-white/70" />
        </button>
      </div>

      {/* Desktop Sidebar (lg screens) */}
      <aside className="hidden lg:flex w-64 bg-white text-[#2D2926] flex-shrink-0 min-h-[calc(100vh-73px)] p-3.5 border-r border-[#D5D0C1] flex-col justify-between z-20">
        <div>
          <div className="text-[10px] font-bold text-[#8C887D] uppercase tracking-[0.2em] px-3 mb-3">
            Navegação do Sistema
          </div>

          <nav className="flex flex-col gap-1">
            {menuItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  ref={isActive ? activeTabRef : null}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onTabChange(item.id);
                  }}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl text-xs font-medium transition-all cursor-pointer select-none text-left w-full ${
                    isActive
                      ? 'bg-[#5A5A40] text-white shadow-sm font-semibold border border-[#484833]'
                      : 'hover:bg-[#F5F3EC] hover:text-[#2D2926] text-[#605C52] border border-transparent'
                  }`}
                >
                  <span className={isActive ? 'text-[#C5A27D]' : 'text-[#8C887D]'}>
                    {item.icon}
                  </span>
                  <span className="truncate flex-1">{item.label}</span>
                  {item.badge && (
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full flex-shrink-0 ${
                        item.badgeBg || 'bg-[#F0EEE6] text-[#5A5A40] border border-[#D5D0C1]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer Banner inside desktop sidebar */}
        <div className="mt-6 border-t border-[#D5D0C1] pt-4 px-1">
          <div className="p-3.5 rounded-[20px] bg-[#FAF9F5] border border-[#D5D0C1] text-left shadow-2xs">
            <div className="flex items-center gap-1.5 text-xs font-serif italic font-bold text-[#5A5A40] mb-1">
              <Sparkles className="w-3.5 h-3.5 text-[#C5A27D]" />
              Suporte Natural AI
            </div>
            <p className="text-[11px] text-[#726E64] leading-relaxed">
              Assistente inteligente ativado para otimização contínua de cronograma e custos.
            </p>
          </div>
        </div>
      </aside>

      {/* Mobile & Tablet Slide-over Drawer Menu */}
      {isOpenMobile && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-start animate-in fade-in duration-200"
          onClick={onCloseMobile}
        >
          <div
            className="w-[300px] sm:w-[340px] max-w-[85vw] h-full bg-white text-[#2D2926] p-4 flex flex-col justify-between shadow-2xl overflow-y-auto animate-in slide-in-from-left duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              {/* Drawer Header */}
              <div className="flex items-center justify-between pb-3.5 mb-3 border-b border-[#E5E2DA]">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-[#5A5A40] flex items-center justify-center text-white font-serif italic font-bold text-sm shadow-xs">
                    W
                  </div>
                  <div>
                    <h3 className="font-serif italic font-bold text-sm text-[#5A5A40]">Navegação do Sistema</h3>
                    <p className="text-[10px] text-[#8C887D]">Menu do WeddingOS AI</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onCloseMobile}
                  className="p-2 rounded-xl text-[#726E64] hover:bg-[#F5F5F0] hover:text-[#2D2926] cursor-pointer transition-colors"
                  aria-label="Fechar Menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Vertical Menu List matching Desktop */}
              <nav className="flex flex-col gap-1.5">
                {menuItems.map((item) => {
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onTabChange(item.id);
                        if (onCloseMobile) onCloseMobile();
                      }}
                      className={`flex items-center justify-between px-3.5 py-3 rounded-2xl text-xs font-medium transition-all cursor-pointer text-left w-full ${
                        isActive
                          ? 'bg-[#5A5A40] text-white shadow-xs font-semibold'
                          : 'hover:bg-[#F5F5F0] text-[#2D2926] bg-[#FAF9F6] border border-[#E5E2DA]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0 pr-2">
                        <span className={isActive ? 'text-[#C5A27D]' : 'text-[#8C887D]'}>
                          {item.icon}
                        </span>
                        <span className="truncate">{item.label}</span>
                      </div>
                      {item.badge && (
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full flex-shrink-0 ${
                            item.badgeBg || 'bg-[#F5F5F0] text-[#726E64]'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Footer Support Box */}
            <div className="mt-6 border-t border-[#E5E2DA] pt-4">
              <div className="p-3.5 rounded-[20px] bg-[#F9F8F4] border border-[#E5E2DA] text-left">
                <div className="flex items-center gap-1.5 text-xs font-serif italic font-bold text-[#5A5A40] mb-1">
                  <Sparkles className="w-3.5 h-3.5 text-[#C5A27D]" />
                  Suporte Natural AI
                </div>
                <p className="text-[11px] text-[#726E64] leading-relaxed">
                  Assistente inteligente ativado para otimização contínua de cronograma e custos.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};


