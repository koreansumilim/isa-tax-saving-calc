/* ==========================================================================
   ISA절세노트 — 2027 ISA 비과세·손익통산 & 일반계좌 절세 비교 계산기
   --------------------------------------------------------------------------
   이 파일만 수정하면 사이트에 바로 반영됩니다. (빌드 과정 없음)

   1) siteUrl — 배포 주소 (canonical · og:url · og:image)
   2) paidKit — 결과 하단 AI 부수익 1분 진단기 배너 (enabled: true)
   3) coupangMidBanner — 입력 패널 바로 아래 첫 화면 상시 노출 '에디터 추천 팁' 카드
      · 본문 톤에 녹아든 네이티브 카드 · 카드 전체가 링크
      · 쿠팡 파트너스 대가성 문구는 카드 하단 11px 회색 캡션
      · 1팀 쿠팡 파트너스 단축 링크를 받으면 url 입력 후 enabled: true 로 변경
   4) coupangBanner — 페이지 하단 배너 슬롯
   5) 세율·비과세 한도 등 기준은 app.js 상단 POLICY 객체에 정리
   ========================================================================== */

window.ISA_NOTE_CONFIG = {
  siteName: 'ISA절세노트 — 2027 ISA 비과세·손익통산 절세 비교 계산기',
  publisherName: 'ISA절세노트',
  updated: '2026-12-30',

  /* 배포 주소 */
  siteUrl: 'https://koreansumilim.github.io/isa-tax-saving-calc/',

  /* AI 부수익 1분 진단기 연결 배너 슬롯 (결과 하단 · 활성) */
  paidKit: {
    enabled: true,
    badge: '절세 정리 끝나면 같이 보기',
    title: 'ISA 만기까지 기다리는 동안, 나에게 맞는 AI 부수익 루트도 1분 진단',
    description: '얼굴·인스타 공개 없이 집에서 시작할 수 있는 AI 부업 유형을 6문항 1분 진단으로 확인해 보세요.',
    bullets: [],
    priceLabel: '',
    priceNote: '',
    ctaLabel: '1분 무료 진단 해보기',
    url: 'https://koreansumilim.github.io/ai-income-finder/',
    note: '무료 · 회원가입 없음 · 답변은 브라우저에만 저장',
    rel: 'noopener'
  },

  /* 쿠팡 파트너스 중간 추천 카드 (입력 패널 아래 · 첫 화면 상시 노출 · 네이티브 팁 카드)
     ※ 슬롯 준비 완료 — 1팀 쿠팡 파트너스 단축 링크 발급 후 url 입력 + enabled: true */
  coupangMidBanner: {
    enabled: false,
    kicker: '💡 ISA 만기 전에 같이 챙기는 것',
    title: '가계부·투자 기록, 만기 때 한 번에 정리하지 말고 미리 남겨 두세요',
    description: '납입·배당·손익을 간단히 적어 둘 수 있는 투자 기록 노트와 계좌 정리 파일 — 연말 정산이 한결 쉬워져요.',
    ctaLabel: '기록 노트 살펴보기',
    url: '',
    disclosure: '이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.'
  },

  /* 쿠팡 파트너스 하단 배너 슬롯 (페이지 하단)
     ※ 슬롯 준비 완료 — 1팀 쿠팡 파트너스 단축 링크 발급 후 url 입력 + enabled: true */
  coupangBanner: {
    enabled: false,
    badge: '쿠팡 파트너스',
    title: 'ISA·연금저축 가입 전에 읽어 두면 좋은 절세 입문서',
    description: '비과세·분리과세·세액공제를 사례 중심으로 풀어 주는 개인투자자용 절세 입문서',
    imageUrl: '',
    ctaLabel: '쿠팡에서 보기',
    url: '',
    disclosure: '이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.'
  }
};
