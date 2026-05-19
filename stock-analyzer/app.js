// ===== StockPulse AI - Main Application =====
const D = MarketData;
const charts = {};

// Loading screen
setTimeout(() => {
  document.getElementById('loading-screen').style.opacity = '0';
  setTimeout(() => {
    document.getElementById('loading-screen').classList.add('hidden');
    document.getElementById('app').classList.remove('hidden');
    initApp();
  }, 400);
}, 2200);

function initApp() {
  renderHeader();
  renderSentiment();
  setupTabs();
  renderOverview();
  renderMarketCap();
  renderMetrics();
  renderFiiDii();
  renderIPO();
  renderNews();
  renderRecommendations();
  document.getElementById('last-updated').textContent = new Date().toLocaleString();
  document.getElementById('refresh-btn').addEventListener('click', () => location.reload());
}

function renderHeader() {
  const d = new Date();
  document.getElementById('date-display').textContent = d.toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short',year:'numeric'});
  const tickers = [
    {n:'NIFTY 50',v:D.indices.nifty.value,c:D.indices.nifty.change},
    {n:'SENSEX',v:D.indices.sensex.value,c:D.indices.sensex.change},
    {n:'BANK NIFTY',v:D.indices.bankNifty.value,c:D.indices.bankNifty.change},
    {n:'INDIA VIX',v:D.vix.value,c:D.vix.value>16?1.2:-0.8},
    {n:'USD/INR',v:83.42,c:-0.12},{n:'GOLD',v:72450,c:0.8},{n:'CRUDE',v:6820,c:-1.2}
  ];
  const html = tickers.map(t=>`<span class="ticker-item">${t.n}: <b>${fmt(t.v)}</b> <span class="${t.c>=0?'up':'down'}">${t.c>=0?'▲':'▼'}${Math.abs(t.c).toFixed(2)}%</span></span>`).join('');
  document.getElementById('market-ticker').innerHTML = html + html;
}

function renderSentiment() {
  const s = D.sentiment, sc = D.sentimentScore;
  document.getElementById('sentiment-icon').textContent = s==='bullish'?'🐂':s==='bearish'?'🐻':'⚖️';
  const sv = document.getElementById('sentiment-value');
  sv.textContent = s==='bullish'?'BULL MARKET':s==='bearish'?'BEAR MARKET':'NEUTRAL';
  sv.className = 'sentiment-value ' + s;
  document.getElementById('sentiment-metrics').innerHTML = [
    {l:'Advances',v:'1,342'},{l:'Declines',v:'987'},{l:'Unchanged',v:'156'},{l:'52W High',v:'89'},{l:'52W Low',v:'23'}
  ].map(m=>`<div class="sentiment-metric"><span class="sm-label">${m.l}</span><span class="sm-value">${m.v}</span></div>`).join('');
  document.getElementById('gauge-pointer').style.left = sc+'%';
}

function setupTabs() {
  document.querySelectorAll('.nav-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.nav-tab').forEach(t=>t.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(p=>p.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById('tab-'+tab.dataset.tab).classList.add('active');
    });
  });
}

function renderOverview() {
  // Indices
  [{id:'nifty',d:D.indices.nifty},{id:'sensex',d:D.indices.sensex},{id:'banknifty',d:D.indices.bankNifty}].forEach(idx => {
    document.getElementById(idx.id+'-value').textContent = fmt(idx.d.value);
    const ch = document.getElementById(idx.id+'-change');
    ch.textContent = `${idx.d.change>=0?'+':''}${idx.d.change}% (${idx.d.change>=0?'▲':'▼'}${Math.abs(idx.d.change*idx.d.value/100).toFixed(0)})`;
    ch.className = 'index-change '+(idx.d.change>=0?'up':'down');
    createSparkline('chart-'+idx.id, idx.d.sparkline, idx.d.change>=0);
  });
  // VIX
  const vv = document.getElementById('vix-value');
  vv.textContent = D.vix.value;
  vv.className = 'vix-value '+(D.vix.value<14?'low':D.vix.value<18?'medium':'high');
  document.getElementById('vix-label').textContent = D.vix.value<14?'Low Volatility — Stable Market':D.vix.value<18?'Moderate Volatility':'High Volatility — Caution!';
  createLineChart('chart-vix', D.vix.history.map((_,i)=>'D-'+(20-i)), D.vix.history, '#f59e0b');
  // Liquidity
  document.getElementById('liquidity-grid').innerHTML = [
    {l:'Total Turnover',v:'₹'+D.liquidity.totalTurnover.toLocaleString()+' Cr'},
    {l:'Delivery %',v:D.liquidity.deliveryPct+'%'},
    {l:'Adv / Dec',v:D.liquidity.advDecline},
    {l:'Avg Bid-Ask Spread',v:D.liquidity.avgSpread+'%'}
  ].map(i=>`<div class="liq-item"><div class="liq-label">${i.l}</div><div class="liq-value">${i.v}</div></div>`).join('');
  // Volume
  createBarChart('chart-volume', D.days, D.volumeWeekly, 'Trading Volume (Cr ₹)');
  // Order book
  renderOrderBook();
}

