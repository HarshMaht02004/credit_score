// ============================================
// ALTCIBIL SCORE CALCULATOR ENGINE
// ============================================

const WEIGHTS = {
  upi:       0.20,
  gst:       0.18,
  utility:   0.16,
  savings:   0.14,
  spending:  0.12,
  income:    0.10,
  tax:       0.06,
  digital:   0.04,
};

const BANDS = [
  { min: 800, max: 900, name: 'Exceptional',    color: '#00d2ff', desc: 'Top-tier financial behaviour. Maximum lending confidence.' },
  { min: 700, max: 799, name: 'Very Good',      color: '#a8ff78', desc: 'Strong profile with excellent payment history and savings.' },
  { min: 600, max: 699, name: 'Good',           color: '#eab308', desc: 'Solid foundation — a few areas to strengthen.' },
  { min: 500, max: 599, name: 'Fair',           color: '#f97316', desc: 'Showing some positive signals but inconsistencies remain.' },
  { min: 300, max: 499, name: 'Needs Attention', color: '#ef4444', desc: 'Significant gaps in financial behaviour. Focus on consistency.' },
];

function showVal(el, outId, suffix = '') {
  document.getElementById(outId).textContent = el.value + suffix;
  el.style.setProperty('--pct', (el.value / el.max * 100) + '%');
}

// GST radio toggle
document.querySelectorAll('input[name="gstReg"]').forEach(r => {
  r.addEventListener('change', () => {
    const details = document.getElementById('gstDetails');
    if (r.value === 'yes') details.classList.remove('hidden');
    else details.classList.add('hidden');
  });
});

// Range fill on load
document.querySelectorAll('input[type=range]').forEach(r => {
  r.style.setProperty('--pct', (r.value / r.max * 100) + '%');
  r.addEventListener('input', () => {
    r.style.setProperty('--pct', (r.value / r.max * 100) + '%');
  });
});

function getVal(id) {
  const el = document.getElementById(id);
  return parseFloat(el.value) || 0;
}

function calculateScore() {
  // ---- UPI SCORE (0-100) ----
  const upiCount = getVal('upiCount');   // 0-200
  const upiSpend = getVal('upiSpend');   // 1-5
  const upiCons  = getVal('upiConsistency'); // 0-12

  const upiCountScore = Math.min(100, (upiCount / 80) * 100);
  const upiSpendScore = (upiSpend / 5) * 100;
  const upiConsScore  = (upiCons / 12) * 100;
  const upiScore = (upiCountScore * 0.35 + upiSpendScore * 0.35 + upiConsScore * 0.30);

  // ---- GST SCORE (0-100) ----
  const gstReg = document.querySelector('input[name="gstReg"]:checked').value;
  let gstScore = 60; // neutral if not registered
  if (gstReg === 'yes') {
    const punct   = getVal('gstPunctuality');   // 1-4
    const turnover = getVal('gstTurnover');      // 1-4
    gstScore = ((punct / 4) * 0.6 + (turnover / 4) * 0.4) * 100;
  }

  // ---- UTILITY SCORE (0-100) ----
  const elec   = getVal('electricity'); // 1-4
  const telecom = getVal('telecom');    // 1-4
  const rent    = getVal('rent');       // 1-4
  const utilityScore = ((elec + telecom + rent) / 12) * 100;

  // ---- SAVINGS SCORE (0-100) ----
  const savRate = getVal('savingsRate'); // 0-60
  const sip     = getVal('sip');         // 1-4
  const fd      = getVal('fd');          // 1-4
  const savRateScore = Math.min(100, (savRate / 30) * 100);
  const savingsScore = (savRateScore * 0.5 + (sip / 4) * 100 * 0.3 + (fd / 4) * 100 * 0.2);

  // ---- SPENDING SCORE (0-100) ----
  const monthEnd  = getVal('monthEnd');   // 1-4
  const spendRat  = getVal('spendRatio'); // 1-4
  const spendingScore = ((monthEnd + spendRat) / 8) * 100;

  // ---- INCOME SCORE (0-100) ----
  const incType   = getVal('incomeType');   // 2-4
  const incGrowth = getVal('incomeGrowth'); // 1-4
  const incomeScore = ((incType / 4) * 0.4 + (incGrowth / 4) * 0.6) * 100;

  // ---- TAX SCORE (0-100) ----
  const itr = getVal('itr'); // 1-4
  const taxScore = ((itr - 1) / 3) * 100;

  // ---- DIGITAL SCORE (0-100) ----
  const accounts = getVal('bankAccounts'); // 2-4
  const vintage  = getVal('vintage');      // 1-4
  const digitalScore = ((accounts / 4) * 0.4 + (vintage / 4) * 0.6) * 100;

  // ---- WEIGHTED TOTAL ----
  const rawScore =
    upiScore      * WEIGHTS.upi +
    gstScore      * WEIGHTS.gst +
    utilityScore  * WEIGHTS.utility +
    savingsScore  * WEIGHTS.savings +
    spendingScore * WEIGHTS.spending +
    incomeScore   * WEIGHTS.income +
    taxScore      * WEIGHTS.tax +
    digitalScore  * WEIGHTS.digital;

  // Scale from 0-100 → 300-900
  const finalScore = Math.round(300 + (rawScore / 100) * 600);
  const clampedScore = Math.max(300, Math.min(900, finalScore));

  // ---- SUB-SCORES FOR DISPLAY ----
  const subScores = [
    { label: 'UPI / Digital Transactions', score: upiScore, weight: 20, color: '#00d2ff' },
    { label: 'GST Compliance',             score: gstScore, weight: 18, color: '#a8ff78' },
    { label: 'Utility & Bill Payments',    score: utilityScore, weight: 16, color: '#7b61ff' },
    { label: 'Savings & Investments',      score: savingsScore, weight: 14, color: '#00d2ff' },
    { label: 'Spending Behaviour',         score: spendingScore, weight: 12, color: '#a8ff78' },
    { label: 'Income Stability',           score: incomeScore, weight: 10, color: '#7b61ff' },
    { label: 'Tax Compliance',             score: taxScore, weight: 6, color: '#00d2ff' },
    { label: 'Digital Footprint',          score: digitalScore, weight: 4, color: '#a8ff78' },
  ];

  // ---- GENERATE TIPS ----
  const allTips = [
    { score: upiScore,      tip: 'Increase your monthly UPI transaction frequency and spend volume.' },
    { score: gstScore,      tip: 'Ensure timely GST filing — even a day late impacts compliance score.' },
    { score: utilityScore,  tip: 'Set up autopay for electricity and telecom bills to boost utility score.' },
    { score: savingsScore,  tip: 'Start or increase a SIP — even ₹500/month signals financial discipline.' },
    { score: spendingScore, tip: 'Maintain a month-end balance equivalent to at least 2 weeks of income.' },
    { score: incomeScore,   tip: 'Document income growth through salary slips or GST turnover data.' },
    { score: taxScore,      tip: 'File your ITR every year — even zero tax liability filings count positively.' },
    { score: digitalScore,  tip: 'Open a dedicated savings account to separate spending from savings.' },
  ];
  const tips = allTips.filter(t => t.score < 70).sort((a, b) => a.score - b.score).slice(0, 4);

  displayResult(clampedScore, subScores, tips);
}

