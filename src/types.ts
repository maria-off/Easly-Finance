export interface BankAccount {
  id: string;
  name: string;
  balance: number;
  limit: number; // Credit card limit
  usedLimit: number; // Credit card used limit
  color: string; // Tailwind bg color class
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  date: string; // YYYY-MM-DD
  status: 'paid' | 'open'; // 'paid' (paga/recebida) or 'open' (em aberto/projeção)
  source: string; // Bank account name, 'Dinheiro em nota', 'Reserva', or 'Nenhum (Projeção)'
  paymentDateTime?: string; // Day and time when payment occurred
}

export type CategoryType = 
  | 'Alimentação'
  | 'Moradia'
  | 'Transporte'
  | 'Lazer'
  | 'Saúde'
  | 'Mercado'
  | 'Assinaturas'
  | 'Educação'
  | 'Receitas'
  | 'Reserva'
  | 'Outros';

export interface SmartAlert {
  id: string;
  type: 'warning' | 'info' | 'success';
  message: string;
  bankName?: string;
  timestamp: string;
}
