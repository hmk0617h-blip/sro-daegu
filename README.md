# 에스로난방 대구·경북 홈페이지

에스로 대구·경북 총판(에스로난방) 소개·상담 사이트입니다.

페이지: 홈(`index.html`), 회사소개(`about.html`), 제품소개(`products.html`), 시공방법(`install.html`),
시공사례(`cases.html`), 홍보자료(`pr.html`), 고객지원(`support.html`)

- 페이지 내용은 `_src/pages/` 에서 고치고, `python _src/build.py` 를 실행하면 맨 위 html 파일들이 다시 만들어집니다.
  (메뉴·바닥글·연락처는 `_src/build.py` 한 곳에만 있습니다.)
- `assets/css/style.css` 디자인
- `assets/js/main.js` 동작 (메뉴, 탭, 사진 크게 보기, 상담 신청 메일 발송 등)
- `assets/js/prices.js` 제품소개 > 가격 안내 계산기의 가격표

## 상담 신청 메일
상담 신청은 FormSubmit을 통해 `assets/js/main.js`의 `INQUIRY_EMAIL` 주소로 발송됩니다.
처음 한 번은 해당 메일함으로 오는 "Activate Form" 인증 링크를 눌러야 이후 신청이 전달됩니다.
