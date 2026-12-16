import {
  CoupleProfile,
  TaskItem,
  Supplier,
  FinancialExpense,
  Guest,
  SeatingTable,
  TimelineItem,
  CeremonyOrder,
  LayoutElement,
  LogisticalItem,
  OccurrenceLog,
  AppNotification
} from './types';

export const initialCoupleProfile: CoupleProfile = {
  brideName: 'Sofia Andrade',
  groomName: 'Gabriel Mendonça',
  story: 'Nos conhecemos na faculdade de Medicina em 2018 e noivamos durante uma viagem inesquecível para Fernando de Noronha em 2025. Queremos um casamento aconchegante, elegante e animado!',
  weddingDate: '2030-11-13',
  weddingTime: '16:30',
  guestCount: 180,
  city: 'São Paulo',
  state: 'SP',
  venueName: 'Estância das Orquídeas - Granja Viana',
  totalBudget: 160000,
  style: 'Rústico Chic / Botânico',
  ceremonyType: 'Simbólica com Celebrante ao Ar Livre',
  themeColor: '#4A6B5D', // Verde Salvia & Terracota
  honeymoonDestination: 'Itália (Costa Amalfitana & Toscana)',
  notes: 'Desejamos ilha gastronômica vegetariana, open bar com drinks autorais e pista animada até as 04h.'
};

