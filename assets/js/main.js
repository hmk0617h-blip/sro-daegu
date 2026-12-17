/* 에스로난방 대구·경북 — 공통 동작 (모든 페이지에서 사용, 없는 요소는 건너뜀) */
(() => {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TEL = '053-384-2255';

  /* ---------- 머리글: 스크롤하면 흰 배경, 내려갈 때 숨김 ---------- */
  const header = $('.site-header');
  const top = $('.hero') || $('.page-hero');
  const mobileBar = $('.mobile-bar');
  let lastY = window.scrollY;
  const onScroll = () => {
    const y = window.scrollY;
    const topH = top ? top.getBoundingClientRect().height - 80 : 200; // 큰 모니터 배율이 있어도 스크롤 값과 같은 단위
    header.classList.toggle('is-scrolled', y > 24);
    header.classList.toggle('is-hidden', y > lastY && y > topH && !document.body.classList.contains('menu-open'));
    if (mobileBar) mobileBar.classList.toggle('is-visible', y > topH * 0.5);
    lastY = y;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 모바일 메뉴 ---------- */
  const menuBtn = $('.menu-btn');
  const mobileMenu = $('#mobileMenu');
  const setMenu = (open) => {
    document.body.classList.toggle('menu-open', open);
    mobileMenu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  };
  menuBtn.addEventListener('click', () => setMenu(mobileMenu.hidden));
  $$('a', mobileMenu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !mobileMenu.hidden) setMenu(false); });

  /* ---------- 스크롤 등장 효과 ---------- */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-in'));
  }

  /* ---------- 하위 메뉴: 보고 있는 구역 표시 ---------- */
  const subLinks = $$('.subnav a');
  const subTargets = subLinks.map((a) => document.getElementById(a.hash.slice(1))).filter(Boolean);
  if (subTargets.length && 'IntersectionObserver' in window) {
    const subIO = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) subLinks.forEach((a) => a.classList.toggle('is-current', a.hash === '#' + en.target.id));
    }), { rootMargin: '-40% 0px -55% 0px' });
    subTargets.forEach((s) => subIO.observe(s));
  }

  /* ---------- 바닥 구조 입체도 ---------- */
  const iso = $('#iso');
  if (iso) {
    const layerBtns = $$('.layer-btn');
    const layers = $$('.layer', iso);
    let pinned = null;
    const showDesc = (idx) => layerBtns.forEach((b) => {
      const on = b.dataset.layer === idx;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
    const highlight = (idx) => {
      layers.forEach((l) => l.classList.toggle('is-active', l.dataset.layer === idx));
      iso.classList.toggle('has-active', idx !== null);
    };
    const preview = (idx) => { showDesc(idx); highlight(idx); };
    const restore = () => { if (pinned !== null) preview(pinned); else highlight(null); };
    const toggle = (idx) => { pinned = pinned === idx ? null : idx; showDesc(idx); highlight(pinned); };
    layerBtns.forEach((b) => {
      b.setAttribute('role', 'tab');
      b.addEventListener('mouseenter', () => preview(b.dataset.layer));
      b.addEventListener('focus', () => preview(b.dataset.layer));
      b.addEventListener('click', () => toggle(b.dataset.layer));
    });
    const list = $('.layer-list');
    if (list) list.addEventListener('mouseleave', restore);
    layers.forEach((l) => {
      l.addEventListener('mouseenter', () => preview(l.dataset.layer));
      l.addEventListener('mouseleave', restore);
      l.addEventListener('click', () => toggle(l.dataset.layer));
    });
    if ('IntersectionObserver' in window) {
      const isoIO = new IntersectionObserver((entries) => entries.forEach((en) => {
        if (en.isIntersecting) { setTimeout(() => iso.classList.add('is-exploded'), reduceMotion ? 0 : 250); isoIO.disconnect(); }
      }), { threshold: 0.35 });
      isoIO.observe(iso);
    } else { iso.classList.add('is-exploded'); }
    showDesc('5');
  }

  /* ---------- 제품 탭 (주소 끝 #p-elec 처럼 들어오면 해당 탭 열기) ---------- */
  const tabs = $$('.tabs .tab');
  if (tabs.length) {
    const selectTab = (tab, focus = false) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.getAttribute('aria-controls'));
        panel.hidden = !on;
        panel.classList.toggle('is-active', on);
      });
      if (focus) tab.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => selectTab(t));
      t.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') selectTab(tabs[(i + 1) % tabs.length], true);
        if (e.key === 'ArrowLeft') selectTab(tabs[(i - 1 + tabs.length) % tabs.length], true);
      });
    });
    const openFromHash = () => {
      const t = tabs.find((x) => '#' + x.getAttribute('aria-controls') === location.hash);
      if (!t) return;
      selectTab(t);
      const box = $('#lineup');
      if (box) setTimeout(() => box.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' }), 60);
    };
    openFromHash();
    window.addEventListener('hashchange', openFromHash);
  }

  /* ---------- 시공 단계 가로 넘기기 ---------- */
  const track = $('#stepsTrack');
  if (track) {
    const navBtns = $$('[data-scroll]');
    const stepW = () => { const s = $('.step', track); return s ? s.offsetWidth + 20 : 360; };
    navBtns.forEach((b) => b.addEventListener('click', () => track.scrollBy({ left: Number(b.dataset.scroll) * stepW(), behavior: reduceMotion ? 'auto' : 'smooth' })));
    const updateNav = () => {
      if (navBtns.length < 2) return;
      const max = track.scrollWidth - track.clientWidth - 4;
      navBtns[0].disabled = track.scrollLeft <= 4;
      navBtns[1].disabled = track.scrollLeft >= max;
    };
    track.addEventListener('scroll', updateNav, { passive: true });
    window.addEventListener('resize', updateNav);
    updateNav();
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); track.scrollBy({ left: stepW(), behavior: 'smooth' }); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); track.scrollBy({ left: -stepW(), behavior: 'smooth' }); }
    });
  }

  /* ---------- 시공사례 분류 ---------- */
  const filterBtns = $$('.filter .chip-btn');
  if (filterBtns.length) {
    const items = $$('.gcard, .case');
    filterBtns.forEach((b) => b.addEventListener('click', () => {
      const f = b.dataset.filter;
      filterBtns.forEach((x) => { x.classList.toggle('is-active', x === b); x.setAttribute('aria-pressed', String(x === b)); });
      items.forEach((c) => {
        const show = f === 'all' || c.dataset.cat === f || (f === 'video' && c.dataset.hasvideo === '1');
        c.classList.toggle('is-hidden', !show);
      });
    }));
  }

  /* ---------- 영상 창 ---------- */
  const modal = $('#videoModal');
  const modalVideo = modal && $('.modal-video', modal);
  let lastFocus = null;
  const openVideo = (id, title) => {
    lastFocus = document.activeElement;
    const frame = document.createElement('iframe');
    frame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0&playsinline=1`;
    frame.title = title || '영상';
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    modalVideo.replaceChildren(frame);
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    $('.modal-close', modal).focus();
  };
  const closeVideo = () => {
    modal.hidden = true;
    modalVideo.replaceChildren();
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  };
  if (modal) {
    $$('[data-video]').forEach((el) => el.addEventListener('click', (e) => { e.preventDefault(); openVideo(el.dataset.video, el.dataset.title); }));
    $$('[data-close]', modal).forEach((el) => el.addEventListener('click', closeVideo));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) closeVideo(); });
  }

  /* ---------- 사진 크게 보기 ---------- */
  const lb = $('#lightbox');
  if (lb) {
    const lbImg = $('img', lb);
    const lbCap = $('figcaption', lb);
    let group = [];
    let idx = 0;
    let lbFocus = null;
    const show = (i) => {
      idx = (i + group.length) % group.length;
      const it = group[idx];
      lbImg.src = it.src;
      lbImg.alt = it.alt;
      lbCap.textContent = it.cap;
      $$('.lb-nav', lb).forEach((b) => { b.hidden = group.length < 2; });
    };
    const close = () => { lb.hidden = true; lbImg.removeAttribute('src'); document.body.style.overflow = ''; if (lbFocus) lbFocus.focus(); };
    $$('[data-lightbox]').forEach((a) => a.addEventListener('click', (e) => {
      e.preventDefault();
      lbFocus = a;
      const alt = (a.querySelector('img') || {}).alt || '';
      const cap = a.dataset.caption || '';
      let start = 0;
      if (a.dataset.photos) {
        /* 한 사례의 여러 장 사진을 넘겨 보기 */
        const list = a.dataset.photos.split(',');
        group = list.map((src, n) => ({ src, alt, cap: `${cap}  (${n + 1}/${list.length})` }));
      } else {
        const els = $$(`[data-lightbox="${a.dataset.lightbox}"]`).filter((x) => !x.classList.contains('is-hidden') && !x.dataset.photos);
        group = els.map((x) => ({ src: x.getAttribute('href'), alt: (x.querySelector('img') || {}).alt || '', cap: x.dataset.caption || '' }));
        start = els.indexOf(a);
      }
      show(start);
      lb.hidden = false;
      document.body.style.overflow = 'hidden';
      $('.modal-close', lb).focus();
    }));
    $$('[data-lb-close]', lb).forEach((b) => b.addEventListener('click', close));
    $$('[data-lb-step]', lb).forEach((b) => b.addEventListener('click', () => show(idx + Number(b.dataset.lbStep))));
    document.addEventListener('keydown', (e) => {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') show(idx + 1);
      if (e.key === 'ArrowLeft') show(idx - 1);
    });
  }

  /* ---------- 시공 지역 → 해당 사례(사진·영상) 바로 열기 ---------- */
  const goCase = () => {
    const m = /^#(c-[\w-]+)$/.exec(location.hash);
    const card = m && document.getElementById(m[1]);
    if (!card || !card.classList.contains('gcard')) return;
    const all = $('.filter .chip-btn[data-filter="all"]');
    if (card.classList.contains('is-hidden') && all) all.click();
    card.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    card.classList.add('is-flash');
    setTimeout(() => card.classList.remove('is-flash'), 2200);
    setTimeout(() => card.click(), reduceMotion ? 0 : 700);
  };
  window.addEventListener('hashchange', goCase);
  if (document.readyState === 'complete') goCase(); else window.addEventListener('load', goCase);

  /* ---------- 자주 묻는 질문: 하나씩만 열기 ---------- */
  const faqs = $$('.faq-list details');
  faqs.forEach((d) => d.addEventListener('toggle', () => { if (d.open) faqs.forEach((o) => { if (o !== d) o.open = false; }); }));

  /* ---------- 가격 계산기 (assets/js/prices.js 의 SRO_PRICES 로 그림) ---------- */
  const priceApp = $('#priceApp');
  const P = window.SRO_PRICES;
  if (priceApp && P && Array.isArray(P.products) && P.products.length) renderCalc(priceApp, P);

  function won(n) { return Math.round(n).toLocaleString('ko-KR') + '원'; }

  function renderCalc(root, data) {
    const ship = data.shipping || {};
    root.innerHTML = `
      <div class="calc">
        <form class="calc-form" onsubmit="return false">
          <div class="calc-step"><span>1. 제품</span><div class="calc-opts" data-k="product"></div></div>
          <div class="calc-step" data-wrap="option"><span>2. 옵션</span><div class="calc-opts" data-k="option"></div></div>
          <div class="calc-step"><span>3. 수량</span>
            <div class="qty"><button type="button" data-q="-1" aria-label="수량 줄이기">−</button><input type="number" min="1" value="1" inputmode="numeric" aria-label="수량"><button type="button" data-q="1" aria-label="수량 늘리기">+</button></div>
          </div>
          <div class="calc-step"><span>4. 배송지</span><div class="calc-opts" data-k="area"></div></div>
        </form>
        <div class="calc-sum" aria-live="polite">
          <h3>예상 금액</h3>
          <dl class="calc-lines"></dl>
          <div class="calc-total"><span>합계</span><b></b></div>
          <p class="calc-note"></p>
          <div class="calc-actions">
            ${data.storeUrl ? `<a class="btn btn-ember btn-block" href="${data.storeUrl}" target="_blank" rel="noopener">스마트스토어에서 주문</a>` : ''}
            <a class="btn btn-glass btn-block" href="tel:0533842255">전화 주문 · 상담 ${TEL}</a>
          </div>
        </div>
      </div>`;
    const state = { p: 0, o: 0, area: 'normal' };
    const qty = $('.qty input', root);
    const areas = [['normal', '일반 지역', 0], ['jeju', '제주', ship.jeju || 0], ['remote', '도서·산간', ship.remote || 0]].filter((a, i) => i === 0 || a[2]);

    const radios = (key, list, cur) => list.map((it, i) => `
      <label class="calc-opt"><input type="radio" name="${key}" value="${i}" ${i === cur ? 'checked' : ''}>
        <span>${it.label}${it.sub ? `<small>${it.sub}</small>` : ''}</span></label>`).join('');

    const draw = () => {
      const prod = data.products[state.p];
      $('[data-k="product"]', root).innerHTML = radios('product', data.products.map((x) => ({ label: x.name, sub: won(x.price) + (x.unit ? ' / ' + x.unit : '') })), state.p);
      const opts = prod.options || [];
      $('[data-wrap="option"]', root).hidden = !opts.length;
      $('[data-k="option"]', root).innerHTML = radios('option', opts.map((o) => ({ label: o.label, sub: o.add ? (o.add > 0 ? '+' : '') + won(o.add) : '추가금 없음' })), state.o);
      $('[data-k="area"]', root).innerHTML = radios('area', areas.map((a) => ({ label: a[1], sub: a[2] ? '+' + won(a[2]) : '' })), areas.findIndex((a) => a[0] === state.area));
      calc();
    };
    const calc = () => {
      const prod = data.products[state.p];
      const opt = (prod.options || [])[state.o];
      const q = Math.max(1, parseInt(qty.value, 10) || 1);
      const unit = prod.price + (opt ? opt.add || 0 : 0);
      const goods = unit * q;
      let fee = ship.base || 0;
      if (ship.freeOver && goods >= ship.freeOver) fee = 0;
      if (ship.perQty) fee = (ship.base || 0) * Math.ceil(q / ship.perQty);
      const extra = (areas.find((a) => a[0] === state.area) || [0, 0, 0])[2];
      const lines = [
        ['상품 금액', `${won(unit)} × ${q}`],
        ['배송비', fee ? won(fee) : '무료'],
      ];
      if (extra) lines.push(['추가 배송비', won(extra)]);
      $('.calc-lines', root).innerHTML = lines.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
      $('.calc-total b', root).textContent = won(goods + fee + extra);
      const notes = [];
      if (ship.freeOver) notes.push(`${won(ship.freeOver)} 이상 구매 시 기본 배송비 무료`);
      if (ship.note) notes.push(ship.note);
      notes.push('실제 결제 금액은 스마트스토어 기준이며, 시공비는 포함되지 않습니다.');
      $('.calc-note', root).textContent = notes.join(' · ');
    };
    root.addEventListener('change', (e) => {
      const t = e.target;
      if (t.name === 'product') { state.p = Number(t.value); state.o = 0; draw(); }
      else if (t.name === 'option') { state.o = Number(t.value); calc(); }
      else if (t.name === 'area') { state.area = areas[Number(t.value)][0]; calc(); }
    });
    qty.addEventListener('input', calc);
    $$('[data-q]', root).forEach((b) => b.addEventListener('click', () => { qty.value = Math.max(1, (parseInt(qty.value, 10) || 1) + Number(b.dataset.q)); calc(); }));
    draw();
  }

  /* ---------- 상담 신청서 ---------- */
  const form = $('#inquiryForm');
  if (!form) return;

  const formTabs = $$('.form-tab');
  const typeInput = $('input[name="type"]', form);
  const errorBox = $('.form-error', form);
  const done = $('.form-done');
  const submitBtn = $('button[type="submit"]', form);
  const submitLabel = $('.btn-label', submitBtn);
  const phone = $('input[name="phone"]', form);
  let sending = false;

  const setFormType = (type) => {
    typeInput.value = type;
    formTabs.forEach((t) => { const on = t.dataset.type === type; t.classList.toggle('is-active', on); t.setAttribute('aria-selected', String(on)); });
    $$('.only-partner', form).forEach((el) => { el.hidden = type !== 'partner'; });
    $$('.only-customer', form).forEach((el) => { el.hidden = type !== 'customer'; });
    $('input[name="company"]', form).required = type === 'partner';
    $('textarea[name="message"]', form).placeholder = type === 'partner'
      ? '희망 지역, 현재 사업 분야(인테리어·설비 등), 궁금한 점을 적어 주세요.'
      : '현장 상황이나 궁금한 점을 자유롭게 적어 주세요.';
  };
  formTabs.forEach((t) => t.addEventListener('click', () => setFormType(t.dataset.type)));
  $$('[data-form]').forEach((el) => el.addEventListener('click', () => setFormType(el.dataset.form)));
  setFormType(new URLSearchParams(location.search).get('type') === 'partner' ? 'partner' : 'customer');

  phone.addEventListener('input', () => {
    const d = phone.value.replace(/\D/g, '').slice(0, 11);
    let out = d;
    if (d.startsWith('02')) {
      out = d.length > 9 ? `${d.slice(0, 2)}-${d.slice(2, 6)}-${d.slice(6)}` : d.length > 5 ? `${d.slice(0, 2)}-${d.slice(2, 5)}-${d.slice(5)}` : d.length > 2 ? `${d.slice(0, 2)}-${d.slice(2)}` : d;
    } else if (d.length > 7) {
      out = d.length === 11 ? `${d.slice(0, 3)}-${d.slice(3, 7)}-${d.slice(7)}` : `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}`;
    } else if (d.length > 3) {
      out = `${d.slice(0, 3)}-${d.slice(3)}`;
    }
    phone.value = out;
  });

  /* 전송이 안 될 때 보여 줄 다른 방법 (전화 · 메일 앱 · 내용 복사) */
  const fallback = document.createElement('div');
  fallback.className = 'form-fallback';
  fallback.hidden = true;
  fallback.innerHTML = `
    <p><b>적어 주신 내용은 그대로 남아 있습니다.</b> 아래 방법으로도 바로 접수하실 수 있습니다.</p>
    <div class="fallback-actions">
      <a class="btn btn-sm btn-ember" href="tel:0533842255"><svg class="ic"><use href="#i-phone"/></svg>전화 상담 ${TEL}</a>
      <a class="btn btn-sm btn-ghost-dark" data-fb="mail" href="#">메일 앱으로 보내기</a>
      <button class="btn btn-sm btn-ghost-dark" type="button" data-fb="copy">내용 복사하기</button>
    </div>
    <p class="fallback-note" hidden></p>
    <p class="fallback-code"></p>`;
  errorBox.after(fallback);
  const fbNote = $('.fallback-note', fallback);
  let lastText = '';

  const summary = (d) => {
    const partner = d.type === 'partner';
    const rows = [['문의 유형', partner ? '대리점·협력 문의' : '시공 상담'], ['이름', d.name], ['연락처', d.phone]];
    if (partner) rows.push(['상호명', d.company], ['희망 형태', d.partnerType]);
    else rows.push(['건물 유형', d.building], ['난방 방식', d.method], ['시공 면적(평)', d.area]);
    rows.push(['지역', d.region], ['문의 내용', d.message]);
    return rows.map(([k, v]) => `${k}: ${String(v || '').trim() || '-'}`).join('\n');
  };
  const showFallback = (d, err) => {
    lastText = summary(d);
    const subject = `[홈페이지 ${d.type === 'partner' ? '대리점 문의' : '시공 상담'}] ${d.name} / ${d.region}`;
    $('[data-fb="mail"]', fallback).href = `mailto:${INQUIRY_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lastText + '\n')}`;
    $('.fallback-code', fallback).textContent = `오류 내용: ${err.reason || '알 수 없음'}`;
    fbNote.hidden = true;
    fallback.hidden = false;
  };
  $('[data-fb="copy"]', fallback).addEventListener('click', async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(lastText); ok = true; } catch (_) {
      const ta = document.createElement('textarea');
      ta.value = lastText; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { ok = document.execCommand('copy'); } catch (__) { ok = false; }
      ta.remove();
    }
    fbNote.textContent = ok
      ? `복사했습니다. 메일(${INQUIRY_EMAIL})이나 메신저에 붙여 넣어 보내 주세요.`
      : `복사가 되지 않았습니다. ${TEL}로 전화 주시면 바로 접수해 드립니다.`;
    fbNote.hidden = false;
  });

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (sending) return;
    $$('.is-invalid', form).forEach((el) => el.classList.remove('is-invalid'));
    const required = $$('[required]', form).filter((el) => !el.closest('[hidden]'));
    const missing = required.filter((el) => (el.type === 'checkbox' ? !el.checked : !el.value.trim()));
    const phoneOk = /^0\d{1,2}-?\d{3,4}-?\d{4}$/.test(phone.value.trim());
    if (missing.length || !phoneOk) {
      missing.forEach((el) => { if (el.type !== 'checkbox') el.classList.add('is-invalid'); });
      if (!phoneOk && !missing.includes(phone)) phone.classList.add('is-invalid');
      errorBox.textContent = missing.some((el) => el.type !== 'checkbox') ? '필수 항목(*)을 입력해 주세요.'
        : !phoneOk ? '연락처를 올바르게 입력해 주세요. (예: 010-1234-5678)'
        : '개인정보 수집 및 이용에 동의해 주세요.';
      errorBox.hidden = false;
      fallback.hidden = true;
      const first = missing.find((el) => el.type !== 'checkbox') || (!phoneOk ? phone : null);
      if (first) first.focus();
      return;
    }
    errorBox.hidden = true;
    fallback.hidden = true;

    const data = Object.fromEntries(new FormData(form).entries());
    sending = true;
    submitBtn.disabled = true;
    submitLabel.textContent = '보내는 중…';
    try {
      if (!data._honey) { // 스팸 봇이 숨은 칸을 채우면 보내지 않음
        // 순서대로 시도하고 하나라도 성공하면 접수 완료 (방문자가 너무 오래 기다리지 않게 최대 약 35초)
        // - Web3Forms 키가 있으면: Web3Forms → 안 되면 FormSubmit
        // - 키가 없으면: FormSubmit → 일시적인 문제면 한 번 더
        const steps = WEB3FORMS_KEY ? [[sendWeb3, 15000], [sendFormSubmit, 15000]] : [[sendFormSubmit, 15000], [sendFormSubmit, 18000]];
        const errors = [];
        let ok = false;
        for (let i = 0; i < steps.length && !ok; i++) {
          const [send, ms] = steps[i];
          if (i) {
            const prev = errors[errors.length - 1];
            if (!prev.retry && steps[i - 1][0] === send) break; // 같은 곳에 다시 보내도 소용없는 오류
            submitLabel.textContent = `다시 보내는 중… (${i + 1}/${steps.length})`;
            await wait(800);
          }
          try { await send(data, ms); ok = true; } catch (err) {
            errors.push(err);
            console.warn('[상담 신청] 전송 실패', i + 1, err.reason, err.message);
          }
        }
        if (!ok) {
          const seen = [...new Set(errors.map((x) => x.reason))];
          throw Object.assign(new Error('전송 실패'), { reason: seen.join(' / ') });
        }
      }
      form.hidden = true;
      $('.form-tabs').hidden = true;
      done.hidden = false;
      done.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    } catch (err) {
      errorBox.textContent = '죄송합니다. 지금 온라인 접수가 원활하지 않아 전송되지 않았습니다.';
      errorBox.hidden = false;
      showFallback(data, err || {});
      errorBox.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    } finally {
      sending = false;
      submitBtn.disabled = false;
      submitLabel.textContent = '상담 신청하기';
    }
  });

  $('#formReset').addEventListener('click', () => {
    form.reset();
    setFormType(typeInput.value || 'customer');
    form.hidden = false;
    $('.form-tabs').hidden = false;
    done.hidden = true;
  });

  /*
   * 상담 신청 → 이메일 발송
   * 1) Web3Forms (https://web3forms.com) — WEB3FORMS_KEY 에 sro2255@naver.com 으로 받은 키를 넣으면 사용.
   *    이 키는 원래 웹페이지에 넣어 쓰도록 만든 공개용 키라 페이지 소스에 보여도 괜찮습니다.
   * 2) FormSubmit (https://formsubmit.co) — 1)이 안 될 때 예비로 사용. 처음 한 번은 sro2255@naver.com 으로 온
   *    "Activate Form" 메일의 버튼을 눌러야 전달됩니다. 한글 항목 이름은 서버 오류가 나서 영문으로 보냅니다.
   * 끝내 안 보내지면 신청서 아래에 전화·메일 앱·내용 복사 방법을 보여 줍니다 (적은 내용은 지워지지 않음).
   */
  const INQUIRY_EMAIL = 'sro2255@naver.com';
  const WEB3FORMS_KEY = 'c22fe757-6e65-4498-b86d-02d9da836524';

  const clean = (v) => String(v || '-').replace(/[\u0000-\u001f]/g, ' ').trim() || '-';
  // [메일에 보일 한글 이름, FormSubmit용 영문 이름, 값]
  const inquiryRows = (d) => {
    const partner = d.type === 'partner';
    const rows = [
      ['문의 유형', 'Type', partner ? '대리점·협력 문의' : '시공 상담'],
      ['이름', 'Name', clean(d.name)],
      ['연락처', 'Phone', clean(d.phone)],
      ['지역', 'Region', clean(d.region)],
    ];
    if (partner) rows.push(['상호명', 'Company', clean(d.company)], ['희망 형태', 'Partner_Type', clean(d.partnerType)]);
    else rows.push(['건물 유형', 'Building', clean(d.building)], ['난방 방식', 'Heating', clean(d.method)], ['시공 면적(평)', 'Area_Pyeong', clean(d.area)]);
    rows.push(['문의 내용', 'Message', clean(d.message)], ['개인정보 동의', 'Consent', '동의함']);
    return rows;
  };
  const inquirySubject = (d) => `[홈페이지 ${d.type === 'partner' ? '대리점 문의' : '시공 상담'}] ${clean(d.name)} / ${clean(d.region)}`;

  // 실패하면 err.reason(화면에 보이는 오류 내용)과 err.retry(다시 보내 볼 만한지)를 담아 던짐
  const fail = (reason, retry, message) => Object.assign(new Error(message || reason), { reason, retry });

  async function postJSON(name, url, body, timeoutMs) {
    if (navigator.onLine === false) throw fail('인터넷 연결 끊김', true);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    let res;
    try {
      res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(body),
        signal: ctrl.signal,
      });
    } catch (err) {
      throw err && err.name === 'AbortError' ? fail(`${name} 응답 없음`, true) : fail(`${name} 연결 실패`, true);
    } finally {
      clearTimeout(timer);
    }
    const json = await res.json().catch(() => ({}));
    return { res, json, msg: String(json.message || '') };
  }

  async function sendWeb3(d, timeoutMs) {
    const body = { access_key: WEB3FORMS_KEY, subject: inquirySubject(d), from_name: '에스로난방 홈페이지', botcheck: '' };
    inquiryRows(d).forEach(([ko, , v]) => { body[ko] = v; });
    const { res, json, msg } = await postJSON('Web3Forms', 'https://api.web3forms.com/submit', body, timeoutMs);
    if (res.ok && (json.success === true || String(json.success) === 'true')) return;
    throw fail(`Web3Forms 오류 ${res.status}${msg ? ` (${msg.slice(0, 50)})` : ''}`, res.status >= 500 || res.status === 429, msg);
  }

  async function sendFormSubmit(d, timeoutMs) {
    const body = { _subject: inquirySubject(d), _template: 'table', _captcha: 'false' };
    inquiryRows(d).forEach(([, en, v]) => { body[en] = v === '동의함' ? 'Y' : v; });
    const { res, json, msg } = await postJSON('FormSubmit', `https://formsubmit.co/ajax/${INQUIRY_EMAIL}`, body, timeoutMs);
    if (res.ok && String(json.success) === 'true') return;
    if (/activat/i.test(msg)) throw fail('FormSubmit 메일 받기 인증 전 (sro2255@naver.com 의 Activate Form 확인 필요)', false, msg);
    throw fail(`FormSubmit 오류 ${res.status}${msg ? ` (${msg.slice(0, 50)})` : ''}`, res.status >= 500 || res.status === 429, msg);
  }
})();
