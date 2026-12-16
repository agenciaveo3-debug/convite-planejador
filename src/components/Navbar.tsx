import React, { useState } from 'react';
import {
  Sparkles,
  Heart,
  Clock,
  Bell,
  Download,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  Menu,
  X,
  LayoutDashboard,
  CheckSquare,
  Bot,
  Store,
  DollarSign,
  Users,
  Truck,
  Zap
} from 'lucide-react';
import { UserRole, CoupleProfile, AppNotification } from '../types';
import { TabId } from './Sidebar';

interface NavbarProps {
  currentRole: UserRole;
  onRoleChange: (newRole: UserRole) => void;
  notifications?: AppNotification[];
  onMarkNotificationsRead?: () => void;
  couple: CoupleProfile;
  onOpenAiPlanner?: () => void;
  onOpenExportModal?: () => void;
  activeTab?: string;
  onTabChange?: (tab: TabId) => void;
  onToggleMobileMenu?: () => void;
  isMobileMenuOpen?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentRole,
  onRoleChange,
  notifications = [],
  onMarkNotificationsRead,
  couple,
  onOpenAiPlanner,
  onOpenExportModal,
  activeTab = 'dashboard',
  onTabChange,
  onToggleMobileMenu,
  isMobileMenuOpen = false,
}) => {
  const [showNotifications, setShowNotifications] = useState(false);

  // Calculate days remaining
  const calculateDaysRemaining = () => {
    try {
      const today = new Date();
      const wedding = new Date(`${couple.weddingDate}T12:00:00`);
      const diffTime = wedding.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays > 0 ? diffDays : 0;
    } catch {
      return 105;
    }
  };

  const daysRemaining = calculateDaysRemaining();
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#D5D0C1] px-4 lg:px-8 py-3 shadow-xs transition-all">
      <div className="flex items-center justify-between gap-3 max-w-7xl mx-auto">
        
        {/* Left: Mobile Menu Button & Brand */}
        <div className="flex items-center gap-3">
          {/* Mobile Hamburger Button */}
          <button
            onClick={onToggleMobileMenu}
            className="lg:hidden p-2 rounded-xl text-[#5A5A40] hover:bg-[#F5F5F0] border border-[#D5D0C1] cursor-pointer transition-colors"
            aria-label="Abrir Menu de Navegação do Sistema"
            type="button"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          {/* Brand & Couple Badge */}
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-[#5A5A40] text-white shadow-xs flex-shrink-0">
              <Heart className="w-4 h-4 sm:w-5 sm:h-5 fill-[#C5A27D] stroke-[#5A5A40]" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-serif italic font-bold text-lg sm:text-xl text-[#5A5A40] tracking-tight">
                  WeddingOS<span className="text-[#C5A27D] not-italic font-sans text-xs sm:text-sm ml-0.5 uppercase tracking-widest font-extrabold">AI</span>
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-[#726E64] font-medium flex items-center gap-1 truncate max-w-[160px] sm:max-w-none">
                <span className="font-semibold text-[#2D2926] truncate">{couple.brideName} & {couple.groomName}</span>
                <span className="text-[#C5A27D] hidden sm:inline">•</span>
                <span className="hidden sm:flex items-center gap-0.5 text-[#8C887D]"><MapPin className="w-3 h-3 text-[#5A5A40]" />{couple.city}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Center D-Day Countdown & AI Search Bar (Desktop/Tablet) */}
        <div className="hidden md:flex items-center gap-3">
          {/* Days Left Badge */}
          <div className="flex items-center gap-2.5 bg-[#FAF9F5] border border-[#D5D0C1] px-3.5 py-1.5 rounded-full text-xs font-semibold text-[#2D2926] shadow-2xs">
            <Clock className="w-4 h-4 text-[#C5A27D]" />
            <span>Faltam <strong className="text-[#5A5A40] font-serif italic font-bold text-sm">{daysRemaining}</strong> dias</span>
            <span className="text-[#D5D0C1]">|</span>
            <span className="text-[#726E64] font-normal">
              {new Date(couple.weddingDate).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}
            </span>
          </div>

          {/* AI Quick Prompt Launcher */}
          {onOpenAiPlanner && (
            <button
              onClick={onOpenAiPlanner}
              className="flex items-center gap-2 bg-[#5A5A40] hover:bg-[#484833] text-white text-xs px-4 py-2 rounded-full shadow-xs transition-all border border-[#484833] group cursor-pointer"
              title="Abrir Assistente IA Wedding Planner"
            >
              <Sparkles className="w-4 h-4 text-[#C5A27D] group-hover:rotate-12 transition-transform" />
              <span className="font-medium">IA Wedding Planner</span>
              <span className="bg-[#484833] text-[#C5A27D] text-[10px] px-1.5 py-0.5 rounded-full font-mono">⌘K</span>
            </button>
          )}
        </div>

        {/* Right Controls: Role Switcher, Export, Notifications */}
        <div className="flex items-center gap-2">
          
          {/* Role Switcher */}
          <div className="relative">
            <select
              value={currentRole}
              onChange={(e) => onRoleChange(e.target.value as UserRole)}
              className="text-[11px] sm:text-xs font-medium px-3 py-1.5 sm:py-2 rounded-full border border-[#D5D0C1] bg-[#FAF9F5] text-[#2D2926] appearance-none pr-7 cursor-pointer focus:outline-none focus:ring-1 focus:ring-[#C5A27D] transition-all shadow-2xs max-w-[130px] sm:max-w-none truncate"
            >
              <option value="noivos">💍 Visão Noivos</option>
              <option value="assessoria">📋 Assessoria / Planner</option>
              <option value="fornecedor">🏪 Fornecedor</option>
              <option value="operacao">👷 Dia D (Operação)</option>
            </select>
            <div className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[9px] text-[#8C887D]">
              ▼
            </div>
          </div>

          {/* Export Dossier */}
          {onOpenExportModal && (
            <button
              onClick={onOpenExportModal}
              className="p-2 text-[#726E64] hover:text-[#5A5A40] hover:bg-[#F5F5F0] rounded-full transition-colors border border-[#D5D0C1]"
              title="Exportar Relatório e Dossiê Completo"
            >
              <Download className="w-4 h-4" />
            </button>
          )}

          {/* Notification Center */}
          <div className="relative">
            <button
              onClick={() => {
                setShowNotifications(!showNotifications);
                if (!showNotifications && onMarkNotificationsRead) {
                  onMarkNotificationsRead();
                }
              }}
              className="p-2 text-[#726E64] hover:text-[#5A5A40] hover:bg-[#F5F5F0] rounded-full transition-colors border border-[#D5D0C1] relative cursor-pointer"
              title="Notificações e Alertas do Sistema"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-[#C5A27D] ring-2 ring-white"></span>
              )}
            </button>

            {/* Notifications Popover */}
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-white rounded-[24px] shadow-xl border border-[#D5D0C1] p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="flex items-center justify-between border-b border-[#D5D0C1] pb-2.5 mb-3">
                  <h4 className="font-serif italic font-bold text-sm text-[#5A5A40] flex items-center gap-1.5">
                    <Bell className="w-4 h-4 text-[#C5A27D]" />
                    Central de Notificações
                  </h4>
                  <span className="text-[10px] uppercase tracking-wider text-[#5A5A40] bg-[#F5F5F0] px-2 py-0.5 rounded-full font-bold border border-[#D5D0C1]">
                    {notifications.length} Alertas
                  </span>
                </div>
                <div className="space-y-2 text-xs max-h-64 overflow-y-auto">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`p-3 rounded-2xl border transition-all ${
                        n.type === 'alerta'
                          ? 'bg-[#FDFBF7] border-[#C5A27D]/60 text-[#2D2926]'
                          : 'bg-[#FAF9F5] border-[#D5D0C1] text-[#2D2926]'
                      }`}
                    >
                      <div className="flex items-center justify-between font-bold text-xs mb-1 text-[#5A5A40]">
                        <span className="flex items-center gap-1">
                          {n.type === 'alerta' ? (
                            <AlertTriangle className="w-3.5 h-3.5 text-[#C5A27D]" />
                          ) : (
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#5A5A40]" />
                          )}
                          {n.title}
                        </span>
                        <span className="text-[10px] text-[#A39F94] font-normal">{n.timestamp}</span>
                      </div>
                      <p className="text-[11px] text-[#726E64] leading-relaxed">{n.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

        </div>

      </div>
    </header>
  );
};