function displayResult(score, subScores, tips) {
  const pct = (score - 300) / 600;
  const circumference = 2 * Math.PI * 90; // r=90

  // Update ring
  const progress = document.getElementById('ringProgress');
  const offset = circumference - pct * circumference;
  progress.style.strokeDashoffset = offset;

  // Update score number with animation
  const ringScoreEl = document.getElementById('ringScore');
  animateCounter(ringScoreEl, score);

  // Band
  const band = BANDS.find(b => score >= b.min && score <= b.max) || BANDS[BANDS.length - 1];
  document.getElementById('bandDot').style.background = band.color;
  document.getElementById('bandTitle').textContent = band.name;
  document.getElementById('bandDesc').textContent = band.desc;
  ringScoreEl.style.color = band.color;

  // Breakdown bars
  const barsContainer = document.getElementById('breakdownBars');
  barsContainer.innerHTML = '';
  subScores.forEach(s => {
    const row = document.createElement('div');
    row.innerHTML = `
      <div class="breakdown-row">
        <span>${s.label}</span>
        <span class="breakdown-score">${Math.round(s.score)}/100</span>
        <div class="breakdown-bar-wrap">
          <div class="breakdown-bar" style="width:0%;background:${s.color};" data-w="${s.score}%"></div>
        </div>
      </div>
    `;
    barsContainer.appendChild(row);
  });

  // Tips
  const tipsList = document.getElementById('tipsList');
  tipsList.innerHTML = '';
  if (tips.length === 0) {
    tipsList.innerHTML = '<li>🎉 Excellent across all dimensions! Keep up the great habits.</li>';
  } else {
    tips.forEach(t => {
      const li = document.createElement('li');
      li.textContent = t.tip;
      tipsList.appendChild(li);
    });
  }

  // Show result
  document.getElementById('resultPlaceholder').classList.add('hidden');
  document.getElementById('resultContent').classList.remove('hidden');

  // Animate bars after render
  setTimeout(() => {
    document.querySelectorAll('.breakdown-bar[data-w]').forEach(bar => {
      bar.style.width = bar.dataset.w;
    });
  }, 100);

  // Scroll to result on mobile
  if (window.innerWidth < 1024) {
    document.getElementById('resultContent').scrollIntoView({ behavior: 'smooth' });
  }
}

function animateCounter(el, target, duration = 1200) {
  const start = 300;
  const startTime = performance.now();
  function tick(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 4);
    el.textContent = Math.round(start + (target - start) * eased);
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function resetForm() {
  document.getElementById('resultContent').classList.add('hidden');
  document.getElementById('resultPlaceholder').classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