export const initialTasks: TaskItem[] = [
  {
    id: 'task-1',
    title: 'Definir orçamento total e perfil do casamento',
    category: 'Gestão & Planejamento',
    timeframe: '24_months',
    assignedTo: 'Noiva & Noivo',
    dueDate: '2025-01-15',
    priority: 'alta',
    status: 'concluido',
    estimatedCost: 0,
    actualCost: 0
  },
  {
    id: 'task-2',
    title: 'Contratar Assessoria e Cerimonialista',
    category: 'Cerimonial',
    timeframe: '24_months',
    assignedTo: 'Noiva',
    dueDate: '2025-02-01',
    priority: 'alta',
    status: 'concluido',
    estimatedCost: 9500,
    actualCost: 9000
  },
  {
    id: 'task-3',
    title: 'Reservar o Espaço de Eventos (Estância das Orquídeas)',
    category: 'Espaço',
    timeframe: '18_months',
    assignedTo: 'Noivo',
    dueDate: '2025-04-10',
    priority: 'alta',
    status: 'concluido',
    estimatedCost: 28000,
    actualCost: 27500
  },
  {
    id: 'task-4',
    title: 'Contratar serviço de Buffet e Ilha Gastronômica',
    category: 'Buffet',
    timeframe: '12_months',
    assignedTo: 'Noiva & Cerimonial',
    dueDate: '2025-09-20',
    priority: 'alta',
    status: 'concluido',
    estimatedCost: 38000,
    actualCost: 39500
  },
  {
    id: 'task-5',
    title: 'Aprovar Projeto de Decoração Floral e Cenografia',
    category: 'Decoração & Flores',
    timeframe: '10_months',
    assignedTo: 'Decorador',
    dueDate: '2025-11-15',
    priority: 'alta',
    status: 'em_andamento',
    estimatedCost: 22000,
    actualCost: 23000
  },
  {
    id: 'task-6',
    title: 'Degustação e escolha do bolo e doces finos',
    category: 'Doces & Bolo',
    timeframe: '8_months',
    assignedTo: 'Noiva',
    dueDate: '2026-03-10',
    priority: 'media',
    status: 'em_andamento',
    estimatedCost: 6500,
    actualCost: 6200
  },
  {
    id: 'task-7',
    title: 'Ajustes finais no Vestido de Noiva e Véu',
    category: 'Vestido & Trajes',
    timeframe: '6_months',
    assignedTo: 'Noiva',
    dueDate: '2026-05-20',
    priority: 'alta',
    status: 'em_andamento',
    estimatedCost: 11000,
    actualCost: 11500
  },
  {
    id: 'task-8',
    title: 'Disparo de Save The Date e Convites Digitais',
    category: 'Convites & Papelaria',
    timeframe: '4_months',
    assignedTo: 'Cerimonial',
    dueDate: '2026-07-10',
    priority: 'media',
    status: 'concluido',
    estimatedCost: 1800,
    actualCost: 1600
  },
  {
    id: 'task-9',
    title: 'Degustação de Carta de Drinks & Open Bar',
    category: 'Bar & Drinks',
    timeframe: '3_months',
    assignedTo: 'Noivo',
    dueDate: '2026-08-15',
    priority: 'media',
    status: 'pendente',
    estimatedCost: 7500,
    actualCost: 7500
  },
  {
    id: 'task-10',
    title: 'Reunião de alinhamento com DJ, Gerador e Iluminação',
    category: 'Som & Iluminação',
    timeframe: '2_months',
    assignedTo: 'Cerimonial',
    dueDate: '2026-09-10',
    priority: 'alta',
    status: 'pendente',
    estimatedCost: 12000,
    actualCost: 0
  },
  {
    id: 'task-11',
    title: 'Fechamento de RSVP e Alocação no Mapa de Mesas',
    category: 'Gestão de Convidados',
    timeframe: '30_days',
    assignedTo: 'Noiva & Noivo',
    dueDate: '2026-10-14',
    priority: 'alta',
    status: 'pendente',
    estimatedCost: 0,
    actualCost: 0
  },
  {
    id: 'task-12',
    title: 'Entrega final da lista de Músicas da Cerimônia para a Banda',
    category: 'Banda & Coral',
    timeframe: '15_days',
    assignedTo: 'Noiva',
    dueDate: '2026-10-30',
    priority: 'media',
    status: 'pendente',
    estimatedCost: 0,
    actualCost: 0
  },
  {
    id: 'task-13',
    title: 'Ensaio da entrada dos Padrinhos e Votos do Casal',
    category: 'Cerimônia',
    timeframe: '7_days',
    assignedTo: 'Celebrante & Cerimonial',
    dueDate: '2026-11-07',
    priority: 'alta',
    status: 'pendente',
    estimatedCost: 0,
    actualCost: 0
  },
  {
    id: 'task-14',
    title: 'Check-in de carga de bebidas e gerador no salão',
    category: 'Logística',
    timeframe: '24_hours',
    assignedTo: 'Equipe de Operação',
    dueDate: '2026-11-13',
    priority: 'alta',
    status: 'pendente',
    estimatedCost: 0,
    actualCost: 0
  },
  {
    id: 'task-15',
    title: 'Conferência de inventário e desmontagem completa do salão',
    category: 'Pós-Evento',
    timeframe: 'post_wedding',
    assignedTo: 'Supervisor de Montagem',
    dueDate: '2026-11-15',
    priority: 'alta',
    status: 'pendente',
    estimatedCost: 0,
    actualCost: 0
  }
];

