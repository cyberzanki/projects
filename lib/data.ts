import { Bot, Strategy, License, Position, PendingOrder, TradeHistoryItem, PnlHistoryPoint, AccountInfo } from './types';

export const BOTS: Bot[] = [
  {
    id: "failaka",
    name: "NZ FAILAKA Turbo V10",
    ico: "ai_neural",
    bg: "#131A2A",
    grp: "AI & Quantum",
    tf: "M1",
    strategy: "Momentum Breakout + 13 AI Layers",
    desc: "نظام بـ 13 طبقة ذكاء اصطناعي وشبكة عصبية ONNX. يرصد الاندفاعات السعرية الكمية ويدخل بدقة على الذهب.",
    tags: ["AI 13 Layers", "ONNX Neural", "Momentum", "M1", "SL+Trail", "Live"]
  },
  {
    id: "xquant",
    name: "XAU Quant V3",
    ico: "atom",
    bg: "#0E1A24",
    grp: "AI & Quantum",
    tf: "M1/H1",
    strategy: "Dual: Mean Reversion + Trend Breakout",
    desc: "استراتيجية مزدوجة: Reversion في الاسواق الهادئة (ADX<20)، وBreakout في الاتجاهية (ADX>25). فلتر اخبار متقدم.",
    tags: ["Mean Rev", "Breakout", "ADX Filter", "Z-Score", "News Filter", "SL+Trail"]
  },
  {
    id: "goldai",
    name: "Gold AI Dashboard V11",
    ico: "ai_screen",
    bg: "#111527",
    grp: "AI & Quantum",
    tf: "M1",
    strategy: "AI-Assisted + OpenAI GPT",
    desc: "يستشير OpenAI GPT لحظياً قبل كل دخول. يقرأ RSI وATR وMACD ويطلب قرار التداول من الذكاء الاصطناعي.",
    tags: ["OpenAI GPT", "Multi-Indicator", "AI Decision", "Dashboard UI", "SL"]
  },
  {
    id: "ict",
    name: "Ultimate ICT Gold Scalper V3",
    ico: "target",
    bg: "#141C26",
    grp: "Smart Money",
    tf: "M5",
    strategy: "ICT: FVG + Order Blocks + Liquidity",
    desc: "منهجية ICT الكاملة: FVGs وOrder Blocks والليكويديتي Liquidity Sweeps. يدخل عند نقاط الانعكاس الهيكلي.",
    tags: ["FVG", "Order Blocks", "Liquidity", "Silver Bullet", "M5", "SL+Trail"]
  },
  {
    id: "nyao",
    name: "Nyao Scalper V43.0",
    ico: "spiral",
    bg: "#181428",
    grp: "Scalpers",
    tf: "M1",
    strategy: "Momentum + Smart Hedge Recovery",
    desc: "سكالبر زخم عالي التردد مع نظام تعافٍ ذكي (Hedging). يدخل على الاندفاعات ويحمي المركز بـ Dynamic Recovery.",
    tags: ["Momentum", "Smart Hedge", "Recovery", "High Freq", "M1", "SL Dynamic"]
  },
  {
    id: "rsiv3",
    name: "RSI Martingale PRO V3",
    ico: "bars_grid",
    bg: "#161B2C",
    grp: "Scalpers",
    tf: "M5",
    strategy: "RSI + ATR Dynamic Grid Recovery",
    desc: "RSI عدواني على M5 مع شبكة دخول ديناميكية بـ ATR. يضاعف اللوت عند التراجع. فلتر اخبار مدمج.",
    tags: ["RSI M5", "ATR Grid", "Martingale", "News Filter", "DD Breaker", "SL"]
  },
  {
    id: "sniper",
    name: "Smart Trailing Sniper V2.0",
    ico: "scope",
    bg: "#141A2C",
    grp: "Snipers",
    tf: "H1/H4",
    strategy: "Trend Following + Smart Trailing",
    desc: "قناص اتجاه يدخل على الاختراقات القوية ثم يسحب SL ذكياً مع حركة السعر - يحمي الارباح تدريجياً.",
    tags: ["Trend Follow", "Smart Trail", "H1/H4", "Breakout", "Compiled"]
  },
  {
    id: "h4",
    name: "Scalping Black H4",
    ico: "zone_block",
    bg: "#101624",
    grp: "Snipers",
    tf: "H4 + M5",
    strategy: "H4 Zone Breakout + M5 Retest",
    desc: "يبني مناطق D/S من H4، ينتظر الاختراق على M5، يدخل عند إعادة الاختبار. فلتر EMA مزدوج + ATR SL/TP.",
    tags: ["H4 Zones", "M5 Retest", "EMA Filter", "ATR SL/TP", "BUY+SELL", "SL+Trail"]
  },
  {
    id: "bestea",
    name: "Best EA Scalper",
    ico: "bolt",
    bg: "#121A2B",
    grp: "Snipers",
    tf: "M1",
    strategy: "RSI + MA Cross + Optional AI",
    desc: "سكالبر كلاسيكي سريع RSI وMA Cross مع دعم OpenAI API اختياري لتعزيز قرارات الدخول. لوحة تحكم مدمجة.",
    tags: ["RSI", "MA Cross", "AI Optional", "M1", "Dashboard UI", "SL+Trail"]
  },
  {
    id: "zanki",
    name: "Zanki Special Edition",
    ico: "crown",
    bg: "#16203A",
    grp: "Snipers",
    tf: "M5/H1",
    strategy: "Multi-TF Filtering + Custom Model",
    desc: "فلترة متعددة الاطر الزمنية: H1 Bias مع M5 Entry. نموذج تصفية خاص يقلل الاشارات الكاذبة.",
    tags: ["Multi-TF", "H1 Bias", "M5 Entry", "Custom Filter", "Compiled"]
  }
];

