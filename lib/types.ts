export interface AccountInfo {
  balance: number;
  equity: number;
  margin: number;
  freeMargin: number;
  marginLevel: number;
  todayPnl: number;
  broker: string;
  login?: string | number;
  currency?: string;
  leverage?: number;
  server?: string;
}

export interface Position {
  ticket: number | string;
  symbol: string;
  type: 'buy' | 'sell';
  volume: number;
  openPrice: number;
  currentPrice: number;
  sl: number;
  tp: number;
  pnl: number;
  profit?: number;
  botName: string;
  bot?: string;
  openTime?: number | string;
}

export interface PendingOrder {
  ticket: number | string;
  symbol: string;
  type: string;
  volume: number;
  price: number;
  sl: number;
  tp: number;
  botName: string;
}

export interface TradeHistoryItem {
  ticket: number | string;
  symbol: string;
  type: 'buy' | 'sell';
  volume: number;
  price: number;
  profit: number;
  pnl?: number;
  time: number;
  botName: string;
  bot?: string;
  accountNumber?: string | number;
}

export interface PnlHistoryPoint {
  date: string;
  pnl: number;
}

export interface Bot {
  id: string;
  name: string;
  ico: string;
  bg: string;
  grp: string;
  tf: string;
  strategy: string;
  desc: string;
  tags: string[];
}

export interface License {
  id?: string;
  license_key: string;
  client_name: string;
  terminal_account: number | string;
  account_number?: string;
  plan_type?: string;
  bot_name: string;
  duration_days: number;
  expiry_date: string;
  status: 'active' | 'suspended' | 'expired' | 'revoked';
  created_at: string;
  user_id?: string;
  notes?: string;
  key_hint?: string;
  last_check_at?: string | null;
  last_check_ok?: boolean | null;
  check_count?: number;
}

export interface IssueLicenseInput {
  botName: string;
  clientName: string;
  terminalAccount: number;
  days: number;
}

export interface Strategy {
  id: string;
  name: string;
  author: string;
  desc: string;
  symbol: string;
  tf: string;
  type: 'free' | 'paid';
  price: number;
  pf: number | null;
  wr: number | null;
  dd: number | null;
  trades: number | null;
  tags: string[];
  link: string;
  downloads: number;
  ratings: number[];
  created: number;
  verified?: boolean;
}

export interface RiskSettings {
  dailyLossLimit: number;
  maxDrawdown: number;
  marginLevelWarn: number;
  maxPos: number;
  notify: boolean;
  sound: boolean;
}

export interface AlertItem {
  key: string;
  type: string;
  msg: string;
  val: string;
  ts: number;
}

export interface PriceTarget {
  id: string;
  symbol: string;
  targetPrice: number;
  condition: 'above' | 'below';
  note?: string;
  active: boolean;
  triggered?: boolean;
}