export const initialSuppliers: Supplier[] = [
  {
    id: 'sup-1',
    name: 'Renata Lemos Assessoria & Eventos',
    category: 'Cerimonial & Assessoria',
    contactPerson: 'Renata Lemos',
    phone: '(11) 98765-4321',
    email: 'contato@renatalemos.com.br',
    instagram: '@renatalemos_wedding',
    website: 'https://renatalemos.com.br',
    cnpj: '24.182.901/0001-44',
    rating: 5.0,
    nps: 98,
    city: 'São Paulo - SP',
    address: 'Av. Rebouças, 1200 - Jardins, São Paulo - SP',
    coordinates: { lat: -23.5652, lng: -46.6710 },
    startingPrice: 9000,
    status: 'pago_total',
    contractValue: 9000,
    paidValue: 9000,
    notes: 'Coordenação técnica do dia + assessoria completa de 18 meses.',
    portfolioImages: [
      'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=800&q=80'
    ]
  },
  {
    id: 'sup-2',
    name: 'Gastronomia Jardins & Chef Carlos',
    category: 'Buffet',
    contactPerson: 'Chef Carlos Eduardo',
    phone: '(11) 97654-1234',
    email: 'vendas@jardinsbuffet.com.br',
    instagram: '@gastronomiajardins',
    website: 'https://jardinsbuffet.com.br',
    cnpj: '18.442.112/0001-90',
    rating: 4.9,
    nps: 96,
    city: 'São Paulo - SP',
    address: 'Rua Amauri, 250 - Itaim Bibi, São Paulo - SP',
    coordinates: { lat: -23.5828, lng: -46.6835 },
    startingPrice: 38000,
    status: 'contratado',
    contractValue: 39500,
    paidValue: 25000,
    dueDateNextPayment: '2026-09-10',
    notes: 'Incluso ilha mediterrânea, coquetel volante, jantar empratado e lanchinho da madrugada.',
    portfolioImages: [
      'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=800&q=80'
    ]
  },
  {
    id: 'sup-3',
    name: 'Estância das Orquídeas Eventos',
    category: 'Espaço',
    contactPerson: 'Mariana Duarte',
    phone: '(11) 99887-7665',
    email: 'eventos@estanciadasorquideas.com',
    instagram: '@estanciadasorquideas',
    cnpj: '09.312.871/0001-22',
    rating: 5.0,
    nps: 100,
    city: 'Cotia - SP',
    address: 'Estrada Fernando Nobre, 1500 - Granja Viana, Cotia - SP',
    coordinates: { lat: -23.5812, lng: -46.8520 },
    startingPrice: 27500,
    status: 'pago_total',
    contractValue: 27500,
    paidValue: 27500,
    notes: 'Locação por 24 horas. Salão coberto para 250 pessoas + bosque para cerimônia.',
    portfolioImages: [
      'https://images.unsplash.com/photo-1545232979-fbf592320755?auto=format&fit=crop&w=800&q=80'
    ]
  },
  {
    id: 'sup-4',
    name: 'Lumière Fotografia & Cinema',
    category: 'Fotógrafo',
    contactPerson: 'Lucas Silveira',
    phone: '(11) 98112-9090',
    email: 'lucas@lumierefoto.com.br',
    instagram: '@lumiere_wedding',
    cnpj: '31.902.114/0001-55',
    rating: 4.9,
    nps: 95,
    city: 'São Paulo - SP',
    address: 'Rua Harmonia, 320 - Vila Madalena, São Paulo - SP',
    coordinates: { lat: -23.5539, lng: -46.6881 },
    startingPrice: 12000,
    status: 'contratado',
    contractValue: 12500,
    paidValue: 6250,
    dueDateNextPayment: '2026-10-01',
    notes: '2 fotógrafos, 1 cinegrafista, drone 4K e álbum encadernado de couro.',
    portfolioImages: [
      'https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=800&q=80'
    ]
  },
  {
    id: 'sup-5',
    name: 'Boutique Flora & Cenografia Rústica',
    category: 'Decoração & Flores',
    contactPerson: 'Camila Alencar',
    phone: '(11) 97123-8899',
    email: 'camila@boutiqueflora.com',
    instagram: '@boutiquefloradecor',
    rating: 4.8,
    nps: 92,
    city: 'São Paulo - SP',
    address: 'Rua dos Pinheiros, 810 - Pinheiros, São Paulo - SP',
    coordinates: { lat: -23.5645, lng: -46.6890 },
    startingPrice: 22000,
    status: 'contratado',
    contractValue: 23000,
    paidValue: 11500,
    dueDateNextPayment: '2026-09-20',
    notes: 'Arranjos florais orgânicos, iluminação suspensa de luz de fada e portal de entrada.',
    portfolioImages: [
      'https://images.unsplash.com/photo-1523438885200-e635ba2c371e?auto=format&fit=crop&w=800&q=80'
    ]
  },
  {
    id: 'sup-6',
    name: 'Mixology Cocktail Bar & Speakeasy',
    category: 'Bar & Drinks',
    contactPerson: 'Felipe Barman',
    phone: '(11) 98223-1122',
    email: 'contato@mixologybar.com',
    instagram: '@mixology_weddingbar',
    rating: 4.9,
    nps: 97,
    city: 'São Paulo - SP',
    address: 'Alameda dos Anapurus, 1100 - Moema, São Paulo - SP',
    coordinates: { lat: -23.6060, lng: -46.6630 },
    startingPrice: 7500,
    status: 'orcamento_enviado',
    contractValue: 7500,
    paidValue: 0,
    dueDateNextPayment: '2026-08-30',
    notes: '6 horas de open bar com 8 drinks exclusivos + estrutura de balcão de madeira de demolição.',
    portfolioImages: [
      'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=800&q=80'
    ]
  },
  {
    id: 'sup-7',
    name: 'Atelier Nicole Noivas',
    category: 'Vestido & Trajes',
    contactPerson: 'Nicole Siqueira',
    phone: '(11) 99112-3344',
    email: 'contato@nicolenoivas.com.br',
    instagram: '@nicolenoivas',
    rating: 5.0,
    nps: 99,
    city: 'São Paulo - SP',
    address: 'Rua Oscar Freire, 950 - Cerqueira César, São Paulo - SP',
    coordinates: { lat: -23.5615, lng: -46.6672 },
    startingPrice: 11500,
    status: 'contratado',
    contractValue: 11500,
    paidValue: 5750,
    notes: 'Vestido sob medida em renda francesa e mantilha bordada à mão.',
    portfolioImages: [
      'https://images.unsplash.com/photo-1594552072238-b8a33785b261?auto=format&fit=crop&w=800&q=80'
    ]
  }
];

