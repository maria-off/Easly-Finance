import React from 'react';
import { Landmark, TrendingDown, ArrowUpRight, Calculator, HelpCircle } from 'lucide-react';

interface StatCardsProps {
  totalAssets: number;     // "quanto eu tenho na conta" (Soma de bancos + dinheiro em nota + reserva)
  totalProjection: number; // "projeção de gastos" (Despesas em Aberto)
  totalIncomeMonth: number; // "receitas recebidas (mês)" (Receitas pagas/recebidas)
  simulatedBalance: number; // "simulação de saldos" (totalAssets - totalProjection)
}

export default function StatCards({ 
  totalAssets, 
  totalProjection, 
  totalIncomeMonth, 
  simulatedBalance 
}: StatCardsProps) {
  
  const formatCurrency = (value: number) => {
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6" id="upper-stats-grid">
      
      {/* CARD 1: QUANTO TENHO NA CONTA */}
      <div 
        id="stat-card-assets" 
        className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm hover:shadow-emerald-500/5 transition-all relative overflow-hidden"
      >
        <div className="flex justify-between items-start">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Quanto tenho na conta</p>
            <h3 className="text-2xl font-bold font-sans text-white mt-1.5 tracking-tight">
              {formatCurrency(totalAssets)}
            </h3>
            <p className="text-[10px] text-slate-500 mt-1">Soma de bancos, espécie e reservas</p>
          </div>
          <div className="p-2.5 bg-emerald-500/10 text-emerald-400 rounded-xl">
            <Landmark className="w-5 h-5" />
          </div>
        </div>
        <div className="absolute bottom-0 left-0 h-1 bg-emerald-500 w-full opacity-60"></div>
      </div>

      {/* CARD 2: PROJEÇÃO DE GASTOS */}
      <div 
        id="stat-card-projection" 
        className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm hover:shadow-amber-500/5 transition-all relative overflow-hidden"
      >
        <div className="flex justify-between items-start">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Projeção de Gastos</p>
            <h3 className="text-2xl font-bold font-sans text-amber-400 mt-1.5 tracking-tight">
              {formatCurrency(totalProjection)}
            </h3>
            <p className="text-[10px] text-slate-500 mt-1">Despesas marcadas em aberto</p>
          </div>
          <div className="p-2.5 bg-amber-500/10 text-amber-400 rounded-xl">
            <TrendingDown className="w-5 h-5" />
          </div>
        </div>
        <div className="absolute bottom-0 left-0 h-1 bg-amber-500 w-full opacity-60"></div>
      </div>

      {/* CARD 3: RECEITAS RECEBIDAS (MÊS) */}
      <div 
        id="stat-card-income" 
        className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm hover:shadow-cyan-500/5 transition-all relative overflow-hidden"
      >
        <div className="flex justify-between items-start">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Receitas Recebidas</p>
            <h3 className="text-2xl font-bold font-sans text-emerald-400 mt-1.5 tracking-tight">
              {formatCurrency(totalIncomeMonth)}
            </h3>
            <p className="text-[10px] text-slate-500 mt-1">Receitas confirmadas no mês</p>
          </div>
          <div className="p-2.5 bg-emerald-500/10 text-emerald-400 rounded-xl">
            <ArrowUpRight className="w-5 h-5" />
          </div>
        </div>
        <div className="absolute bottom-0 left-0 h-1 bg-cyan-500 w-full opacity-60"></div>
      </div>

      {/* CARD 4: SIMULAÇÃO DE SALDOS */}
      <div 
        id="stat-card-simulation" 
        className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm hover:shadow-indigo-500/5 transition-all relative overflow-hidden"
      >
        <div className="flex justify-between items-start">
          <div>
            <div className="flex items-center space-x-1 group">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Simulação de Saldos</p>
              <div className="relative cursor-help">
                <HelpCircle className="w-3.5 h-3.5 text-slate-500 hover:text-slate-300" />
                <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-1 w-48 p-2 bg-slate-950 text-[10px] text-slate-300 rounded shadow-xl opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50">
                  Saldo projetado final após quitação de todas as contas em aberto.
                </span>
              </div>
            </div>
            <h3 className={`text-2xl font-bold font-sans mt-1.5 tracking-tight ${simulatedBalance >= 0 ? 'text-indigo-400' : 'text-rose-400'}`}>
              {formatCurrency(simulatedBalance)}
            </h3>
            <p className="text-[10px] text-slate-500 mt-1">Saldo Líquido - Contas em Aberto</p>
          </div>
          <div className="p-2.5 bg-indigo-500/10 text-indigo-400 rounded-xl">
            <Calculator className="w-5 h-5" />
          </div>
        </div>
        <div className="absolute bottom-0 left-0 h-1 bg-indigo-500 w-full opacity-60"></div>
      </div>

    </div>
  );
}
