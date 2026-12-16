import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Initialize Google GenAI SDK (Server-Side Only)
const getGenAI = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("GEMINI_API_KEY não configurada. Funcionalidades de IA usarão modo simulado.");
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// Health Check API
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", appName: "WeddingOS AI", timestamp: new Date().toISOString() });
});

// 1. AI Onboarding Generator Route
app.post("/api/ai/onboarding", async (req, res) => {
  try {
    const coupleData = req.body;
    const ai = getGenAI();

    if (!ai) {
      // Fallback structured response
      return res.json({
        planSummary: `Plano estratégico gerado para o casamento de ${coupleData.brideName || 'Noiva'} & ${coupleData.groomName || 'Noivo'}. Estilo: ${coupleData.style || 'Rústico Chic'}. Orçamento: R$ ${(coupleData.totalBudget || 150000).toLocaleString('pt-BR')}.`,
        keyAdvice: [
          "Garanta a contratação da assessoria cerimonial nos primeiros 30 dias para otimizar negociações.",
          "Reserve o espaço e o buffet com prioridade máxima para garantir a data desejada.",
          "Crie uma margem de reserva de emergência financeira de 10% do orçamento total."
        ],
        customTasks: [
          { title: "Definir estilo das flores e paleta de cores noiva/padrinhos", timeframe: "12_months", priority: "alta" },
          { title: "Aprovar cardápio de ilhas gastronômicas e degustação de doces", timeframe: "8_months", priority: "media" },
          { title: "Enviar Save The Date e ativar site de convites digitais", timeframe: "6_months", priority: "alta" }
        ]
      });
    }

    const prompt = `Você é o WeddingOS AI, o mais avançado planejador e gestor de casamentos do mundo.
Analise as preferências do casal e crie um plano estratégico inicial detalhado em Português do Brasil:
Noiva: ${coupleData.brideName}
Noivo: ${coupleData.groomName}
Data Prevista: ${coupleData.weddingDate}
Convidados: ${coupleData.guestCount}
Orçamento Total: R$ ${coupleData.totalBudget}
Cidade/Local: ${coupleData.city} - ${coupleData.venueName}
Estilo: ${coupleData.style}
Tipo de Cerimônia: ${coupleData.ceremonyType}
História/Desejos: ${coupleData.story || 'Não informado'}

Retorne um JSON estrito contendo:
- planSummary: resumo de 2 parágrafos animador e profissional do projeto
- keyAdvice: array de 4 conselhos e alertas financeiros/logísticos essenciais para este estilo e orçamento
- customTasks: array de 5 tarefas altamente recomendadas para este caso específico, cada uma com title, timeframe (ex: '12_months', '8_months', '6_months', '30_days') e priority ('alta', 'media', 'baixa').`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            planSummary: { type: Type.STRING },
            keyAdvice: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            customTasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  timeframe: { type: Type.STRING },
                  priority: { type: Type.STRING },
                },
                required: ["title", "timeframe", "priority"],
              },
            },
          },
          required: ["planSummary", "keyAdvice", "customTasks"],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Erro na rota /api/ai/onboarding:", error);
    res.status(500).json({ error: error?.message || "Erro ao gerar plano via IA" });
  }
});