export const initialExpenses: FinancialExpense[] = [
  {
    id: 'exp-1',
    supplierId: 'sup-1',
    supplierName: 'Renata Lemos Assessoria',
    category: 'Cerimonial & Assessoria',
    description: 'Assessoria Completa & Coordenação do Dia (Quitação)',
    budgetedAmount: 9500,
    actualAmount: 9000,
    paidAmount: 9000,
    status: 'pago',
    paymentMethod: 'PIX',
    dueDate: '2025-02-05'
  },
  {
    id: 'exp-2',
    supplierId: 'sup-3',
    supplierName: 'Estância das Orquídeas',
    category: 'Espaço',
    description: 'Sinal e Quitação da Locação do Espaço',
    budgetedAmount: 28000,
    actualAmount: 27500,
    paidAmount: 27500,
    status: 'pago',
    paymentMethod: 'PIX',
    dueDate: '2025-04-15'
  },
  {
    id: 'exp-3',
    supplierId: 'sup-2',
    supplierName: 'Gastronomia Jardins',
    category: 'Buffet',
    description: 'Entrada de 60% do Buffet & Ilha Gastronômica',
    budgetedAmount: 20000,
    actualAmount: 25000,
    paidAmount: 25000,
    status: 'pago',
    paymentMethod: 'Transferência',
    dueDate: '2025-09-25'
  },
  {
    id: 'exp-4',
    supplierId: 'sup-2',
    supplierName: 'Gastronomia Jardins',
    category: 'Buffet',
    description: '2ª Parcela do Buffet (40% Restante)',
    budgetedAmount: 18000,
    actualAmount: 14500,
    paidAmount: 0,
    status: 'planejado',
    paymentMethod: 'Boleto',
    dueDate: '2026-09-10'
  },
  {
    id: 'exp-5',
    supplierId: 'sup-4',
    supplierName: 'Lumière Fotografia',
    category: 'Fotógrafo',
    description: 'Sinal de Fotografia & Filme 4K',
    budgetedAmount: 6250,
    actualAmount: 6250,
    paidAmount: 6250,
    status: 'pago',
    paymentMethod: 'PIX',
    dueDate: '2025-10-01'
  },
  {
    id: 'exp-6',
    supplierId: 'sup-5',
    supplierName: 'Boutique Flora',
    category: 'Decoração & Flores',
    description: '1ª Parcela do Projeto Floral e Mobiliário',
    budgetedAmount: 11500,
    actualAmount: 11500,
    paidAmount: 11500,
    status: 'pago',
    paymentMethod: 'PIX',
    dueDate: '2025-11-20'
  },
  {
    id: 'exp-7',
    supplierId: 'sup-5',
    supplierName: 'Boutique Flora',
    category: 'Decoração & Flores',
    description: '2ª Parcela Decoração Floral',
    budgetedAmount: 11500,
    actualAmount: 11500,
    paidAmount: 0,
    status: 'planejado',
    paymentMethod: 'Boleto',
    dueDate: '2026-09-20'
  }
];

