/* ==========================================================================
   ISA절세노트 — 2027 ISA 비과세·손익통산 & 일반계좌 절세 비교 계산기
   브라우저 안에서만 계산 · 외부 요청 없음 · 입력값은 localStorage 저장
   --------------------------------------------------------------------------
   POLICY — 2026-12-30 확인 기준
   · 기존 ISA(조세특례제한법 §91의18): 일반형 200만원 / 서민형·농어민형 400만원
     비과세, 초과분 9% 분리과세(지방소득세 포함 9.9%), 만기 손익통산, 3년 의무
   · 일반계좌: 이자·배당 등 15.4% (소득세 14% + 지방소득세 1.4%), 손실 통산 없음
   · ISA 만기 후 연금계좌 전환: 전환금액의 10%(최대 300만원) 추가 세액공제
     (소득세법 §59의3 ④, 시행 2027-01-01) · 세액공제율 16.5%(총급여 5,500만 이하) / 13.2%
   · 2027-01-01 신설 생산적금융 ISA(§91의29): 국내자산 이자·배당 전액 비과세
     (연 2,000만·총 2억·3년·청년 소득공제) — 세부 시행령은 확인 전
   ========================================================================== */
(function () {
  'use strict';

  var CFG = window.ISA_NOTE_CONFIG || {};
  var STORAGE_KEY = 'isa-notebook.v1.state';

  var POLICY = {
    verified: '2026-12-30',
    generalExempt: 2000000,
    lowExempt: 4000000,
    isaRate: 9.9,
    generalRate: 15.4,
    rolloverPercent: 10,
    rolloverCap: 3000000,
    creditRates: { low: 16.5, high: 13.2 },
    yearsOptions: [3, 4, 5, 7, 10]
  };

  var DEFAULT_STATE = {
    type: 'general', years: 3, gainMan: 500, lossMan: 0, rolloverMan: 3000, band: 'low'
  };

  /* ---------- helpers ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function num(v, fb) {
    var n = parseFloat(String(v).replace(/[,\s]/g, ''));
    return isFinite(n) ? n : (fb || 0);
  }
  function clampNum(v, min, max, fb) {
    var n = num(v, fb);
    if (n < min) n = min;
    if (n > max) n = max;
    return n;
  }
  function fmtWon(won) {
    var n = Math.round(won + (won >= 0 ? 1e-9 : -1e-9));
    var neg = n < 0;
    return (neg ? '-' : '') + Math.abs(n).toLocaleString('ko-KR') + '원';
  }
  function pctStr(n) {
    var s = (Math.round(n * 100) / 100).toFixed(2).replace(/\.?0+$/, '');
    return (s === '' || s === '-0' ? '0' : s) + '%';
  }
  function fmtMan(n) {
    var v = Math.round(n + 1e-9);
    return v.toLocaleString('ko-KR') + '만원';
  }

  /* ---------- persistence ---------- */
  var state = load();
  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return clone(DEFAULT_STATE);
      var o = JSON.parse(raw) || {};
      var s = clone(DEFAULT_STATE);
      if (o.type === 'low' || o.type === 'general') s.type = o.type;
      var yr = parseFloat(o.years);
      if (POLICY.yearsOptions.indexOf(yr) >= 0) s.years = yr;
      if (isFinite(parseFloat(o.gainMan))) s.gainMan = parseFloat(o.gainMan);
      if (isFinite(parseFloat(o.lossMan))) s.lossMan = parseFloat(o.lossMan);
      if (isFinite(parseFloat(o.rolloverMan))) s.rolloverMan = parseFloat(o.rolloverMan);
      if (o.band === 'low' || o.band === 'high') s.band = o.band;
      return s;
    } catch (e) { return clone(DEFAULT_STATE); }
  }
  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }

  /* ---------- core calculation ---------- */
  function calcCore(inp) {
    inp = inp || {};
    var type = inp.type === 'low' ? 'low' : 'general';
    var years = clampNum(inp.years, 3, 10, 3);
    var exemptLimit = type === 'low' ? POLICY.lowExempt : POLICY.generalExempt;

    var gain = Math.max(0, num(inp.gainMan, 0)) * 10000;
    var loss = Math.max(0, num(inp.lossMan, 0)) * 10000;
    var net = gain - loss;
    var netPos = Math.max(0, net);
    var exemptUsed = Math.min(netPos, exemptLimit);
    var taxable = Math.max(0, netPos - exemptLimit);

    var isaTax = taxable * POLICY.isaRate / 100;
    var genTax = gain * POLICY.generalRate / 100;
    var saveAmt = genTax - isaTax;
    var isaNetAfter = net - isaTax;
    var genNetAfter = net - genTax;
    var saveAnnual = saveAmt / years;
    var effIsa = gain > 0 ? isaTax / gain * 100 : 0;
    var effGen = gain > 0 ? genTax / gain * 100 : 0;

    var rollover = Math.max(0, num(inp.rolloverMan, 0)) * 10000;
    var band = inp.band === 'high' ? 'high' : 'low';
    var creditRate = band === 'high' ? POLICY.creditRates.high : POLICY.creditRates.low;
    var rawCap = rollover * POLICY.rolloverPercent / 100;
    var cap = Math.min(rawCap, POLICY.rolloverCap);
    var credit = cap * creditRate / 100;
    var capped = rawCap > POLICY.rolloverCap;
    var totalBenefit = saveAmt + credit;

    var warnings = [];
    if (loss > gain) {
      warnings.push('손실이 이익보다 커서 통산 후 순이익이 0원 이하예요 — ISA 세금은 0원이고, 남는 손실은 이월되지 않아요.');
    }

    return {
      type: type, years: years, exemptLimit: exemptLimit, gain: gain, loss: loss, net: net,
      exemptUsed: exemptUsed, taxable: taxable, isaTax: isaTax, genTax: genTax,
      saveAmt: saveAmt, isaNetAfter: isaNetAfter, genNetAfter: genNetAfter, saveAnnual: saveAnnual,
      effIsa: effIsa, effGen: effGen,
      rollover: rollover, band: band, creditRate: creditRate, rawCap: rawCap, cap: cap,
      credit: credit, capped: capped, totalBenefit: totalBenefit,
      warnings: warnings
    };
  }

  /* ---------- rendering ---------- */
  function setText(id, text) {
    var el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  function renderBars(hostId, rows, mode) {
    var host = document.getElementById(hostId);
    if (!host) return;
    var maxVal = 0;
    rows.forEach(function (r) { if (r.value > maxVal) maxVal = r.value; });
    host.innerHTML = rows.map(function (r) {
      var width = maxVal > 0 && r.value > 0 ? Math.max(2, Math.round(r.value / maxVal * 100)) : 0;
      var neg = r.value < 0;
      return '<div class="cbar' + (r.cls || '') + (r.strong ? ' is-strong' : '') + '" data-key="' + esc(r.key) + '" role="listitem">' +
        '<span class="cbar-label">' + esc(r.label) + '</span>' +
        '<span class="cbar-track"><span class="cbar-fill" style="width:' + width + '%"></span></span>' +
        '<span class="cbar-val">' + esc(neg ? ('-' + fmtWon(Math.abs(r.value))) : fmtWon(r.value)) + '</span>' +
      '</div>';
    }).join('');
  }

  function syncSegs() {
    $all('#typeSeg button').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-type') === state.type ? 'true' : 'false');
    });
    $all('#yearsSeg button').forEach(function (b) {
      b.setAttribute('aria-pressed', Number(b.getAttribute('data-years')) === Number(state.years) ? 'true' : 'false');
    });
    $all('#bandSeg button').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-band') === state.band ? 'true' : 'false');
    });
  }

  function render() {
    var res = calcCore(state);

    /* 유형 안내 */
    setText('typeHint', res.type === 'low'
      ? '서민형·농어민형 비과세 한도 400만원 — 직전 과세기간 총급여 5,000만원 이하 또는 종합소득 3,800만원 이하(농어민) 요건을 충족해야 하고, 홈택스 소득확인증명서로 확인해요.'
      : '일반형 비과세 한도 200만원. 서민형은 직전 과세기간 총급여 5,000만원 이하(종합소득 3,800만원 이하) 등 요건을 충족해야 해요.');

    var warn = $('#calcWarning');
    if (warn) {
      warn.hidden = res.warnings.length === 0;
      warn.textContent = res.warnings.join(' ');
    }

    /* 헤드라인 */
    var headline = $('#headline');
    if (headline) {
      if (res.gain <= 0 && res.loss <= 0) headline.textContent = '과세 대상 이익을 입력하면 절세액을 알려드려요.';
      else if (res.saveAmt < 1) headline.textContent = 'ISA와 일반계좌 모두 낼 세금이 없어요.';
      else headline.textContent = 'ISA로 세금 ' + fmtWon(res.saveAmt) + ' 아껴요';
    }
    var sub = $('#headSub');
    if (sub) {
      var typeTxt = res.type === 'low' ? '서민형·농어민형(비과세 400만원)' : '일반형(비과세 200만원)';
      sub.textContent = typeTxt + ' · ' + res.years + '년 보유 · 과세 대상 이익 ' + fmtWon(res.gain)
        + (res.loss > 0 ? ' · 손실 ' + fmtWon(res.loss) : '') + ' 기준';
    }

    /* KPI */
    setText('isaTaxBig', fmtWon(res.isaTax));
    setText('isaTaxNote', res.taxable > 0 ? ('초과분 ' + fmtWon(res.taxable) + ' × 9.9%') : '비과세 한도 안 — 세금 0원');
    setText('genTaxBig', fmtWon(res.genTax));
    setText('genTaxNote', '이익 × 15.4%');
    setText('saveBig', fmtWon(res.saveAmt));
    setText('saveAnnualBig', fmtWon(res.saveAnnual));
    setText('saveAnnualNote', res.years + '년 보유 기준 (절세액 ÷ ' + res.years + ')');

    /* bars */
    renderBars('taxBars', [
      { key: 'isa', label: 'ISA 세금', value: res.isaTax, cls: ' is-isa', strong: res.isaTax >= res.genTax && res.isaTax > 0 },
      { key: 'general', label: '일반계좌 세금', value: res.genTax, cls: ' is-gen', strong: res.genTax > res.isaTax }
    ]);
    renderBars('netBars', [
      { key: 'isa-net', label: 'ISA 세후', value: res.isaNetAfter, cls: ' is-net', strong: res.isaNetAfter >= res.genNetAfter },
      { key: 'general-net', label: '일반계좌 세후', value: res.genNetAfter, cls: ' is-net', strong: false }
    ]);

    /* ledger */
    setText('isaGain', fmtWon(res.gain));
    setText('isaLoss', res.loss > 0 ? ('-' + fmtWon(res.loss)) : '0원');
    setText('isaNet', fmtWon(res.net));
    setText('isaExempt', fmtWon(res.exemptUsed));
    setText('isaTaxable', fmtWon(res.taxable));
    setText('isaRateRow', '9.9%');
    setText('isaTax', fmtWon(res.isaTax));
    setText('isaNetAfter', fmtWon(res.isaNetAfter));
    setText('genGain', fmtWon(res.gain));
    setText('genLossNote', res.loss > 0 ? ('통산 없음 (손실 ' + fmtWon(res.loss) + ' 반영 안 됨)') : '손실 통산 없음');
    setText('genTax', fmtWon(res.genTax));
    setText('genNetAfter', fmtWon(res.genNetAfter));
    setText('genNote', res.loss > 0
      ? '손실 ' + fmtWon(res.loss) + '은 일반계좌에서 통산되지 않아 이익 전액에 15.4%가 붙어요.'
      : '일반계좌는 손실을 통산하지 않고 이익 전액에 15.4%를 매겨요.');

    var eff = $('#effectiveNote');
    if (eff) {
      if (res.gain <= 0) eff.textContent = '이익을 입력하면 실효세율(이익 대비)을 비교해 드려요.';
      else eff.textContent = '실효세율(이익 대비): ISA ' + pctStr(res.effIsa) + ' · 일반계좌 ' + pctStr(res.effGen)
        + ' — ISA가 ' + fmtWon(res.saveAmt) + ' 덜 내요.';
    }

    /* rollover simulator */
    setText('creditCap', fmtWon(res.cap));
    setText('creditCapNote', res.rollover <= 0
      ? '전환금액의 10%, 최대 300만원'
      : (res.capped ? '300만원 한도 적용 (전환금액의 10% = ' + fmtWon(res.rawCap) + ')' : '전환금액의 10% 그대로 적용'));
    setText('creditValue', fmtWon(res.credit));
    setText('creditRateNote', '한도 ' + fmtWon(res.cap) + ' × ' + res.creditRate + '%');
    setText('creditNote', res.rollover <= 0
      ? '전환할 금액을 입력하면 추가 세액공제를 계산해 드려요.'
      : (res.capped
        ? '전환금액 ' + fmtWon(res.rollover) + '의 10%(' + fmtWon(res.rawCap) + ')가 300만원을 넘어 한도는 300만원이에요. 세액공제율 ' + res.creditRate + '% 적용 → ' + fmtWon(res.credit) + '.'
        : '전환금액 ' + fmtWon(res.rollover) + '의 10% = ' + fmtWon(res.cap) + ' × 세액공제율 ' + res.creditRate + '% → ' + fmtWon(res.credit) + '.'));
    setText('totalBenefit', fmtWon(res.totalBenefit));

    syncSegs();
    save();
  }

  /* ---------- copy summary ---------- */
  function summary() {
    var res = calcCore(state);
    var typeTxt = res.type === 'low' ? '서민형·농어민형(비과세 400만원)' : '일반형(비과세 200만원)';
    var lines = ['[ISA절세노트] ISA vs 일반계좌 절세 비교 (기준 확인일 ' + POLICY.verified + ')'];
    lines.push(typeTxt + ' · ' + res.years + '년 보유');
    lines.push('과세 대상 이익 ' + fmtWon(res.gain) + ' · 손실 ' + fmtWon(res.loss) + ' → 손익통산 순이익 ' + fmtWon(res.net));
    lines.push('ISA 세금 ' + fmtWon(res.isaTax) + ' / 일반계좌 세금 ' + fmtWon(res.genTax) + ' → 절세액 ' + fmtWon(res.saveAmt) + ' (연평균 ' + fmtWon(res.saveAnnual) + ')');
    lines.push('세후 수령액: ISA ' + fmtWon(res.isaNetAfter) + ' / 일반계좌 ' + fmtWon(res.genNetAfter));
    lines.push('연금계좌 전환 ' + fmtWon(res.rollover) + ' → 추가 세액공제 한도 ' + fmtWon(res.cap) + ' × ' + res.creditRate + '% = ' + fmtWon(res.credit));
    lines.push('ISA 절세 + 전환 세액공제 = ' + fmtWon(res.totalBenefit));
    lines.push('참고용 모의계산입니다. 세무·투자 자문 아님 — 가입 전 금융회사·국세청 안내를 확인하세요.');
    return lines.join('\n');
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { toast('결과를 복사했어요.'); }, function () { fallbackCopy(text); });
    }
    fallbackCopy(text);
  }
  function fallbackCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.left = '-9999px';
      document.body.appendChild(ta); ta.select();
      document.execCommand('copy'); document.body.removeChild(ta);
      toast('결과를 복사했어요.');
    } catch (e) { toast('복사에 실패했어요. 직접 선택해 복사해 주세요.'); }
  }
  var toastTimer = null;
  function toast(msg) {
    var el = $('#toast');
    if (!el) return;
    el.textContent = msg; el.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 2200);
  }

  /* ---------- banner slots (config-driven) ---------- */
  function renderSlots() {
    var kit = CFG.paidKit || {};
    var kitSlot = document.getElementById('paid-kit-slot');
    if (kitSlot) {
      if (kit.enabled && kit.url) {
        kitSlot.hidden = false;
        kitSlot.setAttribute('data-slot-state', 'active');
        kitSlot.innerHTML =
          '<aside class="promo-card promo-kit" id="paid-kit-card" aria-label="' + esc(kit.title || '연결 배너') + '">' +
            '<div class="promo-body">' +
              '<span class="promo-badge">' + esc(kit.badge || '추천') + '</span>' +
              '<h3 class="promo-title">' + esc(kit.title || '') + '</h3>' +
              '<p class="promo-desc">' + esc(kit.description || '') + '</p>' +
              (kit.note ? '<p class="promo-note">' + esc(kit.note) + '</p>' : '') +
            '</div>' +
            '<div class="promo-action">' +
              '<a class="btn btn-primary" id="paid-kit-cta" href="' + esc(kit.url) + '" target="_blank" rel="' + esc(kit.rel || 'noopener') + '" data-goatcounter-click="banner:isa-tax-saving-calc:ai-income-finder">' + esc(kit.ctaLabel || '보러 가기') + '</a>' +
            '</div>' +
          '</aside>';
      } else {
        kitSlot.hidden = true; kitSlot.setAttribute('data-slot-state', 'off'); kitSlot.innerHTML = '';
      }
    }

    var cp = CFG.coupangBanner || {};
    var cpSlot = document.getElementById('coupang-banner-slot');
    if (cpSlot) {
      if (cp.enabled && cp.url) {
        cpSlot.hidden = false; cpSlot.setAttribute('data-slot-state', 'active');
        cpSlot.innerHTML =
          '<aside class="promo-card promo-coupang" id="coupang-banner" aria-label="' + esc(cp.title || '쿠팡 파트너스 배너') + '">' +
            (cp.imageUrl ? '<img class="promo-image" src="' + esc(cp.imageUrl) + '" alt="" loading="lazy">' : '') +
            '<div class="promo-body">' +
              '<span class="promo-badge">' + esc(cp.badge || '쿠팡 파트너스') + '</span>' +
              '<h3 class="promo-title">' + esc(cp.title || '') + '</h3>' +
              '<p class="promo-desc">' + esc(cp.description || '') + '</p>' +
              '<p class="promo-disclosure" id="coupang-disclosure">' + esc(cp.disclosure || '') + '</p>' +
            '</div>' +
            '<div class="promo-action"><a class="btn btn-primary" id="coupang-cta" href="' + esc(cp.url) + '" target="_blank" rel="noopener sponsored" data-goatcounter-click="coupang:isa-tax-saving-calc-bottom">' + esc(cp.ctaLabel || '보러 가기') + '</a></div>' +
          '</aside>';
      } else {
        cpSlot.hidden = true; cpSlot.setAttribute('data-slot-state', 'off'); cpSlot.innerHTML = '';
      }
    }

    var cm = CFG.coupangMidBanner || {};
    var cmSlot = document.getElementById('coupang-mid-slot');
    if (cmSlot) {
      if (cm.enabled && cm.url) {
        cmSlot.hidden = false; cmSlot.setAttribute('data-slot-state', 'active');
        cmSlot.innerHTML =
          '<a class="tip-pick" id="coupang-mid-card" href="' + esc(cm.url) + '" target="_blank" rel="noopener sponsored" data-goatcounter-click="coupang:isa-tax-saving-calc-mid">' +
            (cm.kicker ? '<span class="tip-pick-kicker">' + esc(cm.kicker) + '</span>' : '') +
            '<span class="tip-pick-title">' + esc(cm.title || '') + '</span>' +
            '<span class="tip-pick-desc">' + esc(cm.description) + '</span>' +
            '<span class="tip-pick-more" id="coupang-mid-cta">' + esc(cm.ctaLabel || '자세히 보기') + ' <span aria-hidden="true">→</span></span>' +
            '<span class="tip-pick-foot"><span class="tip-pick-partner">쿠팡 파트너스</span><span id="coupang-mid-disclosure">' + esc(cm.disclosure || '') + '</span></span>' +
          '</a>';
      } else {
        cmSlot.hidden = true; cmSlot.setAttribute('data-slot-state', 'off'); cmSlot.innerHTML = '';
      }
    }
  }

  /* ---------- init ---------- */
  function syncInputs() {
    var g = $('#gain'); if (g) g.value = state.gainMan;
    var l = $('#loss'); if (l) l.value = state.lossMan;
    var r = $('#rollover'); if (r) r.value = state.rolloverMan;
  }

  function init() {
    if (!$('#headline')) return;
    renderSlots();
    syncInputs();

    var g = $('#gain'), l = $('#loss'), r = $('#rollover');
    if (g) g.addEventListener('input', function () { state.gainMan = num(g.value, 0); render(); });
    if (l) l.addEventListener('input', function () { state.lossMan = num(l.value, 0); render(); });
    if (r) r.addEventListener('input', function () { state.rolloverMan = num(r.value, 0); render(); });

    $all('#typeSeg button').forEach(function (b) {
      b.addEventListener('click', function () { state.type = b.getAttribute('data-type') === 'low' ? 'low' : 'general'; render(); });
    });
    $all('#yearsSeg button').forEach(function (b) {
      b.addEventListener('click', function () { state.years = Number(b.getAttribute('data-years')) || 3; render(); });
    });
    $all('#bandSeg button').forEach(function (b) {
      b.addEventListener('click', function () { state.band = b.getAttribute('data-band') === 'high' ? 'high' : 'low'; render(); });
    });
    $all('.chip-btn[data-fill]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var el = $(btn.getAttribute('data-target'));
        if (!el) return;
        el.value = btn.getAttribute('data-fill');
        if (el.id === 'gain') state.gainMan = num(el.value, 0);
        else if (el.id === 'rollover') state.rolloverMan = num(el.value, 0);
        else if (el.id === 'loss') state.lossMan = num(el.value, 0);
        render();
      });
    });

    var copyBtn = $('#copyBtn');
    if (copyBtn) copyBtn.addEventListener('click', function () { copyText(summary()); });

    var resetBtn = $('#resetBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        state = clone(DEFAULT_STATE);
        syncInputs();
        render();
        toast('기본값으로 되돌렸어요.');
      });
    }

    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  /* public API for tests / debugging (no network) */
  window.IsaNotebook = {
    POLICY: POLICY,
    STORAGE_KEY: STORAGE_KEY,
    calc: calcCore,
    fmtWon: fmtWon
  };
})();