function renderOrderBook() {
  const stocks = D.allStocks.filter(s=>s.cap==='large').slice(0,4);
  document.getElementById('orderbook-container').innerHTML = stocks.map(s => {
    const bids = Array.from({length:5},(_,i)=>({p:(s.price*(1-0.001*(i+1))).toFixed(2),q:Math.floor(Math.random()*5000+500)}));
    const asks = Array.from({length:5},(_,i)=>({p:(s.price*(1+0.001*(i+1))).toFixed(2),q:Math.floor(Math.random()*5000+500)}));
    return `<div class="ob-card"><h4>${s.ticker}</h4>
      <div style="font-size:.7rem;color:var(--text3);display:flex;justify-content:space-between"><span>Bid Qty</span><span>Price</span></div>
      ${bids.map(b=>`<div class="ob-row bid"><span>${b.q}</span><span>₹${b.p}</span></div>`).join('')}
      <div class="ob-divider"></div>
      <div style="font-size:.7rem;color:var(--text3);display:flex;justify-content:space-between"><span>Ask Qty</span><span>Price</span></div>
      ${asks.map(a=>`<div class="ob-row ask"><span>${a.q}</span><span>₹${a.p}</span></div>`).join('')}
    </div>`;
  }).join('');
}

function renderMarketCap() {
  const large=D.allStocks.filter(s=>s.cap==='large'), mid=D.allStocks.filter(s=>s.cap==='mid'), small=D.allStocks.filter(s=>s.cap==='small');
  document.getElementById('largecap-count').textContent = large.length;
  document.getElementById('midcap-count').textContent = mid.length;
  document.getElementById('smallcap-count').textContent = small.length;
  // Pie
  createPieChart('chart-marketcap-pie',['Large Cap','Mid Cap','Small Cap'],[large.length,mid.length,small.length],['#3b82f6','#10b981','#f59e0b']);
  // Sector bar
  const sectorData = {};
  D.allStocks.forEach(s=>{sectorData[s.sector]=(sectorData[s.sector]||0)+1;});
  createBarChart('chart-sector-cap',Object.keys(sectorData),Object.values(sectorData),'Stocks per Sector');
  // Lists
  [['largecap-list',large],['midcap-list',mid],['smallcap-list',small]].forEach(([id,stocks])=>{
    document.getElementById(id).innerHTML = stocks.slice(0,5).map(s=>
      `<div class="stock-item"><div><div class="stock-name">${s.ticker}</div><div style="font-size:.7rem;color:var(--text3)">${s.sector}</div></div><div style="text-align:right"><div class="stock-price">₹${fmt(s.price)}</div><div class="stock-change ${s.change>=0?'up':'down'}">${s.change>=0?'+':''}${s.change}%</div></div></div>`
    ).join('');
  });
}

