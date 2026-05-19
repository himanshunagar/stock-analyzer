// ===== SIMULATED MARKET DATA ENGINE =====
const MarketData = (() => {
  const today = new Date();
  const seed = today.getFullYear() * 10000 + (today.getMonth()+1) * 100 + today.getDate();
  function seededRandom(s) { let x = Math.sin(s) * 10000; return x - Math.floor(x); }
  function r(min, max, s) { return min + seededRandom(s || seed) * (max - min); }
  function ri(min, max, s) { return Math.round(r(min, max, s)); }

  const sectors = ['IT','Banking','Pharma','Auto','FMCG','Energy','Metals','Realty','Infra','Telecom'];
  
  const allStocks = [
    // Large Cap
    {name:'Reliance Industries',ticker:'RELIANCE',sector:'Energy',cap:'large',price:2845,mcap:1925000,eps:98.5,pe:28.9,div:9,divYield:0.32,beta:0.85},
    {name:'TCS',ticker:'TCS',sector:'IT',cap:'large',price:3920,mcap:1432000,eps:120.4,pe:32.6,div:75,divYield:1.91,beta:0.72},
    {name:'HDFC Bank',ticker:'HDFCBANK',sector:'Banking',cap:'large',price:1685,mcap:1280000,eps:78.2,pe:21.5,div:19.5,divYield:1.16,beta:0.91},
    {name:'Infosys',ticker:'INFY',sector:'IT',cap:'large',price:1580,mcap:654000,eps:62.8,pe:25.2,div:34,divYield:2.15,beta:0.68},
    {name:'Bharti Airtel',ticker:'BHARTIARTL',sector:'Telecom',cap:'large',price:1520,mcap:893000,eps:32.1,pe:47.4,div:4,divYield:0.26,beta:0.78},
    {name:'ITC',ticker:'ITC',sector:'FMCG',cap:'large',price:465,mcap:580000,eps:16.8,pe:27.7,div:13.75,divYield:2.96,beta:0.55},
    {name:'SBI',ticker:'SBIN',sector:'Banking',cap:'large',price:825,mcap:736000,eps:62.5,pe:13.2,div:13.7,divYield:1.66,beta:1.15},
    {name:'L&T',ticker:'LT',sector:'Infra',cap:'large',price:3580,mcap:492000,eps:112.3,pe:31.9,div:28,divYield:0.78,beta:1.05},
    {name:'HUL',ticker:'HINDUNILVR',sector:'FMCG',cap:'large',price:2490,mcap:585000,eps:42.1,pe:59.1,div:44,divYield:1.77,beta:0.42},
    {name:'Sun Pharma',ticker:'SUNPHARMA',sector:'Pharma',cap:'large',price:1720,mcap:413000,eps:38.6,pe:44.6,div:8.5,divYield:0.49,beta:0.62},
    {name:'Bajaj Finance',ticker:'BAJFINANCE',sector:'Banking',cap:'large',price:7250,mcap:449000,eps:195.4,pe:37.1,div:36,divYield:0.50,beta:1.25},
    {name:'Tata Motors',ticker:'TATAMOTORS',sector:'Auto',cap:'large',price:985,mcap:363000,eps:48.2,pe:20.4,div:6,divYield:0.61,beta:1.35},
    // Mid Cap
    {name:'Trent',ticker:'TRENT',sector:'FMCG',cap:'mid',price:5820,mcap:18500,eps:42.5,pe:136.9,div:4.5,divYield:0.08,beta:1.42},
    {name:'Indian Hotels',ticker:'INDHOTEL',sector:'FMCG',cap:'mid',price:685,mcap:9700,eps:14.2,pe:48.2,div:2.5,divYield:0.36,beta:1.18},
    {name:'Persistent Systems',ticker:'PERSISTENT',sector:'IT',cap:'mid',price:5240,mcap:8100,eps:108.5,pe:48.3,div:40,divYield:0.76,beta:0.95},
    {name:'Coforge',ticker:'COFORGE',sector:'IT',cap:'mid',price:6850,mcap:7200,eps:145.2,pe:47.2,div:26,divYield:0.38,beta:0.88},
    {name:'Max Healthcare',ticker:'MAXHEALTH',sector:'Pharma',cap:'mid',price:920,mcap:8900,eps:18.4,pe:50.0,div:3,divYield:0.33,beta:0.72},
    {name:'Oberoi Realty',ticker:'OBEROIRLTY',sector:'Realty',cap:'mid',price:1850,mcap:6700,eps:78.5,pe:23.6,div:5,divYield:0.27,beta:1.32},
    {name:'Phoenix Mills',ticker:'PHOENIXLTD',sector:'Realty',cap:'mid',price:1620,mcap:5800,eps:52.8,pe:30.7,div:8,divYield:0.49,beta:1.15},
    {name:'Tube Investments',ticker:'TIINDIA',sector:'Auto',cap:'mid',price:3980,mcap:7600,eps:68.2,pe:58.4,div:10,divYield:0.25,beta:1.08},
    // Small Cap
    {name:'KPIT Tech',ticker:'KPITTECH',sector:'IT',cap:'small',price:1480,mcap:4020,eps:26.8,pe:55.2,div:6,divYield:0.41,beta:1.52},
    {name:'CG Power',ticker:'CGPOWER',sector:'Energy',cap:'small',price:620,mcap:4500,eps:14.2,pe:43.7,div:3,divYield:0.48,beta:1.65},
    {name:'Kaynes Tech',ticker:'KAYNES',sector:'IT',cap:'small',price:4850,mcap:2900,eps:52.4,pe:92.6,div:0,divYield:0,beta:1.78},
    {name:'CDSL',ticker:'CDSL',sector:'Banking',cap:'small',price:1920,mcap:3800,eps:38.4,pe:50.0,div:18,divYield:0.94,beta:1.22},
    {name:'Syrma SGS',ticker:'SYRMA',sector:'IT',cap:'small',price:480,mcap:2100,eps:8.5,pe:56.5,div:1,divYield:0.21,beta:1.45},
    {name:'Zaggle',ticker:'ZAGGLE',sector:'IT',cap:'small',price:385,mcap:1800,eps:6.2,pe:62.1,div:0,divYield:0,beta:1.88},
    {name:'MTAR Tech',ticker:'MTARTECH',sector:'Infra',cap:'small',price:1750,mcap:1500,eps:32.5,pe:53.8,div:4,divYield:0.23,beta:1.55},
    {name:'Clean Science',ticker:'CLEAN',sector:'Pharma',cap:'small',price:1380,mcap:1460,eps:28.4,pe:48.6,div:8,divYield:0.58,beta:1.35},
  ];

  // Add daily variation
  allStocks.forEach((s, i) => {
    const variation = r(-4, 5, seed + i * 13);
    s.price = +(s.price * (1 + variation / 100)).toFixed(2);
    s.change = +variation.toFixed(2);
    s.volume = ri(500000, 25000000, seed + i * 7);
  });

  // Generate sparkline data
  function genSparkline(base, points, volatility, s) {
    const data = [];
    let val = base;
    for (let i = 0; i < points; i++) {
      val += r(-volatility, volatility, s + i * 31);
      data.push(+val.toFixed(2));
    }
    return data;
  }

  // Indices
  const niftyBase = 24850 + r(-200, 300, seed);
  const sensexBase = 81500 + r(-500, 800, seed + 1);
  const bankNiftyBase = 52300 + r(-400, 500, seed + 2);
  
  const indices = {
    nifty: { value: +niftyBase.toFixed(2), change: +r(-1.5, 2.2, seed + 10).toFixed(2), sparkline: genSparkline(niftyBase, 30, 120, seed + 100) },
    sensex: { value: +sensexBase.toFixed(2), change: +r(-1.5, 2.0, seed + 11).toFixed(2), sparkline: genSparkline(sensexBase, 30, 350, seed + 200) },
    bankNifty: { value: +bankNiftyBase.toFixed(2), change: +r(-2.0, 2.5, seed + 12).toFixed(2), sparkline: genSparkline(bankNiftyBase, 30, 200, seed + 300) },
  };

  // VIX
  const vix = { value: +r(10, 22, seed + 20).toFixed(2), history: genSparkline(15, 20, 1.5, seed + 400) };

  // Market sentiment
  const sentimentScore = r(20, 80, seed + 30);
  const sentiment = sentimentScore > 60 ? 'bullish' : sentimentScore < 40 ? 'bearish' : 'neutral';

  // FII/DII
  const fiiNet = +r(-5000, 4000, seed + 40).toFixed(0);
  const diiNet = +r(-3000, 5000, seed + 41).toFixed(0);
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const fiiMonthly = months.map((_, i) => +r(-8000, 6000, seed + 50 + i).toFixed(0));
  const diiMonthly = months.map((_, i) => +r(-4000, 9000, seed + 70 + i).toFixed(0));

  // Volume data
  const days = ['Mon','Tue','Wed','Thu','Fri'];
  const volumeWeekly = days.map((_, i) => ri(15000, 45000, seed + 90 + i));

  // Liquidity
  const liquidity = {
    totalTurnover: ri(48000, 72000, seed + 110),
    deliveryPct: +r(28, 48, seed + 111).toFixed(1),
    advDecline: `${ri(1100, 1800, seed + 112)} / ${ri(800, 1400, seed + 113)}`,
    avgSpread: +r(0.02, 0.08, seed + 114).toFixed(3),
  };

  // IPOs
  const ipos = [
    { name: 'NexGen EV Motors', date: 'May 20', price: '₹340-360', size: '₹2,800 Cr', status: 'upcoming', sub: 0, sector: 'Auto' },
    { name: 'CloudNine SaaS', date: 'May 18', price: '₹520-545', size: '₹1,200 Cr', status: 'open', sub: 4.2, sector: 'IT' },
    { name: 'GreenLeaf Biotech', date: 'May 15', price: '₹280-295', size: '₹900 Cr', status: 'listed', listGain: 22, sector: 'Pharma' },
    { name: 'MetaSteel Alloys', date: 'May 12', price: '₹180-190', size: '₹650 Cr', status: 'listed', listGain: -8, sector: 'Metals' },
    { name: 'QuickServe Foods', date: 'May 22', price: '₹410-425', size: '₹1,500 Cr', status: 'upcoming', sub: 0, sector: 'FMCG' },
  ];

  // Share buybacks
  const buybacks = [
    { company: 'Infosys', amount: '₹9,300 Cr', price: '₹1,850/share', status: 'Active', date: 'Jun 2026' },
    { company: 'TCS', amount: '₹18,000 Cr', price: '₹4,150/share', status: 'Announced', date: 'Jul 2026' },
    { company: 'Wipro', amount: '₹12,000 Cr', price: '₹510/share', status: 'Completed', date: 'Apr 2026' },
  ];

  // News
  const news = [
    { title: 'RBI Holds Repo Rate Steady at 6.25%, Signals Accommodative Stance', tag: 'Monetary Policy', time: '2h ago', icon: '🏦', sentiment: 'neutral' },
    { title: 'FIIs Turn Net Buyers After 3 Months of Selling, Inject ₹4,200 Cr', tag: 'FII/DII', time: '3h ago', icon: '🌍', sentiment: 'bullish' },
    { title: 'IT Sector Rally: Infosys, TCS Up 3% on Strong Q4 Guidance', tag: 'Sectoral', time: '4h ago', icon: '💻', sentiment: 'bullish' },
    { title: 'India VIX Drops Below 14: Markets Enter Low-Volatility Zone', tag: 'Volatility', time: '5h ago', icon: '📉', sentiment: 'bullish' },
    { title: 'Auto Sales May 2026: Tata Motors, M&M Post Record Numbers', tag: 'Auto', time: '6h ago', icon: '🚗', sentiment: 'bullish' },
    { title: 'Crude Oil Rises to $82: Energy Stocks in Focus', tag: 'Commodity', time: '7h ago', icon: '🛢️', sentiment: 'bearish' },
    { title: 'SEBI Tightens IPO Regulations: New Disclosure Norms Announced', tag: 'Regulation', time: '8h ago', icon: '⚖️', sentiment: 'neutral' },
    { title: 'Banking Sector: NPAs at Decade Low, Credit Growth at 16%', tag: 'Banking', time: '10h ago', icon: '🏦', sentiment: 'bullish' },
    { title: 'Global Markets Mixed: US Fed Minutes Signal Cautious Approach', tag: 'Global', time: '12h ago', icon: '🌐', sentiment: 'neutral' },
  ];

  // Recommendations
  const recommendations = [
    { stock: 'HDFC Bank', sector: 'Banking', signal: 'strong-buy', confidence: 92, cmp: 1685, target: 1950, stoploss: 1580, reasons: ['Strong EPS growth', 'Low P/E vs peers', 'FII accumulation', 'Credit growth momentum'] },
    { stock: 'Infosys', sector: 'IT', signal: 'buy', confidence: 87, cmp: 1580, target: 1780, stoploss: 1480, reasons: ['Robust deal pipeline', 'Margin expansion', 'Dividend yield attractive', 'Rupee depreciation benefit'] },
    { stock: 'SBI', sector: 'Banking', signal: 'strong-buy', confidence: 89, cmp: 825, target: 980, stoploss: 760, reasons: ['Lowest P/E in banking', 'NPA improvement', 'Government support', 'Rising NIM'] },
    { stock: 'L&T', sector: 'Infra', signal: 'buy', confidence: 84, cmp: 3580, target: 4100, stoploss: 3350, reasons: ['Record order book', 'Infra spending boom', 'Strong execution', 'Margin improvement'] },
    { stock: 'ITC', sector: 'FMCG', signal: 'buy', confidence: 82, cmp: 465, target: 540, stoploss: 430, reasons: ['Highest dividend yield', 'FMCG growth story', 'Hotel business recovery', 'Undervalued vs peers'] },
    { stock: 'Tata Motors', sector: 'Auto', signal: 'buy', confidence: 80, cmp: 985, target: 1180, stoploss: 910, reasons: ['JLR turnaround', 'EV market leader', 'Strong volume growth', 'Debt reduction'] },
  ];

  const shortTermPicks = [
    { name: 'HDFC Bank', target: '₹1,950', reason: 'Technical breakout above 200 DMA with volume confirmation' },
    { name: 'SBI', target: '₹980', reason: 'Bullish flag pattern, strong banking sector momentum' },
    { name: 'Tata Motors', target: '₹1,180', reason: 'Auto sales surge, RSI turning positive from oversold' },
    { name: 'Bharti Airtel', target: '₹1,720', reason: 'Telecom ARPU expansion, 5G monetization beginning' },
    { name: 'Sun Pharma', target: '₹1,950', reason: 'US generics pipeline, domestic growth acceleration' },
  ];

  const longTermPicks = [
    { name: 'Reliance Industries', target: '₹3,400', reason: 'New energy + retail + Jio convergence, massive capex cycle' },
    { name: 'Infosys', target: '₹1,780', reason: 'AI integration, strong client base, consistent dividend payer' },
    { name: 'L&T', target: '₹4,100', reason: 'India infra super-cycle beneficiary, order book at all-time high' },
    { name: 'ITC', target: '₹540', reason: 'FMCG demerger value unlock, best dividend in FMCG space' },
    { name: 'Bajaj Finance', target: '₹8,500', reason: 'Financialization of India, fintech moat, rising AUM' },
  ];

  return {
    allStocks, indices, vix, sentiment, sentimentScore, fiiNet, diiNet,
    fiiMonthly, diiMonthly, months, volumeWeekly, days, liquidity,
    ipos, buybacks, news, recommendations, shortTermPicks, longTermPicks,
    sectors, seed, r, ri, genSparkline
  };
})();
