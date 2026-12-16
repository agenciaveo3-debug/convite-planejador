import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/views/DashboardView';
import { OnboardingView } from './components/views/OnboardingView';
import { ChecklistView } from './components/views/ChecklistView';
import { AIPlannerView } from './components/views/AIPlannerView';
import { SuppliersView } from './components/views/SuppliersView';
import { FinancialView } from './components/views/FinancialView';
import { GuestsView } from './components/views/GuestsView';
import { TimelineView } from './components/views/TimelineView';
import { LayoutView } from './components/views/LayoutView';
import { OperationView } from './components/views/OperationView';
import { DigitalTwinView } from './components/views/DigitalTwinView';

import {
  initialCoupleProfile,
  initialTasks,
  initialSuppliers,
  initialExpenses,
  initialGuests,
  initialTables,
  initialTimeline,
  initialCeremonyOrders,
  initialLayoutElements,
  initialInventory,
  initialOccurrences,
  initialNotifications,
} from './mockData';

import {
  CoupleProfile,
  TaskItem,
  Supplier,
  FinancialExpense,
  Guest,
  SeatingTable,
  TimelineItem,
  LayoutElement,
  LogisticalItem,
  OccurrenceLog,
  UserRole,
  AppNotification,
} from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [currentRole, setCurrentRole] = useState<UserRole>('assessoria');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // Core App State
  const [couple, setCouple] = useState<CoupleProfile>(initialCoupleProfile);
  const [tasks, setTasks] = useState<TaskItem[]>(initialTasks);
  const [suppliers, setSuppliers] = useState<Supplier[]>(initialSuppliers);
  const [expenses, setExpenses] = useState<FinancialExpense[]>(initialExpenses);
  const [guests, setGuests] = useState<Guest[]>(initialGuests);
  const [tables, setTables] = useState<SeatingTable[]>(initialTables);
  const [timeline, setTimeline] = useState<TimelineItem[]>(initialTimeline);
  const [layoutElements, setLayoutElements] = useState<LayoutElement[]>(initialLayoutElements);
  const [inventory, setInventory] = useState<LogisticalItem[]>(initialInventory);
  const [occurrences, setOccurrences] = useState<OccurrenceLog[]>(initialOccurrences);
  const [notifications, setNotifications] = useState<AppNotification[]>(initialNotifications);

  // Task Handlers
  const handleToggleTaskStatus = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          const nextStatus = t.status === 'concluido' ? 'pendente' : 'concluido';
          return { ...t, status: nextStatus };
        }
        return t;
      })
    );
  };

  const handleAddTask = (newTask: TaskItem) => {
    setTasks((prev) => [newTask, ...prev]);
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  const handleAddTasksFromAI = (newTasks: TaskItem[]) => {
    setTasks((prev) => [...newTasks, ...prev]);
  };

  // Supplier Handlers
  const handleAddSupplier = (newSupplier: Supplier) => {
    setSuppliers((prev) => [newSupplier, ...prev]);
  };

  const handleUpdateSupplierStatus = (
    supplierId: string,
    status: Supplier['status']
  ) => {
    setSuppliers((prev) =>
      prev.map((s) => (s.id === supplierId ? { ...s, status } : s))
    );
  };

  // Financial Handlers
  const handleAddExpense = (expense: FinancialExpense) => {
    setExpenses((prev) => [expense, ...prev]);
  };

  const handleDeleteExpense = (id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  };

  const handleUpdateExpenseStatus = (
    id: string,
    status: FinancialExpense['status']
  ) => {
    setExpenses((prev) =>
      prev.map((e) => {
        if (e.id === id) {
          const paidAmount = status === 'pago' ? e.actualAmount : e.paidAmount;
          return { ...e, status, paidAmount };
        }
        return e;
      })
    );
  };

  // Guests & Tables Handlers
  const handleAddGuest = (guest: Guest) => {
    setGuests((prev) => [guest, ...prev]);
  };

  const handleUpdateGuestStatus = (
    guestId: string,
    status: Guest['rsvpStatus']
  ) => {
    setGuests((prev) =>
      prev.map((g) => (g.id === guestId ? { ...g, rsvpStatus: status } : g))
    );
  };

  const handleAssignGuestToTable = (guestId: string, tableId: string) => {
    setGuests((prev) =>
      prev.map((g) => (g.id === guestId ? { ...g, tableId } : g))
    );
  };

  const handleDeleteGuest = (guestId: string) => {
    setGuests((prev) => prev.filter((g) => g.id !== guestId));
  };

  // Timeline Handlers
  const handleUpdateTimelineItemStatus = (
    id: string,
    status: TimelineItem['status']
  ) => {
    setTimeline((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status } : item))
    );
  };

  const handleApplyRecalculatedTimeline = (updatedTimeline: TimelineItem[]) => {
    setTimeline(updatedTimeline);
  };

  // Inventory & Occurrences Handlers
  const handleAddOccurrence = (occ: OccurrenceLog) => {
    setOccurrences((prev) => [occ, ...prev]);
  };

  const handleUpdateInventoryStatus = (
    id: string,
    status: LogisticalItem['status']
  ) => {
    setInventory((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status } : item))
    );
  };

  // Notification Reader
  const handleMarkNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  // Export Dossier Simulator
  const handleExportDossier = () => {
    const text = `DOSSIÊ DE CASAMENTO - WEDDINGOS AI\nCasal: ${couple.brideName} & ${couple.groomName}\nData: ${couple.weddingDate}\nLocal: ${couple.venueName}, ${couple.city}\nOrçamento Total: R$ ${couple.totalBudget}\nFornecedores Contratados: ${suppliers.length}\nConvidados Confirmados: ${guests.length}`;
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dossie_casamento_${couple.brideName}_${couple.groomName}.txt`;
    a.click();
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    const mainEl = document.getElementById('main-content');
    if (mainEl) {
      mainEl.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#F0EEE6] text-[#2D2926] font-sans flex flex-col antialiased selection:bg-[#5A5A40] selection:text-white">
      
      {/* Top Navbar */}
      <Navbar
        currentRole={currentRole}
        onRoleChange={setCurrentRole}
        notifications={notifications}
        onMarkNotificationsRead={handleMarkNotificationsRead}
        couple={couple}
        onOpenAiPlanner={() => handleTabChange('ai_planner')}
        onOpenExportModal={handleExportDossier}
        activeTab={activeTab}
        onTabChange={handleTabChange}
        onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
        isMobileMenuOpen={mobileMenuOpen}
      />

      {/* App Body Layout with Fixed Sidebar and View Area */}
      <div className="flex flex-col lg:flex-row flex-1 min-h-0 overflow-hidden">
        
        {/* Navigation Sidebar */}
        <Sidebar
          activeTab={activeTab}
          onTabChange={handleTabChange}
          pendingTasksCount={tasks.filter((t) => t.status === 'pendente').length}
          isOpenMobile={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          onOpenMobile={() => setMobileMenuOpen(true)}
        />

        {/* Main Content Scrollable View Canvas */}
        <main id="main-content" className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl mx-auto w-full">
          {activeTab === 'dashboard' && (
            <DashboardView
              currentRole={currentRole}
              onRoleChange={setCurrentRole}
              couple={couple}
              tasks={tasks}
              suppliers={suppliers}
              expenses={expenses}
              guests={guests}
              inventory={inventory}
              occurrences={occurrences}
              timeline={timeline}
              onNavigate={handleTabChange}
              onAddOccurrence={handleAddOccurrence}
              onUpdateTimelineItemStatus={handleUpdateTimelineItemStatus}
              onUpdateInventoryStatus={handleUpdateInventoryStatus}
            />
          )}

          {activeTab === 'onboarding' && (
            <OnboardingView
              couple={couple}
              onUpdateCouple={setCouple}
              onAddTasksFromAI={handleAddTasksFromAI}
            />
          )}

          {activeTab === 'checklist' && (
            <ChecklistView
              tasks={tasks}
              weddingDate={couple.weddingDate}
              coupleNames={`${couple.brideName} & ${couple.groomName}`}
              onToggleTaskStatus={handleToggleTaskStatus}
              onAddTask={handleAddTask}
              onDeleteTask={handleDeleteTask}
            />
          )}

          {activeTab === 'ai_planner' && (
            <AIPlannerView
              couple={couple}
              tasks={tasks}
              suppliers={suppliers}
              expenses={expenses}
            />
          )}

          {activeTab === 'suppliers' && (
            <SuppliersView
              suppliers={suppliers}
              onAddSupplier={handleAddSupplier}
              onUpdateSupplierStatus={handleUpdateSupplierStatus}
            />
          )}

          {activeTab === 'financial' && (
            <FinancialView
              expenses={expenses}
              totalBudget={couple.totalBudget}
              onAddExpense={handleAddExpense}
              onDeleteExpense={handleDeleteExpense}
              onUpdateExpenseStatus={handleUpdateExpenseStatus}
              onUpdateBudget={(newBudget) => setCouple(prev => ({ ...prev, totalBudget: newBudget }))}
            />
          )}

          {activeTab === 'guests' && (
            <GuestsView
              guests={guests}
              tables={tables}
              onAddGuest={handleAddGuest}
              onUpdateGuestStatus={handleUpdateGuestStatus}
              onAssignGuestToTable={handleAssignGuestToTable}
              onDeleteGuest={handleDeleteGuest}
            />
          )}

          {activeTab === 'timeline' && (
            <TimelineView
              timeline={timeline}
              ceremonyOrders={initialCeremonyOrders}
              onUpdateTimelineItemStatus={handleUpdateTimelineItemStatus}
              onApplyRecalculatedTimeline={handleApplyRecalculatedTimeline}
            />
          )}

          {activeTab === 'layout' && (
            <LayoutView
              layoutElements={layoutElements}
              onUpdateElements={setLayoutElements}
            />
          )}

          {activeTab === 'operation' && (
            <OperationView
              inventory={inventory}
              occurrences={occurrences}
              onAddOccurrence={handleAddOccurrence}
              onUpdateInventoryStatus={handleUpdateInventoryStatus}
            />
          )}

          {activeTab === 'digital_twin' && (
            <DigitalTwinView
              couple={couple}
              tasks={tasks}
              suppliers={suppliers}
              expenses={expenses}
              onExportDossier={handleExportDossier}
            />
          )}
        </main>
      </div>
    </div>
  );
}