export const initialGuests: Guest[] = [
  {
    id: 'g-1',
    fullName: 'Helena Andrade',
    group: 'Família Noiva',
    email: 'helena.andrade@gmail.com',
    phone: '(16) 99108-3853',
    isChild: false,
    isElderly: true,
    rsvpStatus: 'confirmado',
    tableId: 'tab-1',
    dietaryRestrictions: 'Vegetariana',
    plusOnesCount: 1,
    plusOneNames: ['Carlos Andrade'],
    qrCodeToken: 'WOS-GUEST-001-HA'
  },
  {
    id: 'g-2',
    fullName: 'Marcelo Mendonça',
    group: 'Família Noivo',
    email: 'marcelo.mendonca@hotmail.com',
    phone: '(16) 99108-3853',
    isChild: false,
    isElderly: false,
    rsvpStatus: 'confirmado',
    tableId: 'tab-2',
    dietaryRestrictions: 'Sem glúten',
    plusOnesCount: 1,
    plusOneNames: ['Patrícia Mendonça'],
    qrCodeToken: 'WOS-GUEST-002-MM'
  },
  {
    id: 'g-3',
    fullName: 'Dr. Rodrigo Vasconcelos',
    group: 'Padrinhos / VIP',
    email: 'rodrigo.vasc@med.usp.br',
    phone: '(16) 99108-3853',
    isChild: false,
    isElderly: false,
    rsvpStatus: 'confirmado',
    tableId: 'tab-3',
    dietaryRestrictions: 'Nenhuma',
    plusOnesCount: 1,
    plusOneNames: ['Ana Paula Vasconcelos'],
    qrCodeToken: 'WOS-GUEST-003-RV'
  },
  {
    id: 'g-4',
    fullName: 'Beatriz Siqueira',
    group: 'Amigos Noiva',
    email: 'biag_siqueira@outlook.com',
    phone: '(16) 99108-3853',
    isChild: false,
    isElderly: false,
    rsvpStatus: 'confirmado',
    tableId: 'tab-4',
    dietaryRestrictions: 'Intolerante a Lactose',
    plusOnesCount: 0,
    qrCodeToken: 'WOS-GUEST-004-BS'
  },
  {
    id: 'g-5',
    fullName: 'Lucas Fernandes',
    group: 'Amigos Noivo',
    email: 'lucas.fernandes@tech.com',
    phone: '(16) 99108-3853',
    isChild: false,
    isElderly: false,
    rsvpStatus: 'pendente',
    plusOnesCount: 1,
    plusOneNames: ['Camila Fernandes'],
    qrCodeToken: 'WOS-GUEST-005-LF'
  }
];

export const initialTables: SeatingTable[] = [
  {
    id: 'tab-1',
    name: 'Mesa 1 - Família Noiva VIP',
    capacity: 8,
    assignedGuestIds: ['g-1'],
    shape: 'vip',
    x: 120,
    y: 180
  },
  {
    id: 'tab-2',
    name: 'Mesa 2 - Família Noivo VIP',
    capacity: 8,
    assignedGuestIds: ['g-2'],
    shape: 'vip',
    x: 320,
    y: 180
  },
  {
    id: 'tab-3',
    name: 'Mesa 3 - Padrinhos Medicina USP',
    capacity: 10,
    assignedGuestIds: ['g-3'],
    shape: 'round',
    x: 120,
    y: 360
  },
  {
    id: 'tab-4',
    name: 'Mesa 4 - Amigas da Noiva',
    capacity: 8,
    assignedGuestIds: ['g-4'],
    shape: 'round',
    x: 320,
    y: 360
  }
];

