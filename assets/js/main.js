/* 에스로 차콜온돌 — interactions */
(() => {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Header: scrolled state, hide on scroll down ---------- */
  const header = $('.site-header');
  const hero = $('.hero');
  const mobileBar = $('.mobile-bar');
  let lastY = window.scrollY;

  const onScroll = () => {
    const y = window.scrollY;
    const heroH = hero ? hero.offsetHeight - 80 : 200;
    header.classList.toggle('is-scrolled', y > 24);
    const goingDown = y > lastY && y > heroH;
    header.classList.toggle('is-hidden', goingDown && !document.body.classList.contains('menu-open'));
    if (mobileBar) mobileBar.classList.toggle('is-visible', y > heroH * 0.6);
    lastY = y;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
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

  /* ---------- Reveal on scroll ---------- */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-in'));
  }

  /* ---------- Active nav link ---------- */
  const navLinks = $$('.gnb a');
  const sections = navLinks.map((a) => $(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const navIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          navLinks.forEach((a) => a.classList.toggle('is-current', a.getAttribute('href') === '#' + en.target.id));
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => navIO.observe(s));
  }

  /* ---------- Structure layers ---------- */
  const iso = $('#iso');
  const layerBtns = $$('.layer-btn');
  const layers = $$('.layer', iso);
  let pinned = null;

  // 설명 펼침 (목록)
  const showDesc = (idx) => layerBtns.forEach((b) => {
    const on = b.dataset.layer === idx;
    b.classList.toggle('is-active', on);
    b.setAttribute('aria-selected', String(on));
  });
  // 구조도 강조 (null이면 전체 표시)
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
  $('.layer-list').addEventListener('mouseleave', restore);
  layers.forEach((l) => {
    l.addEventListener('mouseenter', () => preview(l.dataset.layer));
    l.addEventListener('mouseleave', restore);
    l.addEventListener('click', () => toggle(l.dataset.layer));
  });
  if ('IntersectionObserver' in window) {
    const isoIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          setTimeout(() => iso.classList.add('is-exploded'), reduceMotion ? 0 : 250);
          isoIO.disconnect();
        }
      });
    }, { threshold: 0.35 });
    isoIO.observe(iso);
  } else { iso.classList.add('is-exploded'); }
  // 첫 번째 층(마감재) 설명을 기본으로 노출
  showDesc('5');

  /* ---------- Product tabs ---------- */
  const tabs = $$('.tabs .tab');
  const selectTab = (tab, focus = false) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = $('#' + t.getAttribute('aria-controls'));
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

  /* ---------- Steps carousel ---------- */
  const track = $('#stepsTrack');
  const navBtns = $$('[data-scroll]');
  const stepW = () => { const s = $('.step', track); return s ? s.getBoundingClientRect().width + 20 : 360; };
  navBtns.forEach((b) => b.addEventListener('click', () => track.scrollBy({ left: Number(b.dataset.scroll) * stepW(), behavior: reduceMotion ? 'auto' : 'smooth' })));
  const updateNav = () => {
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

  /* ---------- Case filter ---------- */
  const filterBtns = $$('.filter .chip-btn');
  const cases = $$('.case');
  filterBtns.forEach((b) => b.addEventListener('click', () => {
    const f = b.dataset.filter;
    filterBtns.forEach((x) => { x.classList.toggle('is-active', x === b); x.setAttribute('aria-pressed', String(x === b)); });
    cases.forEach((c) => {
      const show = f === 'all' || c.dataset.cat === f;
      c.classList.toggle('is-hidden', !show);
      c.classList.toggle('case-tall', show && f === 'all' && c === cases[0]);
    });
  }));

  /* ---------- Video modal ---------- */
  const modal = $('#videoModal');
  const modalVideo = $('.modal-video', modal);
  let lastFocus = null;
  const openVideo = (id, title) => {
    lastFocus = document.activeElement;
    modalVideo.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0&playsinline=1" title="${title || '영상'}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen"></iframe>`;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    $('.modal-close', modal).focus();
  };
  const closeVideo = () => {
    modal.hidden = true;
    modalVideo.innerHTML = '';
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  };
  $$('[data-video]').forEach((el) => el.addEventListener('click', (e) => {
    e.preventDefault();
    openVideo(el.dataset.video, el.dataset.title);
  }));
  $$('[data-close]', modal).forEach((el) => el.addEventListener('click', closeVideo));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) closeVideo(); });

  /* ---------- FAQ: one open at a time ---------- */
  const faqs = $$('.faq-list details');
  faqs.forEach((d) => d.addEventListener('toggle', () => {
    if (d.open) faqs.forEach((o) => { if (o !== d) o.open = false; });
  }));

  /* ---------- Inquiry form ---------- */
  const form = $('#inquiryForm');
  const formTabs = $$('.form-tab');
  const typeInput = $('input[name="type"]', form);
  const errorBox = $('.form-error', form);
  const done = $('.form-done');

  const setFormType = (type) => {
    typeInput.value = type;
    formTabs.forEach((t) => {
      const on = t.dataset.type === type;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
    });
    $$('.only-partner', form).forEach((el) => { el.hidden = type !== 'partner'; });
    $$('.only-customer', form).forEach((el) => { el.hidden = type !== 'customer'; });
    $('input[name="company"]', form).required = type === 'partner';
    $('textarea[name="message"]', form).placeholder = type === 'partner'
      ? '희망 지역, 현재 사업 분야(인테리어·설비 등), 궁금한 점을 적어 주세요.'
      : '현장 상황이나 궁금한 점을 자유롭게 적어 주세요.';
  };
  formTabs.forEach((t) => t.addEventListener('click', () => setFormType(t.dataset.type)));
  // 다른 섹션의 버튼에서 폼 유형을 바로 선택
  $$('[data-form]').forEach((el) => el.addEventListener('click', () => setFormType(el.dataset.form)));
  setFormType('customer');

  // 전화번호 자동 하이픈
  const phone = $('input[name="phone"]', form);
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

  const submitBtn = $('button[type="submit"]', form);
  const submitLabel = $('.btn-label', submitBtn);
  let sending = false;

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
      const agreeMissing = missing.some((el) => el.name === 'agree');
      errorBox.textContent = missing.some((el) => el.type !== 'checkbox')
        ? '필수 항목(*)을 입력해 주세요.'
        : !phoneOk ? '연락처를 올바르게 입력해 주세요. (예: 010-1234-5678)'
        : agreeMissing ? '개인정보 수집 및 이용에 동의해 주세요.' : '입력 내용을 확인해 주세요.';
      errorBox.hidden = false;
      const first = missing.find((el) => el.type !== 'checkbox') || (!phoneOk ? phone : null);
      if (first) first.focus();
      return;
    }
    errorBox.hidden = true;

    const data = Object.fromEntries(new FormData(form).entries());
    sending = true;
    submitBtn.disabled = true;
    submitLabel.textContent = '보내는 중…';
    try {
      // 스팸 봇이 숨은 칸을 채운 경우: 보내지 않고 접수된 것처럼 처리
      if (!data._honey) await sendInquiry(data);
      form.hidden = true;
      $('.form-tabs').hidden = true;
      done.hidden = false;
      done.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    } catch (err) {
      errorBox.textContent = err && err.activation
        ? '메일 수신 설정(최초 1회 인증)이 아직 끝나지 않았습니다. 053-384-2255로 전화 주시면 바로 상담해 드립니다.'
        : '전송에 실패했습니다. 잠시 후 다시 시도하시거나 053-384-2255로 전화 주세요.';
      errorBox.hidden = false;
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
   * 상담 신청 → 이메일 발송 (FormSubmit, https://formsubmit.co)
   * - 신청이 들어오면 INQUIRY_EMAIL 주소로 메일이 갑니다.
   * - 맨 처음 한 번은 이 주소로 "Activate Form" 인증 메일이 오며, 링크를 눌러야 이후 신청이 전달됩니다.
   * - 인증 후 받는 무작위 별칭(예: 'a1b2c3d4e5...')으로 바꾸면 페이지 소스에 메일 주소가 드러나지 않습니다.
   */
  const INQUIRY_EMAIL = 'sro2255@naver.com';

  async function sendInquiry(data) {
    const partner = data.type === 'partner';
    const payload = {
      _subject: `[홈페이지 ${partner ? '대리점·협력 문의' : '시공 상담'}] ${data.name} / ${data.region}`,
      _template: 'table',
      _captcha: 'false',
      문의유형: partner ? '대리점 · 협력 문의' : '시공 상담',
      이름: data.name,
      연락처: data.phone,
      ...(partner
        ? { 상호명: data.company, 희망형태: data.partnerType }
        : { 건물유형: data.building, 난방방식: data.method, '시공면적(평)': data.area || '-' }),
      지역: data.region,
      문의내용: data.message || '-',
      개인정보동의: '동의함',
      접수시각: new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' }),
    };

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 15000);
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${INQUIRY_EMAIL}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
        signal: ctrl.signal,
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || String(json.success) !== 'true') {
        const err = new Error(json.message || '전송 실패');
        err.activation = /activat/i.test(json.message || '');
        throw err;
      }
    } finally {
      clearTimeout(timer);
    }
  }
})();
