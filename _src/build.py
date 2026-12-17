# -*- coding: utf-8 -*-
"""
에스로난방 대구·경북 홈페이지 — 페이지 조립 스크립트

_src/pages/*.html 의 본문에 공통 머리글(메뉴)·바닥글을 붙여
저장소 맨 위에 index.html, about.html ... 을 만듭니다.

    python _src/build.py

메뉴·연락처처럼 모든 페이지에 들어가는 내용은 이 파일에서 한 번만 고치면 됩니다.
"""
import hashlib
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGES = ROOT / "_src" / "pages"

TEL = "053-384-2255"
TEL_HREF = "tel:0533842255"

# (파일, 메뉴 이름, 영문, [(앵커, 하위 메뉴)])
NAV = [
    ("index", "홈", "Home", []),
    ("about", "회사소개", "About", [("greeting", "인사말"), ("info", "회사 정보"), ("visit", "전시장 오시는 길"), ("cert", "인증현황")]),
    ("products", "제품소개", "Products", [("what", "차콜온돌이란?"), ("structure", "바닥 구조"), ("lineup", "제품 라인업"), ("price", "가격 안내"), ("spaces", "적용 공간")]),
    ("install", "시공방법", "Installation", [("process", "시공 절차"), ("steps", "시공 7단계"), ("video", "설치 영상"), ("materials", "시공 자재")]),
    ("cases", "시공사례", "References", [("gallery", "시공 갤러리"), ("regions", "시공 지역")]),
    ("pr", "홍보자료", "Media", [("catalog", "카탈로그"), ("guide", "설치 과정"), ("media", "홍보 영상")]),
    ("support", "고객지원", "Support", [("inquiry", "상담 신청"), ("partners", "대리점 모집"), ("faq", "자주 묻는 질문")]),
]


ICONS = (ROOT / "_src" / "icons.svg").read_text(encoding="utf-8")


def parse(path):
    raw = path.read_text(encoding="utf-8")
    meta = {}
    m = re.match(r"\s*<!--meta\n(.*?)\n-->\n", raw, re.S)
    if m:
        for line in m.group(1).splitlines():
            if ":" in line:
                k, v = line.split(":", 1)
                meta[k.strip()] = v.strip()
        raw = raw[m.end():]
    return meta, raw


def gnb(active):
    out = []
    for slug, name, _en, subs in NAV:
        cur = ' is-active" aria-current="page' if slug == active else ""
        drop = ""
        if subs:
            links = "".join(f'<a href="{slug}.html#{a}">{t}</a>' for a, t in subs)
            drop = f'<div class="gnb-drop"><div class="gnb-drop-inner">{links}</div></div>'
        out.append(f'<div class="gnb-item"><a class="gnb-link{cur}" href="{slug}.html">{name}</a>{drop}</div>')
    return "\n      ".join(out)


def mobile_nav(active):
    out = []
    for i, (slug, name, _en, subs) in enumerate(NAV):
        cur = " is-active" if slug == active else ""
        sub = ""
        if subs:
            sub = '<div class="mnav-subs">' + "".join(f'<a href="{slug}.html#{a}">{t}</a>' for a, t in subs) + "</div>"
        out.append(f'<div class="mnav-group{cur}"><a class="mnav-top" href="{slug}.html"><span>{i + 1:02d}</span>{name}</a>{sub}</div>')
    return "\n    ".join(out)


def page_hero(slug, meta):
    name, en, subs = next((n, e, s) for s_, n, e, s in NAV if s_ == slug)
    sub = "".join(f'<a href="#{a}">{t}</a>' for a, t in subs)
    return f"""
  <section class="page-hero" aria-labelledby="pageTitle">
    <div class="page-hero-bg" aria-hidden="true" style="background-image:url('{meta.get('hero', '')}')"></div>
    <div class="container page-hero-inner">
      <p class="crumb"><a href="index.html">홈</a><span aria-hidden="true">/</span>{name}</p>
      <p class="eyebrow eyebrow-light">{en}</p>
      <h1 class="page-title" id="pageTitle">{name}</h1>
      <p class="page-lead">{meta.get('lead', '')}</p>
    </div>
    <div class="container">
      <nav class="subnav" aria-label="{name} 하위 메뉴">{sub}</nav>
    </div>
  </section>
"""


def footer_nav():
    return "".join(f'<a href="{s}.html">{n}</a>' for s, n, _e, _ in NAV[1:])