// 2. AI Wedding Planner Conversational Chat Route
app.post("/api/ai/chat", async (req, res) => {
  try {
    const { message, contextData } = req.body;
    const ai = getGenAI();

    if (!ai) {
      return res.json({
        reply: `[Modo Auxiliar do WeddingOS AI] Recebi sua pergunta: "${message}". No momento, o valor investido até agora é de R$ ${(contextData?.spentTotal || 88250).toLocaleString('pt-BR')} do orçamento total de R$ ${(contextData?.budgetTotal || 160000).toLocaleString('pt-BR')}. Restam ${(contextData?.pendingTasksCount || 7)} tarefas pendentes. Como posso apoiar os próximos passos?`,
      });
    }

    const systemInstruction = `Você é o assistente virtual executivo WeddingOS AI em Português do Brasil.
Sua postura é elegante, prestativa, altamente eficiente e precisa, especialista em casamentos de médio e alto padrão.
Você tem acesso ao contexto atual do casamento:
- Casal: ${contextData?.brideName || 'Sofia'} & ${contextData?.groomName || 'Gabriel'}
- Data: ${contextData?.weddingDate || '2030-11-13'} em ${contextData?.city || 'São Paulo'}
- Orçamento Total: R$ ${contextData?.budgetTotal || 160000}
- Valor Já Comprometido/Gasto: R$ ${contextData?.spentTotal || 88250}
- Número de Convidados: ${contextData?.guestCount || 180}
- Lista de Fornecedores Ativos: ${contextData?.suppliersCount || 7} contratados
- Tarefas Pendentes: ${contextData?.pendingTasksCount || 7}

Responda com objetividade, clareza, formatação amigável (marcadores quando necessário) e sugira soluções práticas.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: message,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    res.json({ reply: response.text || "Sem resposta gerada." });
  } catch (error: any) {
    console.error("Erro na rota /api/ai/chat:", error);
    res.status(500).json({ error: error?.message || "Erro no chat com IA" });
  }
});

// 3. OCR Contract Scanner Route
app.post("/api/ai/ocr-contract", async (req, res) => {
  try {
    const { contractText, fileName } = req.body;
    const ai = getGenAI();

    if (!ai) {
      return res.json({
        supplierName: "Fornecedor Extraído (Simulação)",
        category: "Buffet",
        cnpj: "12.345.678/0001-99",
        contractTotalValue: 15000,
        paymentSchedule: [
          { date: "2026-08-10", amount: 7500, description: "Sinal de Entrada 50%" },
          { date: "2026-10-25", amount: 7500, description: "Quitação pré-evento 50%" }
        ],
        keyClauses: [
          "Exigência de gerador de energia dedicado no local do evento",
          "Tolerância de até 10% de acréscimo de convidados até 7 dias antes",
          "Taxa de quebra de taças no valor de R$ 18 por unidade"
        ],
        cancellationFines: "Multa de 20% do valor total caso cancelado com mais de 60 dias de antecedência; 50% caso inferior.",
        serviceDeliverables: [
          "Serviço de buffet completo para 180 convidados",
          "12 garçons e 2 maitres",
          "Ilha gastronômica e lanchinho da madrugada"
        ]
      });
    }

    const prompt = `Você é um advogado especialista em auditoria de contratos de eventos e casamentos no Brasil.
Analise o texto do contrato a seguir (do arquivo ${fileName || 'contrato.txt'}) e extraia as informações de forma estruturada:

TEXTO DO CONTRATO:
${contractText}

Instruções:
Extraia um objeto JSON com:
- supplierName: nome da empresa/fornecedor
- category: uma destas categorias exatas ('Buffet', 'Fotógrafo', 'Filmagem', 'DJ & Som', 'Banda & Coral', 'Cerimonial & Assessoria', 'Decoração & Flores', 'Convites & Papelaria', 'Lembrancinhas', 'Mobiliário & Louças', 'Bar & Drinks', 'Vallet & Segurança', 'Iluminação & Gerador', 'Cabine de Fotos & 360', 'Espaço Kids', 'Hotel & Transfer', 'Celebrante & Cartório', 'Vestido & Trajes', 'Beleza & Dia da Noiva', 'Lua de Mel', 'Outros')
- cnpj: CNPJ formatado se houver
- contractTotalValue: número com valor total do contrato em Reais
- paymentSchedule: array de objetos com { date: 'YYYY-MM-DD', amount: número, description: string }
- keyClauses: array de strings com as 3 cláusulas mais importantes ou alertas para os noivos
- cancellationFines: texto explicativo da multa de rescisão
- serviceDeliverables: array de entregáveis/serviços inclusos`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            supplierName: { type: Type.STRING },
            category: { type: Type.STRING },
            cnpj: { type: Type.STRING },
            contractTotalValue: { type: Type.NUMBER },
            paymentSchedule: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  date: { type: Type.STRING },
                  amount: { type: Type.NUMBER },
                  description: { type: Type.STRING },
                },
                required: ["date", "amount", "description"],
              },
            },
            keyClauses: { type: Type.ARRAY, items: { type: Type.STRING } },
            cancellationFines: { type: Type.STRING },
            serviceDeliverables: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ["supplierName", "category", "contractTotalValue", "paymentSchedule", "keyClauses", "cancellationFines", "serviceDeliverables"],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Erro na rota /api/ai/ocr-contract:", error);
    res.status(500).json({ error: error?.message || "Erro ao processar contrato por OCR" });
  }
});

// 4. AI Timeline Recalculator Route
app.post("/api/ai/recalculate-timeline", async (req, res) => {
  try {
    const { eventReason, currentTimeline, minutesShift } = req.body;
    const ai = getGenAI();

    if (!ai) {
      return res.json({
        recalculatedItems: (currentTimeline || []).map((item: any) => ({
          ...item,
          status: item.isCeremony ? 'atrasado' : item.status,
          notes: `Ajustado em +${minutesShift || 30}m devido a: ${eventReason || 'Atraso em trânsito'}`
        })),
        aiAdvice: `Ajustamos os horários em +${minutesShift || 30} minutos. O buffet foi notificado para estender o coquetel receptivo.`
      });
    }

    const prompt = `Você é um cerimonialista executivo especialista em gestão de crises no dia do casamento.
Houve um imprevisto/ocorrência no dia do evento: "${eventReason}".
Ajuste o cronograma de horários deslocando ou reorganizando estrategicamente os eventos para acomodar este imprevisto com o mínimo de impacto na festa.

CRONOGRAMA ATUAL:
${JSON.stringify(currentTimeline)}

Retorne um JSON estrito com:
- aiAdvice: orientação executiva para o cerimonial sobre o que fazer agora
- adjustments: array de objetos com { id: string, newTime: 'HH:MM', statusNote: string } correspondentes aos IDs do cronograma.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            aiAdvice: { type: Type.STRING },
            adjustments: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  newTime: { type: Type.STRING },
                  statusNote: { type: Type.STRING },
                },
                required: ["id", "newTime", "statusNote"],
              },
            },
          },
          required: ["aiAdvice", "adjustments"],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Erro na rota /api/ai/recalculate-timeline:", error);
    res.status(500).json({ error: error?.message || "Erro ao recalcular cronograma" });
  }
});