function renderMetrics() {
  const stocks = D.allStocks.slice(0,10);
  // EPS table
  document.querySelector('#eps-table tbody').innerHTML = stocks.map(s=>{
    const growth = (Math.random()*30-5).toFixed(1);
    return `<tr><td><b>${s.ticker}</b></td><td>₹${s.eps}</td><td class="${growth>=0?'up':'down'}">${growth>=0?'+':''}${growth}%</td><td><span class="badge ${growth>10?'badge-green':growth>0?'badge-yellow':'badge-red'}">${growth>10?'Strong':growth>0?'Moderate':'Weak'}</span></td></tr>`;
  }).join('');
  // P/E table
  document.querySelector('#pe-table tbody').innerHTML = stocks.map(s=>{
    const indAvg = (s.pe * (0.8+Math.random()*0.4)).toFixed(1);
    const val = s.pe < indAvg*0.9 ? 'Undervalued' : s.pe > indAvg*1.1 ? 'Overvalued' : 'Fair';
    return `<tr><td><b>${s.ticker}</b></td><td>${s.pe}</td><td>${indAvg}</td><td><span class="badge ${val==='Undervalued'?'badge-green':val==='Fair'?'badge-yellow':'badge-red'}">${val}</span></td></tr>`;
  }).join('');
  // Dividend table
  const divStocks = D.allStocks.filter(s=>s.div>0).sort((a,b)=>b.divYield-a.divYield).slice(0,10);
  document.querySelector('#dividend-table tbody').innerHTML = divStocks.map(s=>
    `<tr><td><b>${s.ticker}</b></td><td>₹${s.div}</td><td>${s.divYield}%</td><td><span class="badge ${s.divYield>1.5?'badge-green':s.divYield>0.5?'badge-yellow':'badge-red'}">${s.divYield>1.5?'★★★':s.divYield>0.5?'★★':'★'}</span></td></tr>`
  ).join('');
  // Buybacks
  document.getElementById('buyback-list').innerHTML = D.buybacks.map(b=>
    `<div class="buyback-item"><div class="buyback-company">${b.company}</div><div class="buyback-details">Amount: ${b.amount} | Price: ${b.price} | ${b.status} | ${b.date}</div></div>`
  ).join('');
  // Scatter
  createScatter('chart-eps-pe', stocks);
}

function renderFiiDii() {
  const fa = document.getElementById('fii-amount');
  fa.textContent = (D.fiiNet>=0?'+':'')+'₹'+Math.abs(D.fiiNet)+' Cr';
  fa.className = 'flow-amount '+(D.fiiNet>=0?'positive':'negative');
  const da = document.getElementById('dii-amount');
  da.textContent = (D.diiNet>=0?'+':'')+'₹'+Math.abs(D.diiNet)+' Cr';
  da.className = 'flow-amount '+(D.diiNet>=0?'positive':'negative');
  createLineChart('chart-fii', D.months.slice(0,5), D.fiiMonthly.slice(0,5), '#3b82f6');
  createLineChart('chart-dii', D.months.slice(0,5), D.diiMonthly.slice(0,5), '#10b981');
  // Comparison
  const ctx = document.getElementById('chart-fii-dii-compare').getContext('2d');
  charts['fii-dii-compare'] = new Chart(ctx, {
    type:'bar', data:{labels:D.months,datasets:[
      {label:'FII',data:D.fiiMonthly,backgroundColor:'rgba(59,130,246,.6)',borderRadius:4},
      {label:'DII',data:D.diiMonthly,backgroundColor:'rgba(16,185,129,.6)',borderRadius:4}
    ]}, options:{...chartOpts(),plugins:{...chartOpts().plugins,legend:{display:true,labels:{color:'#94a3b8',font:{size:11}}}}}
  });
  // Sector allocation
  const fiiSectors = ['IT','Banking','Pharma','Auto','FMCG'];
  const fiiVals = [32,28,15,12,13], diiVals = [18,35,12,15,20];
  createPieChart('chart-fii-sector',fiiSectors,fiiVals,['#6366f1','#3b82f6','#06b6d4','#10b981','#f59e0b']);
  createPieChart('chart-dii-sector',fiiSectors,diiVals,['#6366f1','#3b82f6','#06b6d4','#10b981','#f59e0b']);
}

function renderIPO() {
  document.getElementById('ipo-timeline').innerHTML = D.ipos.map(ipo=>{
    const parts = ipo.date.split(' ');
    const statusBadge = ipo.status==='upcoming'?'badge-yellow':ipo.status==='open'?'badge-green':'badge-blue';
    const extra = ipo.status==='listed'?`<span class="${ipo.listGain>=0?'up':'down'}">Listing: ${ipo.listGain>=0?'+':''}${ipo.listGain}%</span>`:'';
    return `<div class="ipo-card">
      <div class="ipo-date-box"><div class="ipo-day">${parts[1]||''}</div><div class="ipo-month">${parts[0]||''}</div></div>
      <div class="ipo-info"><div class="ipo-name">${ipo.name} <span class="badge ${statusBadge}">${ipo.status}</span></div>
      <div class="ipo-meta"><span>Price: ${ipo.price}</span><span>Size: ${ipo.size}</span><span>${ipo.sector}</span>${extra}</div></div></div>`;
  }).join('');
  // Subscription
  document.getElementById('ipo-subscription').innerHTML = D.ipos.filter(i=>i.sub>0).map(ipo=>
    `<div class="ipo-sub-item"><div style="display:flex;justify-content:space-between"><b>${ipo.name}</b><span>${ipo.sub}x subscribed</span></div><div class="ipo-sub-bar"><div class="ipo-sub-fill" style="width:${Math.min(ipo.sub/10*100,100)}%"></div></div></div>`
  ).join('') || '<p style="color:var(--text3);padding:16px">No active subscriptions</p>';
  // Perf chart
  const listed = D.ipos.filter(i=>i.status==='listed');
  if(listed.length) createBarChart('chart-ipo-perf', listed.map(i=>i.name), listed.map(i=>i.listGain), 'Listing Gain %');
}

