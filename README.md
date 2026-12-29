# ISA절세노트 — 2027 ISA 비과세·손익통산 & 일반계좌 절세 비교 계산기

2027년 ISA(개인종합자산관리계좌)와 일반계좌의 세금을 비교하는 웹툴.
Live: https://koreansumilim.github.io/isa-tax-saving-calc/

## 기능

- **ISA 유형**: 일반형(비과세 200만원) / 서민형·농어민형(비과세 400만원)
- **보유기간**: 3·4·5·7·10년 (의무 3년) — 연평균 절세액 계산에 반영
- **과세 대상 이익·손실** (만원) → 손익통산 순이익 → 비과세 한도 공제 → 초과분 9.9% 분리과세
- **일반계좌 비교**: 손실 통산 없이 이익 × 15.4% — 세금·세후 수령액 비교 막대, 실효세율
- **만기 후 연금저축·IRP 전환 시뮬레이터**: 전환금액의 10%(최대 300만원) × 세액공제율 16.5%(총급여 5,500만 이하) / 13.2%(초과)
- 결과 복사, localStorage 저장, 연금나침반(`pension-savings-calc`) 상호 링크
- 2027 제도 변화 카드: 기존 ISA 현행 유지 / 생산적금융 ISA 신설(확정, 시행령 세부비율 확인 전) / 금융투자소득세 폐지·대주주 과세

## 기준·출처 (확인일 2026-12-30)

- 국가법령정보센터 — 조세특례제한법 제91조의18 (시행 2027-01-01)
- 국가법령정보센터 — 조세특례제한법 제91조의29 (생산적금융 ISA, 시행 2027-01-01, 2026-12-22 공포)
- 국가법령정보센터 — 소득세법 제59조의3 (연금계좌세액공제, 시행 2027-01-01)
- 재정경제부 — 2026년 세제개편안 정부안 확정(2026-09-01): 일반 ISA 계약기간·납입한도 현행 유지
- 한국공인회계사회 — 2027 달라지는 세금제도
- 금융투자소득세: 2024-12-31 폐지(2025-01-01 시행) / 국내 상장주식 대주주 기준(코스피 1%·코스닥 2%·코넥스 4% 또는 50억원)

## 파일

- `index.html` — 페이지, SEO 메타, JSON-LD(WebApplication + FAQPage 8문항)
- `config.js` — 배포 URL, `paidKit`(AI 부수익 진단기), `coupangMidBanner`/`coupangBanner`(enabled:false)
- `app.js` — `POLICY`(비과세 한도·세율·전환 세액공제), `calc` (공개 API `window.IsaNotebook`)
- `styles.css` — 라벤더 · 피치 · 아이보리, 2컬럼 에디토리얼 대시보드
- `a2hs.js` — 공용 "홈 화면에 추가" 모듈(shared와 바이트 동일)
- `previews/og.png` — 1200×630
- `tests/verify.py` — Playwright 검증 + 독립 Python 모델

## 검증

```bash
cd projects/isa-tax-saving-calc && python3 tests/verify.py
```

## 수익화 슬롯

- AI 부수익 1분 진단기 배너(`paidKit`, enabled: true) → https://koreansumilim.github.io/ai-income-finder/
- `coupangMidBanner`(입력 패널 아래), `coupangBanner`(하단) — enabled: false, url: '' / 대가성 문구 포함
- GoatCounter `koreansumilim` 정적 태그 1회