export const TRADING_SERVERS = {
  real: [
    "Live-Server-", "Live-Server-10", "Live-Server-11", "Live-Server-12", "Live-Server-14",
    "Live-Server-15", "Live-Server-16", "Live-Server-17", "Live-Server-18", "Live-Server-19",
    "Live-Server-2", "Live-Server-20", "Live-Server-21", "Live-Server-22", "Live-Server-23",
    "Live-Server-24", "Live-Server-25", "Live-Server-26", "Live-Server-27", "Live-Server-28",
    "Live-Server-29", "Live-Server-3", "Live-Server-30", "Live-Server-31", "Live-Server-32",
    "Live-Server-33", "Live-Server-34", "Live-Server-35", "Live-Server-36", "Live-Server-37",
    "Live-Server-38", "Live-Server-39", "Live-Server-4", "Live-Server-40", "Live-Server-41",
    "Live-Server-42", "Live-Server-43", "Live-Server-46", "Live-Server-5", "Live-Server-6",
    "Live-Server-7", "Live-Server-8", "Live-Server-9"
  ],
  demo: [
    "Demo-Server-", "Demo-Server-10", "Demo-Server-11", "Demo-Server-12", "Demo-Server-14",
    "Demo-Server-15", "Demo-Server-16", "Demo-Server-17", "Demo-Server-2", "Demo-Server-3",
    "Demo-Server-4", "Demo-Server-5", "Demo-Server-6", "Demo-Server-7", "Demo-Server-8",
    "Demo-Server-9"
  ]
};

export const INITIAL_ACCOUNT: AccountInfo = {
  balance: 0.00,
  equity: 0.00,
  margin: 0.00,
  freeMargin: 0.00,
  marginLevel: 0,
  todayPnl: 0.00,
  broker: "Global Trading Broker",
  login: 25316500,
  currency: "USD",
  leverage: 2000,
  server: "Live-Server-"
};

export const INITIAL_POSITIONS: Position[] = [];

export const INITIAL_PENDING: PendingOrder[] = [];

export const INITIAL_HISTORY: TradeHistoryItem[] = [];

export const INITIAL_PNL_HISTORY: PnlHistoryPoint[] = [];

