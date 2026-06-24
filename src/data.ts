import { BankAccount, Transaction } from './types';

export const INITIAL_BANKS: BankAccount[] = [
  {
    id: 'bank-1',
    name: 'Nubank',
    balance: 1450.50,
    limit: 5000.00,
    usedLimit: 1240.00,
    color: 'from-purple-600 to-purple-800'
  },
  {
    id: 'bank-2',
    name: 'Itaú',
    balance: 3200.00,
    limit: 8000.00,
    usedLimit: 450.00,
    color: 'from-orange-500 to-orange-700'
  },
  {
    id: 'bank-3',
    name: 'Bradesco',
    balance: 850.30,
    limit: 3000.00,
    usedLimit: 1400.00,
    color: 'from-red-600 to-red-800'
  }
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 't-1',
    description: 'Salário Mensal',
    amount: 5200.00,
    type: 'income',
    category: 'Receitas',
    date: '2026-06-05',
    status: 'paid',
    source: 'Itaú',
    paymentDateTime: '2026-06-05 09:20'
  },
  {
    id: 't-2',
    description: 'Rendimento da Reserva',
    amount: 25.40,
    type: 'income',
    category: 'Receitas',
    date: '2026-06-15',
    status: 'paid',
    source: 'Reserva',
    paymentDateTime: '2026-06-15 18:00'
  },
  {
    id: 't-3',
    description: 'Supermercado Pão de Açúcar',
    amount: 452.12,
    type: 'expense',
    category: 'Alimentação',
    date: '2026-06-10',
    status: 'paid',
    source: 'Nubank',
    paymentDateTime: '2026-06-10 14:15'
  },
  {
    id: 't-4',
    description: 'Aluguel do Apartamento',
    amount: 1600.00,
    type: 'expense',
    category: 'Moradia',
    date: '2026-06-12',
    status: 'paid',
    source: 'Itaú',
    paymentDateTime: '2026-06-12 10:10'
  },
  {
    id: 't-5',
    description: 'Combustível Posto Shell',
    amount: 180.00,
    type: 'expense',
    category: 'Transporte',
    date: '2026-06-18',
    status: 'paid',
    source: 'Dinheiro em nota',
    paymentDateTime: '2026-06-18 16:45'
  },
  {
    id: 't-6',
    description: 'Assinatura Netflix',
    amount: 55.90,
    type: 'expense',
    category: 'Lazer',
    date: '2026-06-19',
    status: 'paid',
    source: 'Nubank',
    paymentDateTime: '2026-06-19 22:30'
  },
  {
    id: 't-7',
    description: 'Plano de Saúde Unimed',
    amount: 420.00,
    type: 'expense',
    category: 'Saúde',
    date: '2026-06-21',
    status: 'paid',
    source: 'Bradesco',
    paymentDateTime: '2026-06-21 08:15'
  },
  {
    id: 't-8',
    description: 'Fatura de Energia Enel',
    amount: 145.80,
    type: 'expense',
    category: 'Moradia',
    date: '2026-06-25',
    status: 'open',
    source: 'Nenhum (Projeção)'
  },
  {
    id: 't-9',
    description: 'Academia Mensal',
    amount: 110.00,
    type: 'expense',
    category: 'Lazer',
    date: '2026-06-27',
    status: 'open',
    source: 'Nenhum (Projeção)'
  },
  {
    id: 't-10',
    description: 'Curso Online TypeScript',
    amount: 299.90,
    type: 'expense',
    category: 'Educação',
    date: '2026-06-28',
    status: 'open',
    source: 'Nenhum (Projeção)'
  }
];

export const CATEGORIES_CONFIG = [
  { name: 'Alimentação', color: '#10B981', icon: 'Utensils' },
  { name: 'Moradia', color: '#3B82F6', icon: 'Home' },
  { name: 'Transporte', color: '#F59E0B', icon: 'Car' },
  { name: 'Lazer', color: '#EC4899', icon: 'Tv' },
  { name: 'Saúde', color: '#EF4444', icon: 'HeartPulse' },
  { name: 'Educação', color: '#8B5CF6', icon: 'BookOpen' },
  { name: 'Reserva', color: '#06B6D4', icon: 'TrendingUp' },
  { name: 'Outros', color: '#6B7280', icon: 'Layers' },
];