function renderNews() {
  document.getElementById('news-grid').innerHTML = D.news.map(n=>{
    const tagColor = n.sentiment==='bullish'?'color:var(--green)':n.sentiment==='bearish'?'color:var(--red)':'color:var(--yellow)';
    return `<div class="news-card"><div class="news-img">${n.icon}</div><div class="news-body"><div class="news-tag" style="${tagColor}">${n.tag}</div><div class="news-title">${n.title}</div><div class="news-time">${n.time}</div></div></div>`;
  }).join('');
}

function renderRecommendations() {
  document.getElementById('recommendations-grid').innerHTML = D.recommendations.map(r=>{
    const upside = ((r.target-r.cmp)/r.cmp*100).toFixed(1);
    const confColor = r.confidence>85?'var(--green)':r.confidence>70?'var(--cyan)':'var(--yellow)';
    return `<div class="rec-card ${r.signal}"><div class="rec-header"><div><div class="rec-stock">${r.stock}</div><div class="rec-sector">${r.sector}</div></div><span class="rec-signal ${r.signal}">${r.signal.replace('-',' ').toUpperCase()}</span></div>
    <div class="rec-metrics"><div class="rec-metric"><span>CMP</span>₹${fmt(r.cmp)}</div><div class="rec-metric"><span>Target</span><span style="color:var(--green)">₹${fmt(r.target)}</span></div><div class="rec-metric"><span>Upside</span><span style="color:var(--green)">${upside}%</span></div><div class="rec-metric"><span>Stop Loss</span><span style="color:var(--red)">₹${fmt(r.stoploss)}</span></div></div>
    <div style="font-size:.75rem;color:var(--text2);margin:8px 0">${r.reasons.map(x=>'• '+x).join('<br>')}</div>
    <div class="rec-confidence"><div class="rec-conf-label"><span>AI Confidence</span><span>${r.confidence}%</span></div><div class="rec-conf-bar"><div class="rec-conf-fill" style="width:${r.confidence}%;background:${confColor}"></div></div></div></div>`;
  }).join('');

  // Short/Long term picks
  [['short-term-picks',D.shortTermPicks],['long-term-picks',D.longTermPicks]].forEach(([id,picks])=>{
    document.getElementById(id).innerHTML = picks.map((p,i)=>
      `<div class="pick-item"><div class="pick-rank">${i+1}</div><div class="pick-info"><div class="pick-name">${p.name}</div><div class="pick-reason">${p.reason}</div></div><div class="pick-target"><div class="target-price">${p.target}</div><div class="target-label">Target</div></div></div>`
    ).join('');
  });

  // Risk-reward chart
  createRiskReward('chart-risk-reward');

  // AI Summary
  document.getElementById('ai-summary').innerHTML = `
    <p><strong>Market Overview:</strong> The Indian equity market is currently in a <strong>${D.sentiment}</strong> phase with NIFTY at ${fmt(D.indices.nifty.value)}. India VIX at ${D.vix.value} suggests ${D.vix.value<14?'low':'moderate'} volatility, favorable for ${D.vix.value<14?'long positions':'selective buying'}.</p>
    <p><strong>Key Observations:</strong></p><ul>
    <li>FII flows are <strong>${D.fiiNet>=0?'positive':'negative'}</strong> (₹${Math.abs(D.fiiNet)} Cr) — ${D.fiiNet>=0?'supporting market momentum':'creating selling pressure'}</li>
    <li>DII flows are <strong>${D.diiNet>=0?'positive':'negative'}</strong> (₹${Math.abs(D.diiNet)} Cr) — ${D.diiNet>=0?'providing domestic support':'indicating caution'}</li>
    <li>Banking sector shows strong fundamentals with low NPAs and credit growth at 16%</li>
    <li>IT sector gaining momentum on strong deal wins and margin recovery</li></ul>
    <p><strong>Strategy:</strong> ${D.sentiment==='bullish'?'Accumulate quality large-caps on dips. Focus on Banking, IT and Infrastructure sectors.':'Maintain a defensive portfolio with FMCG and Pharma. Wait for clarity before aggressive positions.'}</p>`;
}

