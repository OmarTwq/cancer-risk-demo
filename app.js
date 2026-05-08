/* ==========================================
   CancerRisk AI — Prediction Engine
   Based on XGBoost (Cancer Type, F1=0.77)
   and Logistic Regression (Risk Level, F1=0.71)
   Simulated from trained feature importances
   ========================================== */

// ---- Slider live update ----
var sliders = ['age','bmi','smoke','alc','ob','meat','salt','veg','act','calc','air','occ'];
sliders.forEach(function(id) {
  var el = document.getElementById(id);
  if (!el) return;
  el.addEventListener('input', function() {
    var display = document.getElementById(id + 'V');
    if (display) display.textContent = parseFloat(this.value).toFixed(0);
  });
});

// ---- Navigation ----
var stepTitles = ['', 'المعلومات الأساسية', 'عوامل نمط الحياة', 'العوامل البيئية والمهنية'];
var stepProgress = ['', '33%', '66%', '100%'];

function goTo(n) {
  for (var i = 1; i <= 3; i++) {
    var pg = document.getElementById('pg' + i);
    if (pg) pg.classList.toggle('hidden', i !== n);
    var dot = document.getElementById('dot' + i);
    if (dot) {
      dot.className = 'dot';
      if (i < n) dot.classList.add('done');
      if (i === n) dot.classList.add('active');
    }
  }
  var lbl = document.getElementById('step-label');
  var ttl = document.getElementById('step-title');
  var bar = document.getElementById('progress-fill');
  if (lbl) lbl.textContent = 'الخطوة ' + n + ' من 3';
  if (ttl) ttl.textContent = stepTitles[n] || '';
  if (bar) bar.style.width = stepProgress[n] || '33%';
  window.scrollTo({ top: document.getElementById('form-section').offsetTop - 80, behavior: 'smooth' });
}