export const initialTimeline: TimelineItem[] = [
  {
    id: 't-1',
    time: '06:00',
    title: 'Chegada da equipe de montagem & Gerador',
    location: 'Estância das Orquídeas - Área Externa',
    responsible: 'Supervisor de Operação / Gerador',
    description: 'Conferência de ponto de luz, gerador 150kVA e posicionamento de caminhão de som.',
    status: 'concluido',
    isCeremony: false
  },
  {
    id: 't-2',
    time: '08:00',
    title: 'Início da Montagem Floral e Cenografia',
    location: 'Bosque & Salão Principal',
    responsible: 'Boutique Flora',
    description: 'Descarga dos arranjos florais, nave de madeira no bosque e gazebos de luzes.',
    status: 'concluido',
    isCeremony: false
  },
  {
    id: 't-3',
    time: '11:00',
    title: 'Chegada do Camião do Buffet & Carga de Bebidas',
    location: 'Cozinha Industrial do Espaço',
    responsible: 'Gastronomia Jardins / Maitre',
    description: 'Conferência de temperatura de refrigeração e montagem das louças finas.',
    status: 'em_execucao',
    isCeremony: false
  },
  {
    id: 't-4',
    time: '13:00',
    title: 'Dia da Noiva - Início do Hair & Make',
    location: 'Suíte Master da Noiva',
    responsible: 'Equipe de Beleza',
    description: 'Penteado, maquiagem da noiva, mãe da noiva e 4 madrinhas com brinde de espumante.',
    status: 'pendente',
    isCeremony: false
  },
  {
    id: 't-5',
    time: '15:30',
    title: 'Chegada dos Convidados & Welcoming Music',
    location: 'Deck do Bosque',
    responsible: 'Cerimonial & Trio de Cordas',
    description: 'Serviço de água aromatizada, suco natural e recepção calorosa com mapas de apoio.',
    status: 'pendente',
    isCeremony: false
  },
  {
    id: 't-6',
    time: '16:30',
    title: 'INÍCIO DA CERIMÔNIA AO AR LIVRE',
    location: 'Altar do Bosque',
    responsible: 'Celebrante & Cerimonial',
    description: 'Entrada oficial dos pais, padrinhos, noivo, daminhas, entrada triunfal da noiva e votos.',
    status: 'pendente',
    isCeremony: true
  },
  {
    id: 't-7',
    time: '17:30',
    title: 'Cortejo de Saída, Fotos de Família & Brinde',
    location: 'Jardim Central',
    responsible: 'Lumière Fotografia',
    description: 'Chuva de pétalas, brinde do casal com familiares no gazebos de flores.',
    status: 'pendente',
    isCeremony: true
  },
  {
    id: 't-8',
    time: '18:00',
    title: 'Abertura do Coquetel Volante & Ilha Gastronômica',
    location: 'Salão Principal',
    responsible: 'Buffet Jardins & Bar',
    description: 'Degustação de canapés quentes, ilha mediterrânea e drinks autorais.',
    status: 'pendente',
    isCeremony: false
  },
  {
    id: 't-9',
    time: '20:00',
    title: 'Jantar Empratado & Discursos',
    location: 'Salão Principal',
    responsible: 'Cerimonial & Chef',
    description: 'Serviço do prato principal acompanhado por piano e saxofone ao vivo.',
    status: 'pendente',
    isCeremony: false
  },
  {
    id: 't-10',
    time: '21:30',
    title: 'Primeira Dança dos Noivos & Abertura da Pista com DJ',
    location: 'Pista de Dança Cenográfica',
    responsible: 'DJ & Banda',
    description: 'Efeito de fumaça gelada, faíscas frias (gerbs) e iluminação cênica festiva.',
    status: 'pendente',
    isCeremony: false
  },
  {
    id: 't-11',
    time: '04:00',
    title: 'Encerramento da Festa & Início da Desmontagem',
    location: 'Todo o Espaço',
    responsible: 'Equipe de Operação & Limpeza',
    description: 'Conferência final de perdas, devolução de trajes e liberação do espaço auditado.',
    status: 'pendente',
    isCeremony: false
  }
];