// 5. AI Vision Moodboard Generator Route
app.post("/api/ai/generate-moodboard", async (req, res) => {
  try {
    const { style, themeColor, venue, element, brideName, groomName, customPrompt } = req.body;
    const ai = getGenAI();

    const getMoodboardImages = (styleName: string, focusElement: string) => {
      const imageryMap: Record<string, Array<{ title: string; url: string; category: string }>> = {
        'Rústico Chic': [
          { title: 'Arranjos Orgânicos e Mesas de Madeira Maciça', url: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1000&q=80', category: 'Mesas & Flores' },
          { title: 'Luzes Quentes Suspensas e Cordões de Led', url: 'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1000&q=80', category: 'Luzes & Atmosphere' },
          { title: 'Altar de Madeira ao Ar Livre no Bosque', url: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1000&q=80', category: 'Cerimônia' },
          { title: 'Mesa de Doces com Velas e Detalhes Dourados', url: 'https://images.unsplash.com/photo-1535141192574-5d4897c13136?auto=format&fit=crop&w=1000&q=80', category: 'Doces & Bolo' },
        ],
        'Boho Elegante': [
          { title: 'Capim dos Pampas e Tonalidades Terracota', url: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1000&q=80', category: 'Paleta & Texturas' },
          { title: 'Cerimônia Acolhedora em Contato com a Natureza', url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=80', category: 'Altar & Garden' },
          { title: 'Mesa Posta em Cerâmica Fosca e Linho', url: 'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=1000&q=80', category: 'Mesa Posta' },
          { title: 'Lounge com Sofás em Couro e Tapetes Étnicos', url: 'https://images.unsplash.com/photo-1529636798458-92182e662485?auto=format&fit=crop&w=1000&q=80', category: 'Lounge VIP' },
        ],
        'Clássico Minimalista': [
          { title: 'Rosas Brancas, Orquídeas e Cristais Lapidados', url: 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=1000&q=80', category: 'Flores & Cristal' },
          { title: 'Salão com Arquitetura e Lustres de Cristal', url: 'https://images.unsplash.com/photo-1545232979-fbfd420f1a9b?auto=format&fit=crop&w=1000&q=80', category: 'Salão de Festas' },
          { title: 'Mesa de Bolo Escultural e Iluminação Focada', url: 'https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&w=1000&q=80', category: 'Bolo & Doces' },
          { title: 'Papelaria Fina em Relevo Seco e Brasão Dourado', url: 'https://images.unsplash.com/photo-1510076803423-a078d6159137?auto=format&fit=crop&w=1000&q=80', category: 'Papelaria' },
        ],
        'Tropical Luxo': [
          { title: 'Costelas de Adão e Flores Tropicais Exóticas', url: 'https://images.unsplash.com/photo-1533038590840-1cde6e66d716?auto=format&fit=crop&w=1000&q=80', category: 'Botânica Tropical' },
          { title: 'Bar de Drinks com Ilha de Cobre e Frutas Fresh', url: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=1000&q=80', category: 'Bar & Drinks' },
          { title: 'Lounge praiano refinado ao cair da tarde', url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80', category: 'Sunset Beach' },
          { title: 'Mesa de Doces com Arranjos Aéreos Frondosos', url: 'https://images.unsplash.com/photo-1525310072745-f49212b5ac6d?auto=format&fit=crop&w=1000&q=80', category: 'Arranjos Aéreos' },
        ]
      };

      const defaultImages = [
        { title: 'Composição Florais & Arranjos Aéreos', url: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1000&q=80', category: 'Decoração' },
        { title: 'Iluminação Cenográfica do Pôr do Sol', url: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1000&q=80', category: 'Espaço' },
        { title: 'Mesa Posta e Louças Selecionadas', url: 'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=1000&q=80', category: 'Mesas' },
        { title: 'Atmosfera Acolhedora e Velas', url: 'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1000&q=80', category: 'Luzes' },
      ];

      return imageryMap[styleName] || defaultImages;
    };

    if (!ai) {
      return res.json({
        title: `Conceito Visual ${style || 'Rústico Elegante'} • ${brideName || 'Sofia'} & ${groomName || 'Gabriel'}`,
        style: style || 'Rústico Chic',
        conceptDescription: `Projeto cenográfico exclusivo focado em sobriedade e acolhimento. Harmoniza os tons de ${themeColor || 'Terracota, Verde Oliva e Creme'} com móveis de madeira de demolição, linho natural e iluminação intimista de cortinas de luzes quentes para o espaço em ${venue || 'Estância das Orquídeas'}.`,
        colorPalette: [
          { name: "Terracota Queimado", hex: "#C57B57" },
          { name: "Verde Sálvia", hex: "#8A9A86" },
          { name: "Creme Areia", hex: "#F5F5F0" },
          { name: "Carvalho Rústico", hex: "#5A5A40" },
          { name: "Dourado Envelhecido", hex: "#C5A27D" }
        ],
        keyElements: [
          "Mesa dos noivos em madeira com trilho orgânico de eucaliptos e velas",
          "Louças em cerâmica artesanal fosca e guardanapos de linho cru",
          "Arranjos aéreos com folhagens desidratadas sobre a pista de dança",
          "Cantinho de fotos com poltronas vintage de vime e letreiro neon"
        ],
        lightingAndAtmosphere: "Atmosfera quente (2700K) com velas cilíndricas de diferentes alturas e iluminação pontual nas ilhas gastronômicas.",
        images: getMoodboardImages(style || 'Rústico Chic', element || 'Geral'),
      });
    }

    const prompt = `Você é um renomado arquiteto e diretor de cenografia de casamentos no Brasil.
Crie um conceito de moodboard visual e projeto de decoração completo para o casamento de ${brideName} & ${groomName}.
Estilo desejado: ${style || 'Rústico Chic'}
Paleta de cores solicitada: ${themeColor || 'Terracota, Verde Oliva e Dourado'}
Local do evento: ${venue || 'Estância ao Ar Livre'}
Elemento em destaque: ${element || 'Mesa dos Noivos & Altar'}
Requisitos extras dos noivos: ${customPrompt || 'Criar atmosfera romântica e acolhedora'}

Retorne um JSON estrito contendo:
- title: título conceitual e poético da composição visual (ex: "Sinfonia Botânica & Tons Terrosos")
- style: nome do estilo
- conceptDescription: texto descritivo de 2 parágrafos com proposta tátil, texturas de tecidos, materiais e arranjos florais
- colorPalette: array de 5 objetos { name: string, hex: string } com nomes em português e códigos hexadecimais harmonizados
- keyElements: array de 4 itens decorativos emblemáticos para a equipe de cenografia
- lightingAndAtmosphere: conceito de iluminação cênica e clima do evento`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            style: { type: Type.STRING },
            conceptDescription: { type: Type.STRING },
            colorPalette: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  hex: { type: Type.STRING },
                },
                required: ["name", "hex"],
              },
            },
            keyElements: { type: Type.ARRAY, items: { type: Type.STRING } },
            lightingAndAtmosphere: { type: Type.STRING },
          },
          required: ["title", "style", "conceptDescription", "colorPalette", "keyElements", "lightingAndAtmosphere"],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    parsed.images = getMoodboardImages(style || 'Rústico Chic', element || 'Geral');
    res.json(parsed);
  } catch (error: any) {
    console.error("Erro na rota /api/ai/generate-moodboard:", error);
    res.status(500).json({ error: error?.message || "Erro ao gerar moodboard com IA" });
  }
});

// 6. AI Priority Task Suggester based on Wedding Date & Time Remaining
app.post("/api/ai/suggest-tasks", async (req, res) => {
  try {
    const { weddingDate, brideName, groomName } = req.body;
    const ai = getGenAI();

    // Calculate days remaining
    const today = new Date();
    const eventDate = new Date(`${weddingDate || '2030-11-13'}T12:00:00`);
    const diffTime = eventDate.getTime() - today.getTime();
    const daysRemaining = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
    const monthsRemaining = Math.max(0, Math.round(daysRemaining / 30));

    if (!ai) {
      let mockSuggestions = [];
      if (daysRemaining <= 30) {
        mockSuggestions = [
          {
            title: 'Realizar ensaio geral do cortejo e confirmar horários dos padrinhos',
            category: 'Cerimonial',
            timeframe: '30_days',
            priority: 'alta',
            assignedTo: 'Cerimonial',
            reasoning: `Faltando apenas ${daysRemaining} dias, o alinhamento de horários com os padrinhos e cortejo evita atrasos na cerimônia.`
          },
          {
            title: 'Enviar mapa de assentos final para o Buffet e Decoração',
            category: 'Logística',
            timeframe: '15_days',
            priority: 'alta',
            assignedTo: 'Assessoria',
            reasoning: 'O buffet precisa do quantitativo exato de mesas e restrições alimentares com 15 dias de antecedência.'
          },
          {
            title: 'Provar traje da noiva/noivo com sapatos e acessórios finais',
            category: 'Vestido & Trajes',
            timeframe: '15_days',
            priority: 'alta',
            assignedTo: 'Noiva',
            reasoning: 'Ajustes finos de última hora garantem conforto total durante toda a festa.'
          }
        ];
      } else if (daysRemaining <= 120) {
        mockSuggestions = [
          {
            title: 'Realizar degustação de doces finos, bolo e ilhas da madrugada',
            category: 'Buffet',
            timeframe: '3_months',
            priority: 'alta',
            assignedTo: 'Noiva & Noivo',
            reasoning: `Com ${monthsRemaining} meses restantes (${daysRemaining} dias), é a janela ideal para definir as quantidades exatas e sabores dos doces.`
          },
          {
            title: 'Agendar ensaio fotográfico Pré-Wedding (Save the Date)',
            category: 'Fotógrafo',
            timeframe: '4_months',
            priority: 'media',
            assignedTo: 'Noiva & Noivo',
            reasoning: 'As fotos do ensaio serão usadas na decoração da entrada e na contagem regressiva do site do casal.'
          },
          {
            title: 'Definir lista de músicas essenciais da cerimônia e abertura de pista',
            category: 'DJ & Som',
            timeframe: '3_months',
            priority: 'media',
            assignedTo: 'Noivo',
            reasoning: 'O DJ precisa aprovar os arranjos e garantir as versões corretas das músicas da entrada e primeira dança.'
          }
        ];
      } else {
        mockSuggestions = [
          {
            title: 'Aprovar o projeto de decoração 3D e paleta floral definitiva',
            category: 'Decoração & Flores',
            timeframe: '8_months',
            priority: 'alta',
            assignedTo: 'Noiva',
            reasoning: `Com ${monthsRemaining} meses de antecedência (${daysRemaining} dias), aprovar a floricultura garante a reserva dos móveis e arranjos desejados.`
          },
          {
            title: 'Fazer o primeiro disparo oficial do Save The Date digital para convidados',
            category: 'Convites & Papelaria',
            timeframe: '6_months',
            priority: 'alta',
            assignedTo: 'Noiva & Noivo',
            reasoning: 'Notificar os convidados com 6 meses de antecedência maximiza a taxa de confirmação no RSVP.'
          },
          {
            title: 'Finalizar degustação do menu principal e contratação de bar de drinks autorais',
            category: 'Bar & Drinks',
            timeframe: '8_months',
            priority: 'media',
            assignedTo: 'Noivo',
            reasoning: 'Definir a carta de drinks autorais permite cotar os insumos e bebidas com antecedência.'
          }
        ];
      }

      return res.json({
        daysRemaining,
        monthsRemaining,
        suggestions: mockSuggestions,
        aiExplanation: `Análise estratégica para ${brideName || 'Noiva'} & ${groomName || 'Noivo'}: Restam exatamente ${daysRemaining} dias (${monthsRemaining} meses) para o casamento (${weddingDate ? new Date(weddingDate).toLocaleDateString('pt-BR', { timeZone: 'UTC' }) : '13/11/2030'}). Priorizamos as 3 entregas de maior impacto no momento.`
      });
    }

    const prompt = `Você é um planejador executivo de casamentos do WeddingOS AI.
Analise a data do casamento e o tempo restante:
- Casal: ${brideName || 'Sofia'} & ${groomName || 'Gabriel'}
- Data do Casamento: ${weddingDate || '2030-11-13'}
- Tempo Restante: ${daysRemaining} dias (${monthsRemaining} meses)

Sugerir exatamente 3 tarefas prioritárias essenciais que o casal e a assessoria DEVEM realizar AGORA, considerando o tempo restante até o evento.

Retorne um JSON estrito contendo:
- daysRemaining: número
- monthsRemaining: número
- aiExplanation: justificativa estratégica em 1 frase
- suggestions: array de 3 objetos com:
  - title: string (nome da tarefa acionável e clara)
  - category: string (categoria exata ex: 'Buffet', 'Fotógrafo', 'Cerimonial', 'Decoração & Flores', 'DJ & Som', 'Vestido & Trajes', 'Convites & Papelaria', 'Logística')
  - timeframe: string ('30_days', '3_months', '6_months', '8_months', '12_months')
  - priority: string ('alta', 'media', 'baixa')
  - assignedTo: string ('Noiva', 'Noivo', 'Noiva & Noivo', 'Assessoria', 'Cerimonial')
  - reasoning: string (explicação do porquê esta tarefa é prioritária exatamente hoje)`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            daysRemaining: { type: Type.NUMBER },
            monthsRemaining: { type: Type.NUMBER },
            aiExplanation: { type: Type.STRING },
            suggestions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  category: { type: Type.STRING },
                  timeframe: { type: Type.STRING },
                  priority: { type: Type.STRING },
                  assignedTo: { type: Type.STRING },
                  reasoning: { type: Type.STRING },
                },
                required: ["title", "category", "timeframe", "priority", "assignedTo", "reasoning"],
              },
            },
          },
          required: ["daysRemaining", "monthsRemaining", "aiExplanation", "suggestions"],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Erro na rota /api/ai/suggest-tasks:", error);
    res.status(500).json({ error: error?.message || "Erro ao sugerir tarefas via IA" });
  }
});

// Vite & Static file serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`WeddingOS AI Server rodando na porta ${PORT}`);
  });
}

startServer();