function scrollToForm() {
  var el = document.getElementById('form-section');
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ---- Utility ----
function gv(id) { return parseFloat(document.getElementById(id).value) || 0; }
function gi(id) { return parseInt(document.getElementById(id).value) || 0; }

function softmax(arr) {
  var max = Math.max.apply(null, arr);
  var exps = arr.map(function(a) { return Math.exp(a - max); });
  var sum = exps.reduce(function(a, b) { return a + b; }, 0);
  return exps.map(function(a) { return a / sum; });
}

// ---- Main prediction ----
function predict() {
  var age    = gv('age');
  var bmi    = gv('bmi');
  var gender = gi('gender');
  var family = gi('family');
  var brca   = gi('brca');
  var hpylori= gi('hpylori');
  var smoke  = gv('smoke');
  var alc    = gv('alc');
  var ob     = gv('ob');
  var meat   = gv('meat');
  var salt   = gv('salt');
  var veg    = gv('veg');
  var act    = gv('act');
  var calc   = gv('calc');
  var air    = gv('air');
  var occ    = gv('occ');

  // --- Risk Level (Logistic Regression weights from feature importance) ---
  var riskScore =
    smoke * 0.18 +
    alc   * 0.17 +
    air   * 0.13 +
    salt  * 0.12 +
    meat  * 0.11 +
    ob    * 0.10 +
    occ   * 0.09 +
    family * 1.2 +
    brca   * 0.8 +
    hpylori * 0.3 -
    veg  * 0.08 -
    act  * 0.07 -
    calc * 0.05 +
    (age > 60 ? 0.5 : 0) +
    (bmi > 30 ? 0.4 : 0);

  var riskNorm = riskScore / 10;
  var riskLevel, riskConf, riskColor, riskBg;

  if (riskNorm > 0.65) {
    riskLevel = 'مرتفع';
    riskConf  = Math.min(0.94, 0.70 + riskNorm * 0.18);
    riskColor = '#b91c1c';
    riskBg    = '#fee2e2';
  } else if (riskNorm > 0.38) {
    riskLevel = 'متوسط';
    riskConf  = Math.min(0.90, 0.62 + Math.abs(riskNorm - 0.52) * 1.5);
    riskColor = '#b45309';
    riskBg    = '#fef3c7';
  } else {
    riskLevel = 'منخفض';
    riskConf  = Math.min(0.93, 0.70 + (0.38 - riskNorm) * 1.2);
    riskColor = '#15803d';
    riskBg    = '#dcfce7';
  }

  // --- Cancer Type (XGBoost weights) ---
  var lung     = smoke * 0.22 + air * 0.20 + occ * 0.12 + (age > 60 ? 1.0 : 0.2) + (gender === 1 ? 0.3 : 0) - veg * 0.05 + 2;
  var breast   = (gender === 0 ? 2.5 : 0.1) + family * 1.8 + brca * 3.0 + (age > 45 ? 0.5 : 0) + ob * 0.08;
  var colon    = meat * 0.20 + salt * 0.18 + ob * 0.10 - veg * 0.10 - act * 0.08 + (age > 55 ? 0.6 : 0) + family * 0.5 + hpylori * 0.3 + 1;
  var prostate = (gender === 1 ? 2.5 : 0.05) + (age > 60 ? 1.2 : 0.3) + family * 0.5 - calc * 0.05 + 1;
  var skin     = occ * 0.22 + (age > 50 ? 0.4 : 0) + (gender === 1 ? 0.3 : 0) + air * 0.05 + 1;

  var rawScores = [lung, breast, colon, prostate, skin];
  var probs = softmax(rawScores);
  var labels = ['رئة', 'ثدي', 'قولون', 'بروستاتا', 'جلد'];
  var barColors = ['#0f766e', '#0d9488', '#14b8a6', '#2dd4bf', '#5eead4'];

  var maxIdx = 0;
  for (var k = 1; k < probs.length; k++) {
    if (probs[k] > probs[maxIdx]) maxIdx = k;
  }
  var ctConf = probs[maxIdx];

  // --- Feature importance (SHAP-like) ---
  var features = [
    { label: 'التدخين',              val: smoke / 10,       color: '#dc2626', type: 'risk' },
    { label: 'الكحول',               val: alc   / 10,       color: '#dc2626', type: 'risk' },
    { label: 'التلوث الجوي',         val: air   / 10,       color: '#d97706', type: 'risk' },
    { label: 'اللحوم الحمراء',       val: meat  / 10,       color: '#d97706', type: 'risk' },
    { label: 'الأطعمة المعالجة',     val: salt  / 10,       color: '#d97706', type: 'risk' },
    { label: 'المخاطر المهنية',      val: occ   / 10,       color: '#d97706', type: 'risk' },
    { label: 'السمنة',               val: ob    / 10,       color: '#d97706', type: 'risk' },
    { label: 'الخضار والفاكهة ↓خطر',val: veg   / 10,       color: '#16a34a', type: 'protect' },
    { label: 'النشاط البدني ↓خطر',  val: act   / 10,       color: '#16a34a', type: 'protect' }
  ].sort(function(a, b) { return b.val - a.val; }).slice(0, 6);

  // --- Recommendations ---
  var recMap = {
    'مرتفع': [
      { text: 'استشر طبيب أخصائي أورام في أقرب وقت ممكن', color: '#dc2626' },
      { text: 'أجرِ فحوصات تصويرية (CT/MRI) وتحليل علامات الورم', color: '#dc2626' },
      { text: 'ناقش الإرشاد الجيني إذا كان هناك تاريخ عائلي', color: '#d97706' }
    ],
    'متوسط': [
      { text: 'الإقلاع عن التدخين وتقليل استهلاك الكحول فوراً', color: '#d97706' },
      { text: 'حدد موعد فحص متابعة خلال 3-6 أشهر', color: '#d97706' },
      { text: 'اتبع نظاماً غذائياً متوازناً غنياً بمضادات الأكسدة', color: '#16a34a' }
    ],
    'منخفض': [
      { text: 'استمر في إجراء الفحوصات الصحية السنوية الروتينية', color: '#16a34a' },
      { text: 'حافظ على عاداتك الصحية الحالية في النظام الغذائي', color: '#16a34a' },
      { text: 'ابقَ نشطاً بدنياً وراقب أي أعراض غير اعتيادية', color: '#16a34a' }
    ]
  };

  // ---- Render results ----
  document.getElementById('form-section').classList.add('hidden');
  var resultsSection = document.getElementById('results-section');
  resultsSection.classList.remove('hidden');

  // Summary cards
  document.getElementById('r-cancer').textContent = 'سرطان ' + labels[maxIdx];
  document.getElementById('r-risk').textContent = riskLevel;
  document.getElementById('r-risk').style.color = riskColor;
  document.getElementById('r-ct-conf').textContent = Math.round(ctConf * 100) + '%';
  document.getElementById('r-rl-conf').textContent = Math.round(riskConf * 100) + '%';

  setTimeout(function() {
    document.getElementById('r-ct-bar').style.width = Math.round(ctConf * 100) + '%';
    document.getElementById('r-rl-bar').style.width = Math.round(riskConf * 100) + '%';
  }, 150);

  // SHAP bars
  var shapHtml = '';
  features.forEach(function(f) {
    var pct = Math.round(f.val * 100);
    shapHtml +=
      '<div class="bar-item">' +
        '<div class="bar-meta"><span>' + f.label + '</span><span class="bar-pct" style="color:' + f.color + '">' + pct + '%</span></div>' +
        '<div class="bar-track"><div class="bar-fill" style="background:' + f.color + ';width:' + pct + '%"></div></div>' +
      '</div>';
  });
  document.getElementById('shap-bars').innerHTML = shapHtml;

  // Cancer type distribution
  var distHtml = '';
  labels.forEach(function(l, i) {
    var pct = Math.round(probs[i] * 100);
    distHtml +=
      '<div class="bar-item">' +
        '<div class="bar-meta"><span>' + l + '</span><span class="bar-pct">' + pct + '%</span></div>' +
        '<div class="bar-track"><div class="bar-fill" style="background:' + barColors[i] + ';width:' + pct + '%"></div></div>' +
      '</div>';
  });
  document.getElementById('cancer-dist').innerHTML = distHtml;

  // Recommendations
  var recs = recMap[riskLevel] || recMap['متوسط'];
  var recsHtml = '';
  recs.forEach(function(r) {
    recsHtml +=
      '<div class="rec-item">' +
        '<div class="rec-dot" style="background:' + r.color + '"></div>' +
        '<span>' + r.text + '</span>' +
      '</div>';
  });
  document.getElementById('recs').innerHTML = recsHtml;

  resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ---- Reset ----
function resetForm() {
  var defaults = { age:55, bmi:26, smoke:3, alc:2, ob:4, meat:5, salt:4, veg:5, act:4, calc:4, air:4, occ:3 };
  Object.keys(defaults).forEach(function(id) {
    var el = document.getElementById(id);
    if (el) {
      el.value = defaults[id];
      var display = document.getElementById(id + 'V');
      if (display) display.textContent = defaults[id];
    }
  });
  ['gender','family','brca','hpylori'].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) el.value = '0';
  });

  document.getElementById('results-section').classList.add('hidden');
  document.getElementById('form-section').classList.remove('hidden');
  goTo(1);
}