export const initialCeremonyOrders: CeremonyOrder[] = [
  {
    order: 1,
    role: 'Entrada do Noivo com a Mãe',
    names: 'Gabriel Mendonça & Patrícia Mendonça',
    songTitle: 'A Thousand Years - Trio de Cordas',
    notes: 'Noivo entra sorridente pelo corredor central do bosque.'
  },
  {
    order: 2,
    role: 'Entrada dos Pais (Mãe da Noiva & Pai do Noivo)',
    names: 'Helena Andrade & Marcelo Mendonça',
    songTitle: 'Stand by Me - Cello & Violino',
    notes: 'Aguardam nas primeiras fileiras reservadas.'
  },
  {
    order: 3,
    role: 'Entrada dos Padrinhos (6 Casais)',
    names: 'Rodrigo & Ana, Felipe & Beatriz, etc.',
    songTitle: 'Viva La Vida - Arranjo Clássico',
    notes: 'Casais alternam lado esquerdo (noiva) e direito (noivo).'
  },
  {
    order: 4,
    role: 'Entrada das Daminhas e Pajens',
    names: 'Alice (4 anos) & Mateo (5 anos)',
    songTitle: 'Beauty and the Beast - Harpa & Violino',
    notes: 'Levam cestinha de pétalas e placas decorativas.'
  },
  {
    order: 5,
    role: 'Entrada Triunfal da Noiva com o Pai',
    names: 'Sofia Andrade & Carlos Andrade',
    songTitle: 'Marcha Nupcial + Clarins de Prata',
    notes: 'Abertura das portas de madeira do bosque. Foco total dos fotógrafos.'
  },
  {
    order: 6,
    role: 'Troca de Votos & Alianças',
    names: 'Sofia & Gabriel',
    songTitle: 'Música de Fundo Suave (Canon in D)',
    notes: 'Alianças trazidas pela avó Helena.'
  }
];

export const initialCeremonyOrder = initialCeremonyOrders;

export const initialLayoutElements: LayoutElement[] = [
  {
    id: 'lay-1',
    type: 'palco',
    label: 'Palco da Banda / DJ',
    x: 50,
    y: 30,
    width: 220,
    height: 100,
    color: '#3B82F6'
  },
  {
    id: 'lay-2',
    type: 'pista_danca',
    label: 'Pista de Dança Cênica',
    x: 300,
    y: 30,
    width: 260,
    height: 160,
    color: '#8B5CF6'
  },
  {
    id: 'lay-3',
    type: 'bar',
    label: 'Open Bar Autorais',
    x: 580,
    y: 30,
    width: 180,
    height: 90,
    color: '#F59E0B'
  },
  {
    id: 'lay-4',
    type: 'buffet',
    label: 'Ilha Gastronômica Mediterrânea',
    x: 50,
    y: 400,
    width: 240,
    height: 100,
    color: '#10B981'
  },
  {
    id: 'lay-5',
    type: 'mesa_redonda',
    label: 'Mesa 1 (Família Noiva)',
    x: 100,
    y: 220,
    width: 90,
    height: 90,
    capacity: 8,
    color: '#EC4899'
  },
  {
    id: 'lay-6',
    type: 'mesa_redonda',
    label: 'Mesa 2 (Família Noivo)',
    x: 230,
    y: 220,
    width: 90,
    height: 90,
    capacity: 8,
    color: '#EC4899'
  },
  {
    id: 'lay-7',
    type: 'mesa_redonda',
    label: 'Mesa 3 (Padrinhos VIP)',
    x: 360,
    y: 220,
    width: 90,
    height: 90,
    capacity: 10,
    color: '#6366F1'
  },
  {
    id: 'lay-8',
    type: 'lounge',
    label: 'Lounge Estofado & Poltronas',
    x: 520,
    y: 220,
    width: 180,
    height: 120,
    color: '#64748B'
  },
  {
    id: 'lay-9',
    type: 'saida_emergencia',
    label: 'Saída de Emergência',
    x: 720,
    y: 450,
    width: 60,
    height: 60,
    color: '#EF4444'
  }
];