export const INITIAL_STRATEGIES: Strategy[] = [
  {
    id: "str_ict_gold",
    name: "ICT Gold Fair Value Gap Sniper",
    author: "@naif_alzanki",
    desc: "تعتمد على تحديد الفجوات السعرية (FVG) ومناطق العرض والطلب على إطار 5 دقائق للذهب مع فلترة الاتجاه العام.",
    symbol: "XAUUSD",
    tf: "M5",
    type: "free",
    price: 0,
    pf: 2.35,
    wr: 68,
    dd: 6.2,
    trades: 340,
    tags: ["ICT", "FVG", "Gold", "M5", "SmartMoney"],
    link: "https://t.me/NZTradingPro",
    downloads: 1420,
    ratings: [5, 5, 4, 5, 5],
    created: Date.now() - 86400 * 30,
    verified: true
  },
  {
    id: "str_onnx_breakout",
    name: "Neural ONNX Trend Master",
    author: "@quantum_trader",
    desc: "نموذج ذكاء اصطناعي مُدرّب على بيانات 5 سنوات للذهب والعملات. يرصد الاختراقات السعرية عالية الاحتمالية.",
    symbol: "XAUUSD",
    tf: "M15",
    type: "paid",
    price: 149,
    pf: 2.85,
    wr: 74,
    dd: 4.8,
    trades: 520,
    tags: ["AI", "ONNX", "Neural", "Breakout"],
    link: "https://t.me/NZTradingPro",
    downloads: 380,
    ratings: [5, 5, 5, 4, 5],
    created: Date.now() - 86400 * 15,
    verified: true
  },
  {
    id: "str_rsi_grid",
    name: "RSI Dynamic Grid Scalper",
    author: "@kuwait_scalper",
    desc: "تداول تشبّع بيعي وشرائي سريع مع مصفوفة دخول مرنة عند التراجع ووقف خسارة كلي محمي.",
    symbol: "EURUSD",
    tf: "M1",
    type: "free",
    price: 0,
    pf: 1.82,
    wr: 62,
    dd: 9.5,
    trades: 890,
    tags: ["RSI", "Grid", "Scalping", "EURUSD"],
    link: "https://t.me/NZTradingPro",
    downloads: 950,
    ratings: [4, 4, 3, 5, 4],
    created: Date.now() - 86400 * 45,
    verified: false
  }
];

export const INITIAL_LICENSES: License[] = [
  {
    license_key: "NZ-9821-4401-2091-8841",
    client_name: "خالد العنزي",
    terminal_account: 25316500,
    bot_name: "NZ FAILAKA Turbo V10",
    duration_days: 90,
    expiry_date: "2026-10-25",
    status: "active",
    created_at: new Date().toISOString(),
    user_id: "USR-9821",
    notes: "عميل VIP - حساب تداول حقيقي كبير على منصة التداول"
  },
  {
    license_key: "NZ-1209-8832-9011-3421",
    client_name: "عبدالله الشمري",
    terminal_account: 25318920,
    bot_name: "Ultimate ICT Gold Scalper V3",
    duration_days: 30,
    expiry_date: "2026-08-01",
    status: "active",
    created_at: new Date().toISOString(),
    user_id: "USR-1209",
    notes: "ترخيص تجريبي لمدة شهر مع دعم فني مباشر"
  },
  {
    license_key: "NZ-5512-8821-0029-1102",
    client_name: "محمد المطيري",
    terminal_account: 30918234,
    bot_name: "Neural ONNX Trend Master",
    duration_days: 180,
    expiry_date: "2026-12-31",
    status: "active",
    created_at: new Date().toISOString(),
    user_id: "USR-5512",
    notes: "اشتراك نصف سنوي مع استراتيجية الذكاء الاصطناعي"
  },
  {
    license_key: "NZ-7741-2901-5510-8833",
    client_name: "فهد العتيبي",
    terminal_account: 25301140,
    bot_name: "XAU Quant V3",
    duration_days: 30,
    expiry_date: "2026-07-01",
    status: "expired",
    created_at: new Date().toISOString(),
    user_id: "USR-7741",
    notes: "انتهى اشتراك العميل ولم يقم بالتجديد بعد"
  }
];