// ===== CHART HELPERS =====
function chartOpts(){ return {responsive:true,plugins:{legend:{display:false},datalabels:{display:false}},scales:{x:{grid:{color:'rgba(30,41,59,.5)'},ticks:{color:'#64748b',font:{size:10}}},y:{grid:{color:'rgba(30,41,59,.5)'},ticks:{color:'#64748b',font:{size:10}}}}}; }

function createSparkline(id, data, isUp) {
  const ctx = document.getElementById(id).getContext('2d');
  const color = isUp ? '#10b981' : '#ef4444';
  charts[id] = new Chart(ctx, {
    type:'line', data:{labels:data.map((_,i)=>i),datasets:[{data,borderColor:color,borderWidth:1.5,pointRadius:0,fill:true,backgroundColor:color.replace(')',',0.08)').replace('rgb','rgba'),tension:.4}]},
    options:{responsive:true,plugins:{legend:{display:false},datalabels:{display:false}},scales:{x:{display:false},y:{display:false}},elements:{point:{radius:0}}}
  });
}

function createLineChart(id, labels, data, color) {
  const ctx = document.getElementById(id).getContext('2d');
  charts[id] = new Chart(ctx, {
    type:'line', data:{labels,datasets:[{data,borderColor:color,borderWidth:2,pointRadius:3,pointBackgroundColor:color,fill:true,backgroundColor:color.replace(')',',0.1)').replace('#','rgba(').replace(/(.{2})(.{2})(.{2})/,(m,r,g,b)=>`rgba(${parseInt(r,16)},${parseInt(g,16)},${parseInt(b,16)},0.1)`),tension:.3}]},
    options:chartOpts()
  });
}

function createBarChart(id, labels, data, label) {
  const ctx = document.getElementById(id).getContext('2d');
  const colors = data.map(v => v >= 0 ? 'rgba(99,102,241,.7)' : 'rgba(239,68,68,.7)');
  charts[id] = new Chart(ctx, {
    type:'bar', data:{labels,datasets:[{label,data,backgroundColor:colors,borderRadius:6}]},
    options:chartOpts()
  });
}

function createPieChart(id, labels, data, colors) {
  const ctx = document.getElementById(id).getContext('2d');
  charts[id] = new Chart(ctx, {
    type:'doughnut', data:{labels,datasets:[{data,backgroundColor:colors,borderWidth:0}]},
    options:{responsive:true,plugins:{legend:{position:'bottom',labels:{color:'#94a3b8',padding:12,font:{size:11}}},datalabels:{display:false}}}
  });
}

function createScatter(id, stocks) {
  const ctx = document.getElementById(id).getContext('2d');
  charts[id] = new Chart(ctx, {
    type:'scatter', data:{datasets:[{label:'EPS vs P/E',data:stocks.map(s=>({x:s.eps,y:s.pe,label:s.ticker})),backgroundColor:'rgba(99,102,241,.7)',pointRadius:8,pointHoverRadius:12}]},
    options:{...chartOpts(),plugins:{...chartOpts().plugins,tooltip:{callbacks:{label:ctx=>`${stocks[ctx.dataIndex].ticker}: EPS ₹${ctx.parsed.x}, P/E ${ctx.parsed.y}`}}}}
  });
}

function createRiskReward(id) {
  const ctx = document.getElementById(id).getContext('2d');
  const recs = D.recommendations;
  charts[id] = new Chart(ctx, {
    type:'scatter', data:{datasets:[{label:'Risk vs Reward',data:recs.map(r=>({x:((r.cmp-r.stoploss)/r.cmp*100).toFixed(1),y:((r.target-r.cmp)/r.cmp*100).toFixed(1)})),backgroundColor:recs.map(r=>r.signal==='strong-buy'?'rgba(16,185,129,.8)':'rgba(59,130,246,.8)'),pointRadius:12,pointHoverRadius:16}]},
    options:{...chartOpts(),plugins:{...chartOpts().plugins,tooltip:{callbacks:{label:(ctx)=>`${recs[ctx.dataIndex].stock}: Risk ${ctx.parsed.x}%, Reward ${ctx.parsed.y}%`}}},scales:{x:{...chartOpts().scales.x,title:{display:true,text:'Risk (Downside %)',color:'#94a3b8'}},y:{...chartOpts().scales.y,title:{display:true,text:'Reward (Upside %)',color:'#94a3b8'}}}}
  });
}

function fmt(n) { return Number(n).toLocaleString('en-IN',{maximumFractionDigits:2}); }
