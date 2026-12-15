/*
 * 제품소개 > 가격 안내 계산기에 쓰는 가격표입니다.
 * 스마트스토어 가격이 바뀌면 이 파일의 숫자만 고치면 됩니다.
 * SRO_PRICES 가 null 이면 계산기 대신 "스마트스토어에서 보기" 안내가 나옵니다.
 *
 * 형식 예시:
 * window.SRO_PRICES = {
 *   storeUrl: 'https://smartstore.naver.com/sronanbang/products/12275741926',
 *   products: [
 *     { name: '차콜 하판', unit: '1박스(9장)', price: 00000,
 *       options: [ { label: '기본', add: 0 }, { label: '터미널 추가', add: 0000 } ] },
 *   ],
 *   shipping: { base: 0000, freeOver: 000000, perQty: 0, jeju: 0000, remote: 0000, note: '' },
 * };
 */
window.SRO_PRICES = null;