TEMPLATE = """<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="naver-site-verification" content="9723ea87e3d0c8bbb43f0f83afa617d9f8abfe28" />
  <title>%%TITLE%%</title>
  <meta name="description" content="%%DESC%%">
  <meta name="theme-color" content="#111112">
  <meta property="og:type" content="website">
  <meta property="og:title" content="%%TITLE%%">
  <meta property="og:description" content="%%DESC%%">
  <meta property="og:image" content="https://cdn.imweb.me/thumbnail/20230614/0e805cd97a446.jpg">
  <link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
  <link rel="preconnect" href="https://cdn.imweb.me">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
  <link rel="stylesheet" href="assets/css/style.css?v=%%V:assets/css/style.css%%">
  <link rel="icon" href="assets/img/favicon.ico" sizes="any">
  <link rel="icon" type="image/png" href="assets/img/favicon.png">
  <link rel="apple-touch-icon" href="assets/img/apple-touch-icon.png">
</head>
<body class="page-%%SLUG%%">
%%ICONS%%
<a class="skip-link" href="#main">본문 바로가기</a>

<header class="site-header" id="top">
  <div class="container header-inner">
    <a class="brand" href="index.html" aria-label="에스로난방 대구·경북 홈">
      <img class="brand-logo logo-dark" src="assets/img/logo-white.png?v=%%V:assets/img/logo-white.png%%" width="348" height="160" alt="SRO 에스로">
      <img class="brand-logo logo-light" src="assets/img/logo.png?v=%%V:assets/img/logo.png%%" width="348" height="160" alt="">
      <span class="brand-sub">대구·경북</span>
    </a>
    <nav class="gnb" aria-label="주요 메뉴">
      %%GNB%%
    </nav>
    <div class="header-actions">
      <a class="header-tel" href="%%TEL_HREF%%"><svg class="ic"><use href="#i-phone"/></svg>%%TEL%%</a>
      <a class="btn btn-sm btn-ember" href="support.html#inquiry">상담 신청</a>
      <button class="menu-btn" type="button" aria-label="메뉴 열기" aria-expanded="false" aria-controls="mobileMenu"><span></span><span></span></button>
    </div>
  </div>
</header>

<div class="mobile-menu" id="mobileMenu" hidden>
  <nav class="mobile-nav" aria-label="모바일 메뉴">
    %%MNAV%%
  </nav>
  <div class="mobile-menu-foot">
    <a class="btn btn-ember btn-block" href="support.html#inquiry">무료 시공 상담 신청</a>
    <a class="btn btn-ghost-dark btn-block" href="%%TEL_HREF%%"><svg class="ic"><use href="#i-phone"/></svg>전화 상담 %%TEL%%</a>
  </div>
</div>

<main id="main">
%%HERO%%
%%BODY%%
</main>

<footer class="site-footer">
  <div class="container">
    <div class="footer-top">
      <a class="brand brand-footer" href="index.html" aria-label="홈으로">
        <img class="brand-logo" src="assets/img/logo-white.png?v=%%V:assets/img/logo-white.png%%" width="348" height="160" alt="SRO 에스로" loading="lazy">
        <span class="brand-sub">대구·경북</span>
      </a>
      <nav class="footer-nav" aria-label="푸터 메뉴">%%FNAV%%</nav>
    </div>
    <div class="footer-biz footer-biz-single">
      <div>
        <b>에스로난방 (에스로 대구·경북)</b>
        <p>대표 노경화 · 사업자등록번호 643-23-00785</p>
        <p>경상북도 경산시 하양읍 환상길 108 · <span class="nowrap">전화 <a href="%%TEL_HREF%%">%%TEL%%</a></span></p>
      </div>
    </div>
    <div class="footer-bottom">
      <p>© 2026 에스로난방. All rights reserved.</p>
      <a href="support.html#inquiry">개인정보 수집·이용 안내</a>
    </div>
  </div>
</footer>

<div class="mobile-bar" aria-label="빠른 상담">
  <a href="%%TEL_HREF%%" class="mb-call"><svg class="ic"><use href="#i-phone"/></svg>전화 상담</a>
  <a href="support.html#inquiry" class="mb-form">무료 상담 신청</a>
</div>

<div class="modal" id="videoModal" hidden role="dialog" aria-modal="true" aria-label="영상 보기">
  <div class="modal-backdrop" data-close></div>
  <div class="modal-box">
    <button type="button" class="modal-close" data-close aria-label="닫기"><svg class="ic"><use href="#i-x"/></svg></button>
    <div class="modal-video"></div>
  </div>
</div>

<div class="lightbox" id="lightbox" hidden role="dialog" aria-modal="true" aria-label="이미지 크게 보기">
  <div class="modal-backdrop" data-lb-close></div>
  <figure class="lightbox-box">
    <img alt="">
    <figcaption></figcaption>
  </figure>
  <button type="button" class="modal-close" data-lb-close aria-label="닫기"><svg class="ic"><use href="#i-x"/></svg></button>
  <button type="button" class="lb-nav lb-prev" data-lb-step="-1" aria-label="이전 이미지"><svg class="ic flip"><use href="#i-arrow"/></svg></button>
  <button type="button" class="lb-nav lb-next" data-lb-step="1" aria-label="다음 이미지"><svg class="ic"><use href="#i-arrow"/></svg></button>
</div>

<script src="assets/js/prices.js?v=%%V:assets/js/prices.js%%" defer></script>
<script src="assets/js/main.js?v=%%V:assets/js/main.js%%" defer></script>
</body>
</html>
"""


def build():
    for slug, *_ in NAV:
        meta, body = parse(PAGES / f"{slug}.html")
        hero = "" if slug == "index" else page_hero(slug, meta)
        html = TEMPLATE
        for key, val in {
            "%%TITLE%%": meta.get("title", "에스로난방 대구·경북"),
            "%%DESC%%": meta.get("desc", ""),
            "%%SLUG%%": slug,
            "%%ICONS%%": ICONS.strip(),
            "%%GNB%%": gnb(slug),
            "%%MNAV%%": mobile_nav(slug),
            "%%FNAV%%": footer_nav(),
            "%%HERO%%": hero,
            "%%BODY%%": body.strip("\n"),
            "%%TEL_HREF%%": TEL_HREF,
            "%%TEL%%": TEL,
        }.items():
            html = html.replace(key, val)
        # 파일 내용이 바뀌면 주소 끝 ?v= 값이 바뀌어, 방문자 브라우저가 예전 파일을 쓰지 않음
        html = re.sub(r"%%V:([^%]+)%%", lambda m: hashlib.md5((ROOT / m.group(1)).read_bytes()).hexdigest()[:8], html)
        (ROOT / f"{slug}.html").write_text(html, encoding="utf-8", newline="\n")
        print("built", f"{slug}.html")


if __name__ == "__main__":
    build()
