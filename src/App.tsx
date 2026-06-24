import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  Download, 
  RotateCcw, 
  Sparkles, 
  ShieldAlert, 
  Landmark, 
  Wallet, 
  TrendingUp, 
  Calendar, 
  Check, 
  X, 
  CreditCard, 
  Clock, 
  PieChart, 
  Sparkle, 
  Printer, 
  AlertCircle,
  PiggyBank,
  CheckCircle,
  HelpCircle,
  Info,
  DollarSign
} from 'lucide-react';
import Header from './components/Header';
import StatCards from './components/StatCards';
import { BankAccount, Transaction, SmartAlert, CategoryType } from './types';
import { INITIAL_BANKS, INITIAL_TRANSACTIONS, CATEGORIES_CONFIG } from './data';

export default function App() {
  // --- Persistent State ---
  const [banks, setBanks] = useState<BankAccount[]>(() => {
    const saved = localStorage.getItem('easiy_banks');
    return saved ? JSON.parse(saved) : INITIAL_BANKS;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('easiy_transactions');
    return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
  });

  const [cashInHand, setCashInHand] = useState<number>(() => {
    const saved = localStorage.getItem('easiy_cash');
    return saved ? parseFloat(saved) : 480.00; // default physical cash "em nota"
  });

  const [savingsReserve, setSavingsReserve] = useState<number>(() => {
    const saved = localStorage.getItem('easiy_reserve');
    return saved ? parseFloat(saved) : 2500.00; // default emergency reserve "reserva"
  });

  const [alerts, setAlerts] = useState<SmartAlert[]>([]);

  // --- UI Control State ---
  const [showAddBank, setShowAddBank] = useState(false);
  const [newBankName, setNewBankName] = useState('');
  const [newBankBalance, setNewBankBalance] = useState('');
  const [newBankLimit, setNewBankLimit] = useState('');

  const [showAddTransaction, setShowAddTransaction] = useState(false);
  const [txDesc, setTxDesc] = useState('');
  const [txAmount, setTxAmount] = useState('');
  const [txType, setTxType] = useState<'income' | 'expense'>('expense');
  const [txCategory, setTxCategory] = useState<string>('Alimentação');
  const [txStatus, setTxStatus] = useState<'paid' | 'open'>('paid');
  const [txSource, setTxSource] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('easiy_banks');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.length > 0) {
          return parsed[0].name;
        }
      }
    } catch (e) {
      // fallback
    }
    return 'Nubank';
  });
  const [txDate, setTxDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });

  // Filters state
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [filterBank, setFilterBank] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // AI Auditor results state
  const [aiAnalysis, setAiAnalysis] = useState<string>('');
  const [aiLoading, setAiLoading] = useState(false);

  // Manual Adjustments Modals
  const [showAdjustCash, setShowAdjustCash] = useState(false);
  const [adjustAmount, setAdjustAmount] = useState('');
  const [adjustType, setAdjustType] = useState<'add' | 'remove'>('add');
  const [adjustTarget, setAdjustTarget] = useState<'cash' | 'reserve'>('cash');

  // Save changes to localStorage on any state modification
  useEffect(() => {
    localStorage.setItem('easiy_banks', JSON.stringify(banks));
  }, [banks]);

  useEffect(() => {
    localStorage.setItem('easiy_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('easiy_cash', cashInHand.toString());
  }, [cashInHand]);

  useEffect(() => {
    localStorage.setItem('easiy_reserve', savingsReserve.toString());
  }, [savingsReserve]);

  // Dynamic Intelligence Notifications Generator (Runs as business logic)
  useEffect(() => {
    const list: SmartAlert[] = [];
    const timestamp = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

    // 1. Check card limits for warnings
    banks.forEach(bank => {
      if (bank.limit > 0) {
        const percentUsed = (bank.usedLimit / bank.limit) * 100;
        if (percentUsed >= 80) {
          list.push({
            id: `alert-limit-${bank.id}`,
            type: 'warning',
            message: `Cartão ${bank.name}: Limite crítico consumido! Atualmente em ${percentUsed.toFixed(1)}% (R$ ${bank.usedLimit.toFixed(2)} de R$ ${bank.limit.toFixed(2)}).`,
            bankName: bank.name,
            timestamp
          });
        }
      }
    });

    // 2. Calculated dynamic balance warns
    const totalAssets = banks.reduce((sum, b) => sum + b.balance, 0) + cashInHand + savingsReserve;
    const openExpensesSum = transactions
      .filter(t => t.type === 'expense' && t.status === 'open')
      .reduce((sum, t) => sum + t.amount, 0);
    const projectedBalance = totalAssets - openExpensesSum;

    if (projectedBalance < 300 && projectedBalance >= 0) {
      list.push({
        id: 'alert-projected-low',
        type: 'warning',
        message: `Atenção: Saldo simulado de projeção está muito baixo (R$ ${projectedBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}). Evite novas despesas em aberto!`,
        timestamp
      });
    } else if (projectedBalance < 0) {
      list.push({
        id: 'alert-projected-negative',
        type: 'warning',
        message: `Risco de Inadimplência! Suas contas em aberto programadas superam seus recursos em R$ ${Math.abs(projectedBalance).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}.`,
        timestamp
      });
    }

    // 3. Positive backup indicator
    if (savingsReserve > totalAssets * 0.3) {
      list.push({
        id: 'alert-savings-good',
        type: 'success',
        message: `Excelente reserva de emergência! Suas economias representam mais de 30% do seu patrimônio físico monitorado.`,
        timestamp
      });
    }

    setAlerts(list);
  }, [banks, transactions, cashInHand, savingsReserve]);

  // --- Dynamic Financial Metrics Calculations ---
  // A. "Quanto eu tenho na conta" (All current liquid assets: Bank current balances + Cash in hand + Savings)
  const totalAssetsValue = banks.reduce((sum, b) => sum + b.balance, 0) + cashInHand + savingsReserve;

  // B. "Projeção de gastos" (All pending 'open' expenses in register)
  const totalProjectionValue = transactions
    .filter(t => t.type === 'expense' && t.status === 'open')
    .reduce((sum, t) => sum + t.amount, 0);

  // C. "Receitas recebidas (mês)" (All received 'paid' incomes)
  const totalIncomeReceivedMonth = transactions
    .filter(t => t.type === 'income' && t.status === 'paid')
    .reduce((sum, t) => sum + t.amount, 0);

  // D. "Simulação de saldos" (Current assets minus the projection of open expenses)
  const simulatedBalanceValue = totalAssetsValue - totalProjectionValue;

  // --- Transaction Ledger Operations ---
  const handleAddTransactionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!txDesc.trim() || !txAmount) return;

    const amountNum = parseFloat(txAmount);
    if (isNaN(amountNum) || amountNum <= 0) return;

    const today = new Date();
    const formattedTime = today.toLocaleDateString('pt-BR') + ' às ' + today.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

    // Build the ledger transaction
    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      description: txDesc,
      amount: amountNum,
      type: txType,
      category: txCategory,
      date: txDate,
      status: txStatus,
      source: txSource,
      paymentDateTime: txStatus === 'paid' ? formattedTime : undefined
    };

    // Apply immediate financial changes to assets if marked as "PAID"
    if (txStatus === 'paid') {
      applyLedgerImpact(txType, amountNum, txSource, 'apply');
    }

    setTransactions(prev => [newTx, ...prev]);

    // Reset Form & Close
    setTxDesc('');
    setTxAmount('');
    setShowAddTransaction(false);
  };

  // Utility to subtract/add from respective financial pocket
  const applyLedgerImpact = (type: 'income' | 'expense', amount: number, source: string, action: 'apply' | 'revert') => {
    const isApply = action === 'apply';
    const multiplier = type === 'income' ? (isApply ? 1 : -1) : (isApply ? -1 : 1);
    const scale = amount * multiplier;

    if (source === 'Dinheiro em nota') {
      setCashInHand(prev => Math.max(0, prev + scale));
    } else if (source === 'Reserva') {
      setSavingsReserve(prev => Math.max(0, prev + scale));
    } else {
      // Find the specific bank account and modify balance
      setBanks(prevBanks => {
        return prevBanks.map(b => {
          if (b.name === source) {
            const nextBalance = b.balance + scale;
            
            // If credit card transaction was simulated, also update credit limit usage optionally as display metric
            let nextUsedLimit = b.usedLimit;
            if (type === 'expense') {
              if (isApply) {
                // used card limit moves up
                nextUsedLimit = Math.min(b.limit, b.usedLimit + amount);
              } else {
                nextUsedLimit = Math.max(0, b.usedLimit - amount);
              }
            }

            return { 
              ...b, 
              balance: Math.max(0, nextBalance),
              usedLimit: nextUsedLimit
            };
          }
          return b;
        });
      });
    }
  };

  // Convert a pending 'open' transaction into 'paid' immediately
  const handlePayNow = (txId: string, customSource: string) => {
    const today = new Date();
    const formattedTime = today.toLocaleDateString('pt-BR') + ' às ' + today.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

    setTransactions(prev => {
      return prev.map(t => {
        if (t.id === txId) {
          // Double check to avoid double-charging
          if (t.status === 'paid') return t;

          // Apply balance deduction
          applyLedgerImpact(t.type, t.amount, customSource, 'apply');

          return {
            ...t,
            status: 'paid',
            source: customSource,
            paymentDateTime: formattedTime
          };
        }
        return t;
      });
    });
  };

  // Revert a 'paid' transaction back into an 'open' pending projection
  const handleRevertToOpen = (txId: string) => {
    setTransactions(prev => {
      return prev.map(t => {
        if (t.id === txId) {
          if (t.status === 'open') return t;

          // Revert financial balance effect
          applyLedgerImpact(t.type, t.amount, t.source, 'revert');

          return {
            ...t,
            status: 'open',
            source: 'Nenhum (Projeção)',
            paymentDateTime: undefined
          };
        }
        return t;
      });
    });
  };

  // Completely delete a transaction, reverting its balance impact if already paid
  const handleDeleteTransaction = (txId: string) => {
    const target = transactions.find(t => t.id === txId);
    if (!target) return;

    if (target.status === 'paid') {
      applyLedgerImpact(target.type, target.amount, target.source, 'revert');
    }

    setTransactions(prev => prev.filter(t => t.id !== txId));
  };

  // --- Bank Account Registration Management ---
  const handleAddBankSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBankName.trim() || !newBankBalance) return;

    const bal = parseFloat(newBankBalance);
    const lim = parseFloat(newBankLimit) || 0;

    if (isNaN(bal)) return;

    const colors = [
      'from-purple-600 to-purple-800',
      'from-blue-600 to-indigo-800',
      'from-emerald-600 to-teal-800',
      'from-rose-600 to-pink-800',
      'from-amber-600 to-orange-800'
    ];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];

    const newAcc: BankAccount = {
      id: `bank-${Date.now()}`,
      name: newBankName,
      balance: bal,
      limit: lim,
      usedLimit: 0,
      color: randomColor
    };

    setBanks(prev => [...prev, newAcc]);
    setNewBankName('');
    setNewBankBalance('');
    setNewBankLimit('');
    setShowAddBank(false);
  };

  // Delete/Unregister a Bank Account
  const handleDeleteBank = (bankId: string, bankName: string) => {
    if (confirm(`Tem certeza que deseja remover o banco ${bankName}? Suas movimentações passadas marcadas neste banco continuarão no histórico de extratos.`)) {
      setBanks(prev => prev.filter(b => b.id !== bankId));
    }
  };

  // Manual Adjustments to reserves/cash in hand
  const handleAdjustSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(adjustAmount);
    if (isNaN(val) || val <= 0) return;

    const change = adjustType === 'add' ? val : -val;

    if (adjustTarget === 'cash') {
      setCashInHand(prev => Math.max(0, prev + change));
      // Save pseudo transaction log for user tracking
      const logs: Transaction = {
        id: `tx-adjust-${Date.now()}`,
        description: `Ajuste manual de Caixa físico (${adjustType === 'add' ? 'Aporte' : 'Retirada'})`,
        amount: val,
        type: adjustType === 'add' ? 'income' : 'expense',
        category: 'Outros',
        date: new Date().toISOString().split('T')[0],
        status: 'paid',
        source: 'Dinheiro em nota',
        paymentDateTime: new Date().toLocaleDateString('pt-BR') + ' ' + new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
      };
      setTransactions(prev => [logs, ...prev]);
    } else {
      setSavingsReserve(prev => Math.max(0, prev + change));
      const logs: Transaction = {
        id: `tx-adjust-${Date.now()}`,
        description: `Ajuste manual de Reserva (${adjustType === 'add' ? 'Depósito' : 'Retirada'})`,
        amount: val,
        type: adjustType === 'add' ? 'income' : 'expense',
        category: 'Reserva',
        date: new Date().toISOString().split('T')[0],
        status: 'paid',
        source: 'Reserva',
        paymentDateTime: new Date().toLocaleDateString('pt-BR') + ' ' + new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
      };
      setTransactions(prev => [logs, ...prev]);
    }

    setAdjustAmount('');
    setShowAdjustCash(false);
  };

  // --- Reset Simulation Data to Default Defaults ---
  const handleResetData = () => {
    if (confirm('Deseja realmente redefinir as contas, despesas e saldos para os valores demonstrativos originais?')) {
      localStorage.removeItem('easiy_banks');
      localStorage.removeItem('easiy_transactions');
      localStorage.removeItem('easiy_cash');
      localStorage.removeItem('easiy_reserve');
      setBanks(INITIAL_BANKS);
      setTransactions(INITIAL_TRANSACTIONS);
      setCashInHand(480.00);
      setSavingsReserve(2500.00);
      setAiAnalysis('');
    }
  };

  // --- CSV Export Generation ---
  const handleExportCSV = () => {
    // Generate headers
    const headers = ['Descrição', 'Valor', 'Tipo', 'Categoria', 'Data', 'Status', 'Destino/Banco', 'Data do Pagamento'];
    const rows = transactions.map(t => [
      t.description.replace(/,/g, ' '),
      t.amount.toString(),
      t.type === 'income' ? 'Receita' : 'Despesa',
      t.category,
      t.date,
      t.status === 'paid' ? 'Pago' : 'Pendente/Aberto',
      t.source,
      t.paymentDateTime || ''
    ]);

    const csvContent = "data:text/csv;charset=utf-8,\uFEFF" 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `easiy-finance-extrato-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // --- Print Financial Summary Report ---
  const handlePrintSummary = () => {
    window.print();
  };

  // --- Gemini API Fiscal Life Assessment Requester ---
  const handleConsultAI = async () => {
    setAiLoading(true);
    setAiAnalysis('');
    try {
      const resp = await fetch('/api/fiscal-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          balances: {
            total: banks.reduce((sum, b) => sum + b.balance, 0),
            details: banks.map(b => ({ name: b.name, balance: b.balance, limit: b.limit, usedLimit: b.usedLimit }))
          },
          cash: cashInHand,
          savings: savingsReserve,
          projection: totalProjectionValue,
          incomeReceived: totalIncomeReceivedMonth,
          transactions: transactions
        })
      });
      const data = await resp.json();
      if (data && data.analysis) {
        setAiAnalysis(data.analysis);
      } else {
        setAiAnalysis("### Desculpe\nOcorreu um erro ao gerar a auditoria com Inteligência Artificial. Verifique se o servidor está ativo.");
      }
    } catch (err: any) {
      console.error(err);
      setAiAnalysis("### Erro ao se conectar\nNão foi possível obter resposta do servidor local da aplicação");
    } finally {
      setAiLoading(false);
    }
  };

  // --- Category Expense Accumulation Calculator for Visual Bars ---
  const expensesByCategory = CATEGORIES_CONFIG.map(cat => {
    const total = transactions
      .filter(t => t.type === 'expense' && t.category === cat.name)
      .reduce((sum, t) => sum + t.amount, 0);
    return { ...cat, total };
  });
  const totalExpensesSum = expensesByCategory.reduce((sum, c) => sum + c.total, 0) || 1;

  // --- Filtering Transactions list ---
  const filteredTransactions = transactions.filter(t => {
    const matchesType = filterType === 'all' || t.type === filterType;
    const matchesBank = filterBank === 'all' || t.source === filterBank || (filterBank === 'Nenhum' && t.status === 'open');
    const matchesCategory = filterCategory === 'all' || t.category === filterCategory;
    const matchesSearch = t.description.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          t.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesBank && matchesCategory && matchesSearch;
  });

  return (
    <div id="app-root-container" className="min-h-screen bg-slate-950 text-slate-200 font-sans flex flex-col justify-between selection:bg-emerald-500 selection:text-slate-900">
      
      {/* Header with alerts notification center */}
      <Header alerts={alerts} onClearAlerts={() => setAlerts([])} />

      {/* Main Panel Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        
        {/* Banner with helpful info */}
        <div id="welcome-alert" className="bg-gradient-to-r from-emerald-950/40 via-slate-900 to-indigo-950/30 border border-slate-800 p-4 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="flex h-2 w-2 rounded-full bg-emerald-400"></span>
              <h2 className="text-sm font-bold text-slate-100 flex items-center gap-1.5 font-mono">
                SISTEMA INTEGRADO ATIVO
              </h2>
            </div>
            <p className="text-xs text-slate-300 mt-1">
              Registre contas bancárias e simule quitações de despesas em tempo real. O saldo do respectivo banco é afetado imediatamente na quitação de parcelas!
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <button 
              id="reset-data-btn"
              onClick={handleResetData}
              className="px-3 py-1.5 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-slate-300 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all"
              title="Restaurar simulação de demonstração"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Demover Dados</span>
            </button>
            <button 
              onClick={handlePrintSummary} 
              className="px-3 py-1.5 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-slate-300 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Imprimir Relatório</span>
            </button>
          </div>
        </div>

        {/* Custom Premium Stats Ribbon - Dynamic financial projections request */}
        <StatCards 
          totalAssets={totalAssetsValue} 
          totalProjection={totalProjectionValue} 
          totalIncomeMonth={totalIncomeReceivedMonth} 
          simulatedBalance={simulatedBalanceValue} 
        />

        {/* 3-Column Visual Grid Dashboard */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* --- LEFT COLUMN: BANKS AND CARD LIMITS (3/12 width) --- */}
          <section id="sidebar-banks-and-limits" className="lg:col-span-3 space-y-5">
            <div className="flex justify-between items-center px-1">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center space-x-1.5">
                <Landmark className="w-3.5 h-3.5 text-emerald-400" />
                <span>Contas Bancárias e Cartões</span>
              </h3>
              <button
                id="add-bank-open-btn"
                onClick={() => setShowAddBank(true)}
                className="p-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 rounded-lg transition-all text-xs flex items-center space-x-0.5"
                title="Cadastrar nova conta do banco"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Novo</span>
              </button>
            </div>

            {/* List of accounts with limits */}
            <div className="space-y-3">
              {banks.length === 0 ? (
                <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl text-center text-xs text-slate-500" id="no-banks-logged">
                  Nenhuma conta cadastrada. Use o botão acima para adicionar de forma simples!
                </div>
              ) : (
                banks.map(bank => {
                  const usedPercentage = bank.limit > 0 ? (bank.usedLimit / bank.limit) * 100 : 0;
                  return (
                    <div 
                      key={bank.id} 
                      className={`relative bg-gradient-to-br ${bank.color} rounded-2xl p-4 text-white shadow-xl min-h-[140px] flex flex-col justify-between overflow-hidden border border-white/5 transition-transform hover:scale-[1.01]`}
                      id={`bank-card-${bank.id}`}
                    >
                      {/* Grid background glass bubble */}
                      <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-white/5 rounded-full blur-xl"></div>
                      
                      {/* Top bar info */}
                      <div className="flex justify-between items-start z-10">
                        <div>
                          <p className="text-[10px] uppercase font-bold tracking-widest opacity-80">Conta Corrente</p>
                          <h4 className="font-bold text-base font-sans tracking-tight">{bank.name}</h4>
                        </div>
                        <button 
                          onClick={() => handleDeleteBank(bank.id, bank.name)}
                          className="p-1 hover:bg-white/20 text-white/70 hover:text-white rounded transition-colors text-xs"
                          title="Remover Conta"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Middle bar balance */}
                      <div className="my-1.5 z-10">
                        <p className="text-[10px] opacity-75 font-mono">Saldo Disponível</p>
                        <p className="text-xl font-extrabold tracking-tight">
                          {bank.balance.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                        </p>
                      </div>

                      {/* Bottom limit metrics bar */}
                      <div className="pt-2 border-t border-white/10 z-10 text-[10px] space-y-1 bg-black/10 -mx-4 -mb-4 p-3 rounded-b-2xl">
                        <div className="flex justify-between font-mono">
                          <span>Limite do Cartão:</span>
                          <span className="font-bold">{bank.limit.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                        </div>
                        <div className="flex justify-between font-mono">
                          <span>A pagar na fatura:</span>
                          <span className="text-amber-300 font-bold">{bank.usedLimit.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                        </div>
                        
                        {/* Progress limit bar */}
                        {bank.limit > 0 && (
                          <div className="mt-1">
                            <div className="w-full bg-white/20 h-1.5 rounded-full overflow-hidden">
                              <div 
                                className={`h-full ${usedPercentage >= 80 ? 'bg-rose-400' : 'bg-emerald-400'} rounded-full`}
                                style={{ width: `${Math.min(100, usedPercentage)}%` }}
                              ></div>
                            </div>
                            <div className="flex justify-between text-[8px] opacity-75 mt-0.5">
                              <span>Consumo do limite</span>
                              <span>{usedPercentage.toFixed(0)}%</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}

              {/* Physical Cash (Dinheiro Vivo em nota) Details */}
              <div id="cash-in-hand-block" className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex justify-between items-center hover:border-emerald-500/30 transition-colors">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl">
                    <Wallet className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-mono tracking-wider block">DINHEIRO EM NOTA (ESPÉCIE)</span>
                    <span className="text-base font-bold text-slate-100">
                      {cashInHand.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </span>
                  </div>
                </div>
                <button 
                  onClick={() => {
                    setAdjustTarget('cash');
                    setAdjustType('add');
                    setShowAdjustCash(true);
                  }}
                  className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-[10px] text-slate-300 font-medium transition-colors"
                >
                  Ajustar
                </button>
              </div>

              {/* Emergent Savings Reserves block */}
              <div id="savings-reserve-block" className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex justify-between items-center hover:border-cyan-500/30 transition-colors">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-cyan-500/10 text-cyan-400 rounded-xl">
                    <PiggyBank className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-mono tracking-wider block">RESERVA DE POUPANÇA</span>
                    <span className="text-base font-bold text-slate-100">
                      {savingsReserve.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </span>
                  </div>
                </div>
                <button 
                  onClick={() => {
                    setAdjustTarget('reserve');
                    setAdjustType('add');
                    setShowAdjustCash(true);
                  }}
                  className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-[10px] text-slate-300 font-medium transition-colors"
                >
                  Depositar
                </button>
              </div>

            </div>
          </section>

          {/* --- CENTER COLUMN: MAIN TRANSACTION LEDGER (6/12 width) --- */}
          <section id="center-transaction-feed" className="lg:col-span-6 space-y-4">
            
            <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
              
              {/* Header inside transaction card */}
              <div className="p-4 sm:p-5 border-b border-slate-800 bg-slate-900/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <h3 className="font-bold text-slate-100 text-base">Movimentação Consolidadas e Projeções</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Clique no status para quitar despesas em aberto e subtrair do respectivo banco</p>
                </div>
                
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    id="add-transaction-open-btn"
                    onClick={() => setShowAddTransaction(!showAddTransaction)}
                    className="flex-1 sm:flex-none text-xs bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-3 py-2 rounded-xl transition-all shadow-md shadow-emerald-500/10 flex items-center justify-center space-x-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Lançar Despesa / Receita</span>
                  </button>

                  <button
                    onClick={handleExportCSV}
                    className="p-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 rounded-xl transition-all"
                    title="Exportar Planilha de Movimentação (CSV)"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Dynamic Lançamento Form Drawer inside interface */}
              {showAddTransaction && (
                <form 
                  onSubmit={handleAddTransactionSubmit}
                  className="p-4 sm:p-5 bg-slate-950 border-b border-slate-800 space-y-4 animate-in slide-in-from-top duration-200"
                  id="transaction-register-form"
                >
                  <h4 className="text-xs font-bold text-emerald-400 font-mono uppercase tracking-wider">Novo Lançamento Fiscal</h4>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Description */}
                    <div className="space-y-1">
                      <label className="block text-xs font-semibold text-slate-400 uppercase">Descrição da transação</label>
                      <input 
                        type="text" 
                        required
                        value={txDesc}
                        onChange={(e) => setTxDesc(e.target.value)}
                        placeholder="Ex: Aluguel, Supermercado, Salário"
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl text-xs text-white p-2.5 focus:border-emerald-500 focus:outline-none"
                      />
                    </div>

                    {/* Amount */}
                    <div className="space-y-1">
                      <label className="block text-xs font-semibold text-slate-400 uppercase">Valor (R$)</label>
                      <div className="relative">
                        <span className="absolute left-3 top-2.5 text-slate-500 text-xs">R$</span>
                        <input 
                          type="number" 
                          step="0.01"
                          required
                          value={txAmount}
                          onChange={(e) => setTxAmount(e.target.value)}
                          placeholder="0,00"
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl text-xs text-white p-2.5 pl-8 focus:border-emerald-500 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {/* Type select */}
                    <div className="space-y-1">
                      <label className="block text-xs font-semibold text-slate-400 uppercase">Tipo</label>
                      <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800">
                        <button
                          type="button"
                          onClick={() => setTxType('expense')}
                          className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${txType === 'expense' ? 'bg-rose-500/20 text-rose-400' : 'text-slate-400'}`}
                        >
                          Despesa (-)
                        </button>
                        <button
                          type="button"
                          onClick={() => setTxType('income')}
                          className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${txType === 'income' ? 'bg-emerald-500/20 text-emerald-400' : 'text-slate-400'}`}
                        >
                          Receita (+)
                        </button>
                      </div>
                    </div>

                    {/* Category select */}
                    <div className="space-y-1">
                      <label className="block text-xs font-semibold text-slate-400 uppercase">Categoria</label>
                      <select
                        value={txCategory}
                        onChange={(e) => setTxCategory(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl text-xs text-white p-2.5 focus:border-emerald-500 focus:outline-none"
                      >
                        {CATEGORIES_CONFIG.map(c => (
                          <option key={c.name} value={c.name}>{c.name}</option>
                        ))}
                      </select>
                    </div>

                    {/* Target Date */}
                    <div className="space-y-1 font-mono">
                      <label className="block text-xs font-semibold text-slate-400 uppercase">Data de Lançamento</label>
                      <input 
                        type="date"
                        value={txDate}
                        onChange={(e) => setTxDate(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl text-xs text-white p-2.5 focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-300">A transação já está paga / recebida?</span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setTxStatus('open');
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${txStatus === 'open' ? 'bg-amber-500/20 text-amber-300 border-amber-500/30' : 'bg-slate-900 text-slate-400 border-slate-800'}`}
                        >
                          Aberto (Projeção)
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setTxStatus('paid');
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${txStatus === 'paid' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' : 'bg-slate-900 text-slate-400 border-slate-800'}`}
                        >
                          Pago hoje
                        </button>
                      </div>
                    </div>

                    {/* Choose Bank of Origin - Always visible to ensure the user can select their account easily */}
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pt-2.5 border-t border-slate-800/80 gap-2">
                      <div className="flex flex-col">
                        <span className="text-[11px] text-slate-300 font-medium">Conta Bancária / Destino / Origem</span>
                        <span className="text-[9px] text-slate-500">Selecione o banco que sofrerá o desconto ou acréscimo</span>
                      </div>
                      <select
                        value={txSource}
                        onChange={(e) => setTxSource(e.target.value)}
                        className="bg-slate-950 border border-slate-800 rounded-xl text-xs text-emerald-300 p-2 focus:border-emerald-500 focus:outline-none min-w-[160px]"
                      >
                        {banks.map(b => (
                          <option key={b.id} value={b.name}>{b.name}</option>
                        ))}
                        <option value="Dinheiro em nota">Dinheiro em nota (Físico)</option>
                        <option value="Reserva">Reserva Financeira</option>
                      </select>
                    </div>

                    {/* Dynamic UX helper info based on selected status */}
                    <div className="text-[10px] text-slate-400 bg-slate-950/40 p-2 rounded-lg border border-slate-800/50 mt-1">
                      {txStatus === 'paid' ? (
                        <p className="flex items-center gap-1.5 text-emerald-400/90">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
                          O valor de <strong className="font-mono text-slate-200">R$ {parseFloat(txAmount || '0').toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong> será <strong className="uppercase">{txType === 'expense' ? 'debitado' : 'creditado'}</strong> imediatamente do saldo real do banco <strong className="text-slate-200">{txSource}</strong> e também do geral!
                        </p>
                      ) : (
                        <p className="flex items-center gap-1.5 text-amber-400/90">
                          <span className="h-1.5 w-1.5 rounded-full bg-amber-400"></span>
                          Em Aberto: O valor ficará como projeção e será descontado do saldo geral simulado. O débito real no banco <strong className="text-slate-200">{txSource}</strong> ocorrerá assim que você clicar em "Quitar" na lista.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex justify-end space-x-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowAddTransaction(false)}
                      className="px-4 py-2 border border-slate-800 rounded-xl text-xs text-slate-400 hover:bg-slate-900 transition-colors"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs transition-all"
                    >
                      Salvar Movimentação
                    </button>
                  </div>
                </form>
              )}

              {/* Filtering Controls Sub-Header bar */}
              <div className="p-3 bg-slate-950/60 border-b border-slate-800/50 flex flex-wrap gap-2.5 items-center justify-between">
                
                {/* Search bar inputs */}
                <input 
                  type="text" 
                  placeholder="Pesquisar extrato..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-slate-900 border border-slate-800/80 rounded-xl text-xs text-slate-300 px-3 py-1.5 w-full sm:w-40 focus:outline-none focus:border-emerald-500"
                />

                <div className="flex flex-wrap gap-2 items-center">
                  {/* Filter Type */}
                  <div className="flex bg-slate-900 p-0.5 rounded-lg text-[10px] font-bold border border-slate-800">
                    <button 
                      onClick={() => setFilterType('all')}
                      className={`px-2 py-1 rounded transition-all ${filterType === 'all' ? 'bg-slate-800 text-white' : 'text-slate-400'}`}
                    >
                      Todos
                    </button>
                    <button 
                      onClick={() => setFilterType('income')}
                      className={`px-2 py-1 rounded transition-all ${filterType === 'income' ? 'bg-emerald-500/20 text-emerald-400' : 'text-slate-400'}`}
                    >
                      Entradas
                    </button>
                    <button 
                      onClick={() => setFilterType('expense')}
                      className={`px-2 py-1 rounded transition-all ${filterType === 'expense' ? 'bg-rose-500/20 text-rose-400' : 'text-slate-400'}`}
                    >
                      Saídas
                    </button>
                  </div>

                  {/* Filter Source Bank */}
                  <select
                    value={filterBank}
                    onChange={(e) => setFilterBank(e.target.value)}
                    className="bg-slate-900 text-[10px] border border-slate-800 p-1.5 rounded-lg text-slate-300 focus:outline-none"
                  >
                    <option value="all">Fontes: Todas</option>
                    {banks.map(b => (
                      <option key={b.id} value={b.name}>{b.name}</option>
                    ))}
                    <option value="Dinheiro em nota">Dinheiro vivo</option>
                    <option value="Reserva">Reserva</option>
                    <option value="Nenhum (Projeção)">Nenhum (Projeção)</option>
                  </select>

                  {/* Filter Category */}
                  <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="bg-slate-900 text-[10px] border border-slate-800 p-1.5 rounded-lg text-slate-300 focus:outline-none"
                  >
                    <option value="all">Categorias: Todas</option>
                    {CATEGORIES_CONFIG.map(cat => (
                      <option key={cat.name} value={cat.name}>{cat.name}</option>
                    ))}
                  </select>
                </div>

              </div>

              {/* Transactions List Ledger view */}
              <div className="overflow-x-auto min-h-[300px] max-h-[500px] overflow-y-auto custom-scrollbar">
                <table className="w-full text-left border-collapse" id="movimentacoes-tabela">
                  <thead className="bg-slate-900 border-b border-slate-800 sticky top-0 z-20">
                    <tr>
                      <th className="p-3 text-[10px] text-slate-400 uppercase tracking-widest font-mono font-bold">Descrição / Categoria</th>
                      <th className="p-3 text-[10px] text-slate-400 uppercase tracking-widest font-mono font-bold">Sair de / Entrar em</th>
                      <th className="p-3 text-[10px] text-slate-400 uppercase tracking-widest font-mono font-bold text-center">Status</th>
                      <th className="p-3 text-[10px] text-slate-400 uppercase tracking-widest font-mono font-bold text-right">Valor</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/40">
                    {filteredTransactions.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="p-10 text-center">
                          <p className="text-xs text-slate-500">Nenhum lançamento encontrado para os filtros selecionados.</p>
                          <button 
                            onClick={() => {
                              setFilterType('all');
                              setFilterBank('all');
                              setFilterCategory('all');
                              setSearchQuery('');
                            }}
                            className="mt-2 text-[10px] text-emerald-400 hover:underline"
                          >
                            Limpar filtros
                          </button>
                        </td>
                      </tr>
                    ) : (
                      filteredTransactions.map(tx => {
                        const isIncome = tx.type === 'income';
                        return (
                          <tr key={tx.id} className="hover:bg-slate-800/20 transition-all group" id={`tx-row-${tx.id}`}>
                            
                            {/* Description & metadata item */}
                            <td className="p-3">
                              <div className="flex items-start space-x-2">
                                <span className="pt-0.5" title={tx.category}>
                                  {isIncome ? (
                                    <span className="flex h-2 w-2 rounded-full bg-emerald-400 shrink-0 mt-1.5"></span>
                                  ) : (
                                    <span className="flex h-2 w-2 rounded-full bg-rose-400 shrink-0 mt-1.5"></span>
                                  )}
                                </span>
                                <div>
                                  <p className="text-xs font-bold text-slate-100 group-hover:text-amber-300 transition-colors">
                                    {tx.description}
                                  </p>
                                  <div className="flex items-center space-x-2 mt-0.5 text-[9px] text-slate-400">
                                    <span className="bg-slate-800 px-1.5 py-0.5 rounded text-slate-300">{tx.category}</span>
                                    <span>•</span>
                                    <span className="font-mono text-slate-400 font-semibold">{tx.date}</span>
                                    {tx.paymentDateTime && (
                                      <>
                                        <span>•</span>
                                        <span className="text-[8px] bg-slate-900 border border-slate-800/80 py-0.5 px-1.5 rounded text-slate-400 flex items-center gap-0.5 uppercase tracking-wide">
                                          <Clock className="w-2.5 h-2.5 text-emerald-400" />
                                          Pago: {tx.paymentDateTime}
                                        </span>
                                      </>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </td>

                            {/* Origin bank details / dropdown options for reactive update */}
                            <td className="p-3">
                              {tx.status === 'open' ? (
                                <div className="flex items-center space-x-1.5">
                                  {/* Quick reactive payment chooser directly inside cell! */}
                                  <select
                                    id={`inline-source-select-${tx.id}`}
                                    className="bg-slate-950 text-[10px] border border-slate-800 rounded p-1 text-slate-300 focus:outline-none focus:border-amber-400"
                                    defaultValue={tx.source || banks[0]?.name || 'Nubank'}
                                    onChange={(e) => {
                                      // store inline target bank choice in custom dataset
                                      const rowEl = document.getElementById(`tx-row-${tx.id}`);
                                      if (rowEl) rowEl.setAttribute('data-target-bank', e.target.value);
                                    }}
                                  >
                                    {banks.map(b => (
                                      <option key={b.id} value={b.name}>{b.name}</option>
                                    ))}
                                    <option value="Dinheiro em nota">Dinheiro vivo</option>
                                    <option value="Reserva">Reserva</option>
                                  </select>
                                </div>
                              ) : (
                                <div className="flex items-center space-x-1 text-xs">
                                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
                                  <span className="text-slate-300">{tx.source}</span>
                                </div>
                              )}
                            </td>

                            {/* Interactive status toggles */}
                            <td className="p-3 text-center">
                              {tx.status === 'paid' ? (
                                <div className="flex items-center justify-center space-x-1">
                                  <button
                                    onClick={() => handleRevertToOpen(tx.id)}
                                    className="px-2 py-1 bg-emerald-500/10 hover:bg-rose-500/10 text-emerald-400 hover:text-rose-400 text-[9px] font-bold rounded-full border border-emerald-500/20 hover:border-rose-500/20 transition-all font-mono"
                                    title="Clique para estornar/abrir novamente"
                                  >
                                    PAGO ✓
                                  </button>
                                </div>
                              ) : (
                                <button
                                  onClick={() => {
                                    // retrieve target bank from inline dropdown, or fallback to the pre-selected source bank
                                    const rowEl = document.getElementById(`tx-row-${tx.id}`);
                                    const customSource = rowEl?.getAttribute('data-target-bank') || tx.source || banks[0]?.name || 'Nubank';
                                    handlePayNow(tx.id, customSource);
                                  }}
                                  className="px-2.5 py-1 bg-amber-500/10 hover:bg-emerald-500/20 text-amber-400 hover:text-emerald-400 text-[9px] font-bold rounded-full border border-amber-500/20 hover:border-emerald-500/20 transition-all font-mono"
                                  title="Clique para pagar agora com a conta de origem ao lado!"
                                >
                                  ABERTO ☉
                                </button>
                              )}
                            </td>

                            {/* Money value and actions details */}
                            <td className="p-3 text-right">
                              <div className="flex items-center justify-end space-x-2">
                                <span className={`text-xs font-bold font-mono ${isIncome ? 'text-emerald-400' : 'text-slate-100'}`}>
                                  {isIncome ? '+' : '-'} {tx.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                </span>
                                <button 
                                  onClick={() => handleDeleteTransaction(tx.id)}
                                  className="p-1 text-slate-500 hover:text-rose-400 rounded hover:bg-slate-800/40 opacity-30 group-hover:opacity-100 transition-all"
                                  title="Remover entrada permanente"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>

                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

            </div>

            {/* Smart PDF / Statement Visual layout designed specifically for PRINT media */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5" id="monthly-export-guide">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Relatórios Automatizados & Exportação</h4>
              <p className="text-xs text-slate-400 leading-normal mb-4">
                Sua saúde fiscal e extrato geral podem ser exportados instantaneamente para prefeituras, contadores, ou controle pessoal regular. Os relatórios geram diagramações otimizadas para PDF através do seu navegador.
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={handleExportCSV}
                  className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-all"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Baixar Planilha (CSV)</span>
                </button>
                <button
                  onClick={handlePrintSummary}
                  className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-all"
                >
                  <Printer className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Imprimir em PDF</span>
                </button>
              </div>
            </div>

          </section>

          {/* --- RIGHT COLUMN: FISCAL LIFE & AI AUDITOR (3/12 width) --- */}
          <section id="sidebar-fiscal-health" className="lg:col-span-3 space-y-5">
            
            {/* Health Score and Allocation details */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Consumo de Caixa por Categoria</h4>
              
              <div className="space-y-4">
                {expensesByCategory.map(cat => {
                  const percent = totalExpensesSum > 0 ? (cat.total / totalExpensesSum) * 100 : 0;
                  return (
                    <div key={cat.name} className="space-y-1">
                      <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider font-mono">
                        <span className="text-slate-400">{cat.name}</span>
                        <span className="text-slate-100">{percent.toFixed(0)}%</span>
                      </div>
                      <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                        <div 
                          className="h-full rounded-full transition-all duration-300"
                          style={{ 
                            width: `${percent}%`,
                            backgroundColor: cat.color
                          }}
                        ></div>
                      </div>
                      <div className="flex justify-between text-[8px] text-slate-500 align-baseline">
                        <span>Total Gasto:</span>
                        <span>{cat.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                      </div>
                    </div>
                  );
                })}

                <div className="pt-2 border-t border-slate-800/80 text-[10px] text-slate-400 italic">
                  *Proporção baseada estritamente nas despesas que constam do registro mensal.
                </div>
              </div>
            </div>

            {/* AI FISCAL AUDITOR CARD (Uses server.ts endpoint to connect to Gemini) */}
            <div className="bg-gradient-to-br from-indigo-950/40 via-slate-900 to-slate-900 border border-slate-800 rounded-3xl p-5 shadow-2xl relative overflow-hidden" id="ai-auditor-compartment">
              <div className="absolute right-3 top-3 opacity-25">
                <Sparkles className="w-12 h-12 text-indigo-400 animate-pulse" />
              </div>
              
              <div className="relative z-10 space-y-4">
                <div>
                  <span className="px-2 py-0.5 bg-indigo-500/20 text-indigo-300 rounded text-[9px] font-mono tracking-wider font-extrabold uppercase">
                    Auditor Inteligente
                  </span>
                  <h4 className="font-bold text-slate-100 text-sm mt-1.5">Diagnóstico Fiscal Inteligente</h4>
                  <p className="text-xs text-slate-300 mt-1">
                    Audite sua vida fiscal baseada em saldos, depósitos, reservas, limites corporativos e projeção de faturas do mês.
                  </p>
                </div>

                <button
                  id="consult-ai-btn"
                  onClick={handleConsultAI}
                  disabled={aiLoading}
                  className="w-full py-2.5 bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-400 hover:to-violet-500 text-white font-extrabold text-xs rounded-xl transition-all shadow-md shadow-indigo-500/20 flex items-center justify-center space-x-1.5 disabled:opacity-50"
                >
                  {aiLoading ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                      <span>Analisando Life Fiscal...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Auditar Vida Fiscal com IA</span>
                    </>
                  )}
                </button>

                {/* Response Drawer */}
                {aiAnalysis && (
                  <div className="p-3 bg-slate-950/80 rounded-2xl border border-slate-800 max-h-72 overflow-y-auto text-xs text-slate-300 leading-relaxed space-y-2 custom-scrollbar font-sans select-text">
                    {aiAnalysis.split('\n').map((line, idx) => {
                      if (line.startsWith('###')) {
                        return <h4 key={idx} className="font-bold text-indigo-300 text-xs mt-3 mb-1 first:mt-0 font-sans">{line.replace('###', '')}</h4>;
                      }
                      if (line.startsWith('*')) {
                        return (
                          <div key={idx} className="flex items-start space-x-1 z-10">
                            <span className="text-emerald-400 mt-0.5">•</span>
                            <p className="flex-1">{line.replace('*', '').trim()}</p>
                          </div>
                        );
                      }
                      return <p key={idx}>{line}</p>;
                    })}
                  </div>
                )}
              </div>
            </div>

          </section>

        </div>

      </main>

      {/* --- ADD BANK ACCOUNT DIALOG MODAL --- */}
      {showAddBank && (
        <div 
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200"
          id="add-bank-modal"
        >
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl p-6 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <h3 className="font-bold text-slate-100 text-sm">Cadastrar Conta do Banco</h3>
              <button 
                onClick={() => setShowAddBank(false)}
                className="p-1 text-slate-400 hover:text-white rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddBankSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-slate-400 uppercase">Nome da Instituição</label>
                <input 
                  type="text"
                  required
                  placeholder="Ex: Nubank, Itaú, Inter"
                  value={newBankName}
                  onChange={(e) => setNewBankName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl text-xs text-white p-2.5 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-slate-400 uppercase">Saldo Inicial Disponível (R$)</label>
                <input 
                  type="number"
                  step="0.01"
                  required
                  placeholder="0,00"
                  value={newBankBalance}
                  onChange={(e) => setNewBankBalance(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl text-xs text-white p-2.5 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-slate-400 uppercase text-amber-400">Limite de Crédito do Cartão (R$)</label>
                <input 
                  type="number"
                  step="0.01"
                  placeholder="Se houver, ex: 5000"
                  value={newBankLimit}
                  onChange={(e) => setNewBankLimit(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl text-xs text-white p-2.5 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddBank(false)}
                  className="px-4 py-2 border border-slate-800 rounded-xl text-xs text-slate-400 hover:bg-slate-950 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs transition-all"
                >
                  Adicionar Banco
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- POCKET CASH / RESERVE MANUAL ADJUSTMENTS MODAL --- */}
      {showAdjustCash && (
        <div 
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200"
          id="adjust-cash-modal"
        >
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl p-6 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <h3 className="font-bold text-slate-100 text-sm">
                Ajustar {adjustTarget === 'cash' ? 'Dinheiro em Nota' : 'Reserva de Emergência'}
              </h3>
              <button 
                onClick={() => setShowAdjustCash(false)}
                className="p-1 text-slate-400 hover:text-white rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAdjustSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-slate-400 uppercase">Qual operação executar?</label>
                <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800">
                  <button
                    type="button"
                    onClick={() => setAdjustType('add')}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${adjustType === 'add' ? 'bg-emerald-500/20 text-emerald-400' : 'text-slate-400'}`}
                  >
                    Adicionar [+]
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdjustType('remove')}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${adjustType === 'remove' ? 'bg-rose-500/20 text-rose-400' : 'text-slate-400'}`}
                  >
                    Retirar [-]
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-slate-400 uppercase">Valor do Ajuste (R$)</label>
                <input 
                  type="number"
                  step="0.01"
                  required
                  placeholder="0,00"
                  value={adjustAmount}
                  onChange={(e) => setAdjustAmount(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl text-xs text-white p-2.5 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAdjustCash(false)}
                  className="px-4 py-2 border border-slate-800 rounded-xl text-xs text-slate-400 hover:bg-slate-950 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs transition-all"
                >
                  Confirmar Ajuste
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Structured styled print layouts */}
      <div className="hidden print:block bg-white text-black p-8 font-sans" id="print-view-document">
        <h1 className="text-3xl font-extrabold tracking-tight">Easiy Finance</h1>
        <p className="text-xs text-slate-500">Relatório Consolidado de Extratos e Saúde Fiscal • {new Date().toLocaleDateString('pt-BR')}</p>
        
        <div className="grid grid-cols-4 gap-4 my-6 p-4 border border-slate-300 rounded-xl">
          <div>
            <p className="text-xs text-slate-500 uppercase">Total Patrimônio</p>
            <p className="text-lg font-bold">{totalAssetsValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase font-bold text-amber-500">Projeção Pendente</p>
            <p className="text-lg font-bold text-amber-500">{totalProjectionValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase font-bold text-emerald-500">Incomes (Mês)</p>
            <p className="text-lg font-bold text-emerald-500">{totalIncomeReceivedMonth.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase font-bold">Simulação Final</p>
            <p className="text-lg font-bold">{simulatedBalanceValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
          </div>
        </div>

        <h3 className="text-base font-bold my-3 border-b-2 border-slate-300 pb-1">Extrato de Contas Cadastradas</h3>
        <table className="w-full text-left font-mono border-collapse mb-6">
          <thead>
            <tr className="border-b border-slate-300 text-xs text-slate-500 font-bold">
              <th className="py-2">Banco</th>
              <th className="py-2">Saldo Corrente</th>
              <th className="py-2">Limite do Cartão</th>
              <th className="py-2">Fatura Atual</th>
            </tr>
          </thead>
          <tbody>
            {banks.map(b => (
              <tr key={b.id} className="border-b border-slate-100 text-xs">
                <td className="py-2">{b.name}</td>
                <td className="py-2">{b.balance.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                <td className="py-2">{b.limit.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                <td className="py-2">{b.usedLimit.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
              </tr>
            ))}
            <tr className="border-b border-slate-100 text-xs">
              <td className="py-2">Espécie (Dinheiro em nota)</td>
              <td className="py-2">{cashInHand.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
              <td className="py-2">-</td>
              <td className="py-2">-</td>
            </tr>
            <tr className="border-b border-slate-100 text-xs">
              <td className="py-2">Reserva (Poupança)</td>
              <td className="py-2">{savingsReserve.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
              <td className="py-2">-</td>
              <td className="py-2">-</td>
            </tr>
          </tbody>
        </table>

        <h3 className="text-base font-bold my-3 border-b-2 border-slate-300 pb-1">Dossiê Detalhado de Lançamentos</h3>
        <table className="w-full text-left font-mono border-collapse">
          <thead>
            <tr className="border-b border-slate-300 text-xs text-slate-500 font-bold">
              <th className="py-2">Lançamento</th>
              <th className="py-2">Categoria</th>
              <th className="py-2">Data</th>
              <th className="py-2">Status</th>
              <th className="py-2">Origem</th>
              <th className="py-2 text-right">Valor</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map(t => (
              <tr key={t.id} className="border-b border-slate-100 text-xs">
                <td className="py-2 font-sans font-bold">{t.description}</td>
                <td className="py-2">{t.category}</td>
                <td className="py-2">{t.date}</td>
                <td className="py-2">{t.status === 'paid' ? 'PAGO' : 'ABERTO'}</td>
                <td className="py-2">{t.source}</td>
                <td className="py-2 text-right font-bold">{t.type === 'income' ? '+' : '-'} {t.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Elegant Standard footer design */}
      <footer className="w-full px-8 py-4 bg-slate-900/60 border-t border-slate-800 text-[11px] text-slate-500 flex flex-col sm:flex-row justify-between items-center gap-2 " id="app-footer">
        <p>© 2026 Easiy Finance • Gestão Integrada Inteligente v2.4.0 • Todos os direitos reservados</p>
        <div className="flex gap-4 uppercase tracking-widest font-mono text-[9px]">
          <span className="text-emerald-400">Banco de Dados Local</span>
          <span>•</span>
          <span className="text-slate-400">SSL Criptografado</span>
          <span>•</span>
          <span className="hover:text-white cursor-help" title="Fale com nosso suporte em mr513264282@gmail.com">Suporte</span>
        </div>
      </footer>

    </div>
  );
}
