import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Gemini safely using recommended SDK initializer
  let ai: GoogleGenAI | null = null;
  try {
    if (process.env.GEMINI_API_KEY) {
      ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
    }
  } catch (err) {
    console.error("Failed to initialize Gemini Client:", err);
  }

  // API Route for Smart Fiscal Audit using Gemini-3.5-flash
  app.post("/api/fiscal-ai", async (req, res) => {
    try {
      const { balances, projection, incomeReceived, savings, cash, transactions } = req.body;

      if (!ai) {
        return res.json({
          analysis: `### 🤖 Consultor Fiscal Inteligente (Sem Chave de API)

Para ativar a auditoria financeira em tempo real com Inteligência Artificial, configure a sua **GEMINI_API_KEY** no painel de segredos da plataforma (**Settings > Secrets** no canto superior direito).

#### 📊 Análise Rápida Baseada em Regras Locais:
* **Liquidez Financeira**: Atualmente você tem **R$ ${((balances?.total || 0) + (cash || 0) + (savings || 0)).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}** somando todas as contas, dinheiro vivo e reservas.
* **Projeção de Gastos**: Despesas futuras e parcelas pendentes chegam a **R$ ${(projection || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}**.
* **Simulação de Saldo**: Após pagar todas as pendências, restará o saldo líquido estimado de **R$ ${(((balances?.total || 0) + (cash || 0) + (savings || 0)) - (projection || 0)).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}**.
* **Reserva de Emergência**: Sua reserva representa **${(((savings || 0) / ((balances?.total || 1) + (cash || 0) + (savings || 0))) * 100).toFixed(1)}%** do seu patrimônio visível. Recomenda-se manter pelo menos de 3 a 6 meses de despesas médias guardados aqui.

*Adicione a chave do Gemini no painel de Secrets para obter diagnósticos profundos e planos de economia estruturados!*`
        });
      }

      const totalBalance = (balances?.total || 0) + (cash || 0) + (savings || 0);
      const projectedLeft = totalBalance - (projection || 0);
      
      const prompt = `Analise de forma amigável, construtiva e perspicaz a saúde financeira do usuário baseando-se nestas informações reais da plataforma "Easiy Finance" em português brasileiro:
      
1. RECURSOS DISPONÍVEIS ATUALMENTE:
   - Saldo líquido somado em bancos: R$ ${(balances?.total || 0).toFixed(2)}
   - Saldos por instituição:
${(balances?.details || []).map((b: any) => `     * ${b.name}: R$ ${b.balance.toFixed(2)} (Limite do Cartão: R$ ${b.limit.toFixed(2)}, Limite Utilizado: R$ ${b.usedLimit.toFixed(2)})`).join("\n")}
   - Dinheiro físico em espécie (em nota): R$ ${(cash || 0).toFixed(2)}
   - Reserva financeira de Poupança/Investimento: R$ ${(savings || 0).toFixed(2)}
   - Patrimônio total controlado: R$ ${totalBalance.toFixed(2)}

2. FLUXO DE CAIXA E PROJEÇÕES:
   - Receita já consolidada/recebida no mês: R$ ${(incomeReceived || 0).toFixed(2)}
   - Projeção de Gastos (despesas em aberto ou programadas): R$ ${(projection || 0).toFixed(2)}
   - Simulação de Saldo Final Líquido (Patrimônio - Projeções): R$ ${projectedLeft.toFixed(2)}

3. ÚLTIMAS TRANSAÇÕES PARA CONTEXTO:
${(transactions || []).slice(0, 10).map((t: any) => `   * [${t.date}] ${t.category} - ${t.type === 'income' ? 'Entrada' : 'Saída'} - R$ ${t.amount.toFixed(2)} [Status: ${t.status === 'paid' ? 'Pago via ' + t.source : 'Pendente'}]`).join("\n")}

Escreva um relatório de diagnóstico da vida fiscal do usuário altamente cativante, com formatação Markdown impecável, espaçamento elegante e emojis discretos.
O texto deve incluir:
- **Nota da Saúde Fiscal** (Dê uma pontuação matemática de 0 a 100 baseada na reserva vs despesa vs saldo projetado).
- **Diagnóstico do Mês**: Avalie as transações e o balanço líquido. O usuário está gastando mais do que ganha? Como está a distribuição nos bancos (Nubank, Itaú, etc) e dinheiro em mãos?
- **Análise dos Cartões & Limites**: Destaque se o usuário corre risco com limites comprometidos.
- **3 Recomendações Críticas customizadas**: Ações do tipo "mova R$ X para a reserva", "pague tal banco primeiro", etc.

Mostre maestria e foco em encorajamento!`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
      });

      res.json({ analysis: response.text });
    } catch (error: any) {
      console.error("AI Assistant Endpoint Error:", error);
      res.status(500).json({ error: error?.message || "Erro interno do servidor ao gerar relatório AI." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
