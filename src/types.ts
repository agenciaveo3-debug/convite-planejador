export type RoleMode = 'bride_groom' | 'planner' | 'supplier' | 'crew';
export type UserRole = 'noivos' | 'assessoria' | 'fornecedor' | 'equipe_dia_d';

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  type: 'financeiro' | 'atraso' | 'alerta' | 'info';
  read: boolean;
}

export interface CoupleProfile {
  brideName: string;
  groomName: string;
  story: string;
  weddingDate: string; // YYYY-MM-DD
  weddingTime: string;
  guestCount: number;
  city: string;
  state: string;
  venueName: string;
  totalBudget: number;
  style: string; // e.g., 'Boho Chic', 'Clássico', 'Rústico Elegante', 'Praiano'
  ceremonyType: string; // 'Religiosa no local', 'Igreja', 'Simbólica', 'Civil'
  themeColor: string;
  honeymoonDestination: string;
  notes: string;
}

export type TaskTimeframe =
  | '24_months'
  | '18_months'
  | '12_months'
  | '10_months'
  | '8_months'
  | '6_months'
  | '4_months'
  | '3_months'
  | '2_months'
  | '30_days'
  | '15_days'
  | '7_days'
  | '48_hours'
  | '24_hours'
  | 'wedding_day'
  | 'post_wedding';

export interface TaskItem {
  id: string;
  title: string;
  category: string;
  timeframe: TaskTimeframe;
  assignedTo: string; // 'Noiva', 'Noivo', 'Cerimonial', 'Decorador', etc.
  dueDate: string;
  priority: 'alta' | 'media' | 'baixa';
  status: 'pendente' | 'em_andamento' | 'concluido';
  estimatedCost?: number;
  actualCost?: number;
  notes?: string;
  attachments?: string[];
  commentsCount?: number;
}

export type SupplierCategory =
  | 'Buffet'
  | 'Fotógrafo'
  | 'Filmagem'
  | 'DJ & Som'
  | 'Banda & Coral'
  | 'Cerimonial & Assessoria'
  | 'Decoração & Flores'
  | 'Convites & Papelaria'
  | 'Lembrancinhas'
  | 'Mobiliário & Louças'
  | 'Bar & Drinks'
  | 'Vallet & Segurança'
  | 'Iluminação & Gerador'
  | 'Cabine de Fotos & 360'
  | 'Espaço Kids'
  | 'Espaço'
  | 'Hotel & Transfer'
  | 'Celebrante & Cartório'
  | 'Vestido & Trajes'
  | 'Beleza & Dia da Noiva'
  | 'Lua de Mel';

export interface Supplier {
  id: string;
  name: string;
  category: SupplierCategory;
  contactPerson: string;
  phone: string;
  email: string;
  instagram: string;
  website?: string;
  cnpj?: string;
  rating: number; // 1 to 5
  nps: number; // 0 to 100
  city: string;
  address?: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
  startingPrice: number;
  status: 'pesquisando' | 'orcamento_enviado' | 'contratado' | 'pago_total' | 'cancelado';
  contractValue: number;
  paidValue: number;
  dueDateNextPayment?: string;
  notes: string;
  portfolioImages: string[];
  contractDocUrl?: string;
}

export interface FinancialExpense {
  id: string;
  supplierId?: string;
  supplierName: string;
  category: SupplierCategory | 'Outros';
  description: string;
  budgetedAmount: number;
  actualAmount: number;
  paidAmount: number;
  status: 'planejado' | 'parcialmente_pago' | 'pago' | 'atrasado';
  paymentMethod: 'PIX' | 'Boleto' | 'Cartão de Crédito' | 'Transferência';
  dueDate: string;
  receiptUrl?: string;
}

export interface Guest {
  id: string;
  fullName: string;
  group: 'Família Noiva' | 'Família Noivo' | 'Amigos Noiva' | 'Amigos Noivo' | 'Trabalho' | 'Padrinhos / VIP';
  email: string;
  phone: string;
  isChild: boolean;
  isElderly: boolean;
  rsvpStatus: 'confirmado' | 'recusado' | 'pendente';
  tableId?: string;
  dietaryRestrictions?: string;
  plusOnesCount: number;
  plusOneNames?: string[];
  qrCodeToken: string;
  checkedInAt?: string;
}

export interface SeatingTable {
  id: string;
  name: string; // e.g. "Mesa 1 - Família Noiva"
  capacity: number;
  assignedGuestIds: string[];
  shape: 'round' | 'rectangular' | 'vip';
  x: number;
  y: number;
}

export interface TimelineItem {
  id: string;
  time: string; // HH:MM
  title: string;
  location: string;
  responsible: string;
  description: string;
  status: 'pendente' | 'em_execucao' | 'concluido' | 'atrasado';
  isCeremony: boolean;
}

export interface CeremonyOrder {
  order: number;
  role: string; // 'Entrada dos Pais', 'Padrinhos', 'Noivo', 'Daminhas/Pajens', 'Entrada da Noiva', 'Votos', 'Alianças', 'Saída'
  names: string;
  songTitle: string;
  notes: string;
}

export interface LayoutElement {
  id: string;
  type: 'mesa_redonda' | 'mesa_retangular' | 'palco' | 'pista_danca' | 'buffet' | 'bar' | 'lounge' | 'espaco_kids' | 'saida_emergencia' | 'banheiro';
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  capacity?: number;
  color?: string;
}

export interface LogisticalItem {
  id: string;
  name: string;
  category: 'Louças' | 'Mobiliário' | 'Decoração' | 'Som & Iluminação' | 'Bebidas' | 'Outros';
  quantityRequired: number;
  quantityDelivered: number;
  status: 'pendente' | 'em_transito' | 'entregue' | 'verificado' | 'desmontado';
  supplierName: string;
  qrCode: string;
  checkedInBy?: string;
}

export interface OccurrenceLog {
  id: string;
  timestamp: string;
  reporter: string;
  category: 'Clima' | 'Atraso' | 'Quebra/Avaria' | 'Conflito' | 'Logística' | 'Outro';
  description: string;
  severity: 'baixa' | 'media' | 'alta' | 'critica';
  resolved: boolean;
  resolutionNotes?: string;
}

export interface OCRContractResult {
  supplierName: string;
  category: SupplierCategory;
  cnpj?: string;
  contractTotalValue: number;
  paymentSchedule: { date: string; amount: number; description: string }[];
  keyClauses: string[];
  cancellationFines: string;
  serviceDeliverables: string[];
}