export const initialInventory: LogisticalItem[] = [
  {
    id: 'log-1',
    name: 'Mesa de Demolição Redonda 8 Lugares',
    category: 'Mobiliário',
    quantityRequired: 22,
    quantityDelivered: 22,
    status: 'verificado',
    supplierName: 'Estância das Orquídeas / Mobiliário',
    qrCode: 'MOB-TAB-22R'
  },
  {
    id: 'log-2',
    name: 'Cadeira Tiffany Madeira Rústica',
    category: 'Mobiliário',
    quantityRequired: 180,
    quantityDelivered: 180,
    status: 'verificado',
    supplierName: 'Locação & Cia',
    qrCode: 'MOB-CHA-180T'
  },
  {
    id: 'log-3',
    name: 'Sousplat de Cerâmica Salvia',
    category: 'Louças',
    quantityRequired: 200,
    quantityDelivered: 200,
    status: 'verificado',
    supplierName: 'Gastronomia Jardins',
    qrCode: 'LOU-SOU-200S'
  },
  {
    id: 'log-4',
    name: 'Taças de Cristal para Espumante & Vinho',
    category: 'Louças',
    quantityRequired: 500,
    quantityDelivered: 495,
    status: 'em_transito',
    supplierName: 'Gastronomia Jardins',
    qrCode: 'LOU-TAC-500C'
  },
  {
    id: 'log-5',
    name: 'Gerador Silenciador 150kVA',
    category: 'Som & Iluminação',
    quantityRequired: 1,
    quantityDelivered: 1,
    status: 'verificado',
    supplierName: 'PowerGen Eventos',
    qrCode: 'GER-150KVA-01'
  }
];

export const initialLogisticalItems = initialInventory;

export const initialOccurrences: OccurrenceLog[] = [
  {
    id: 'occ-1',
    timestamp: '08:30',
    reporter: 'Camila (Boutique Flora)',
    category: 'Logística',
    description: 'Pequeno atraso de 20 min na entrega de flores importadas devido a trânsito na Marginal Pinheiros.',
    severity: 'baixa',
    resolved: true,
    resolutionNotes: 'Caminhão chegou às 08:50 e montagem compensou no bosque.'
  },
  {
    id: 'occ-2',
    timestamp: '11:15',
    reporter: 'Maitre (Gastronomia Jardins)',
    category: 'Logística',
    description: 'Faltaram 5 taças de cristal na caixa lacrada.',
    severity: 'baixa',
    resolved: true,
    resolutionNotes: 'Caminhão de apoio entregou caixa reserva sem custos adicionais.'
  }
];

export const initialOccurrenceLogs = initialOccurrences;

export const initialNotifications: AppNotification[] = [
  {
    id: 'notif-1',
    title: 'Contrato Lido por OCR',
    message: 'Contrato do Buffet Jardins auditado e parcelas lançadas no financeiro.',
    timestamp: 'Há 10 min',
    type: 'info',
    read: false,
  },
  {
    id: 'notif-2',
    title: 'Previsão do Tempo Atualizada',
    message: 'Sol com poucas nuvens para 13/11/2030 em Cotia/SP. Ideal para cerimônia ao ar livre.',
    timestamp: 'Há 1 hora',
    type: 'alerta',
    read: false,
  },
  {
    id: 'notif-3',
    title: 'RSVP Confirmado',
    message: 'Helena Andrade confirmou presença com +1 acompanhante.',
    timestamp: 'Há 3 horas',
    type: 'info',
    read: true,
  },
];
