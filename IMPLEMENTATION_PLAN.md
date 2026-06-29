# Money Coach (소비DNA) — 정적 UI 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** HTML/CSS/Vanilla JS 단일 파일(index.html) SPA로 Money Coach 앱의 정적 UI와 화면 전환을 구현한다.

**Architecture:** 모든 화면을 `<section>` 태그로 index.html에 선언하고, JS의 `showScreen()` 함수로 active 클래스를 토글해 화면을 전환한다. LocalStorage로 샘플 데이터를 관리하며, 이후 Supabase 연결 시 데이터 레이어만 교체할 수 있도록 `DataService` 객체로 추상화한다.

**Tech Stack:** HTML5 Semantic Tags, CSS (Custom Properties + BEM-lite), Vanilla JavaScript ES6+, Google Fonts CDN (Pretendard + Poppins), Google Material Icons CDN, LocalStorage

## Global Constraints

- 단일 파일 `index.html` 하나에서 동작하는 SPA 구조 (별도 HTML 파일 분리 금지)
- 외부 라이브러리/프레임워크 사용 금지 (Chart.js 예외: 분석 화면에서만 허용)
- 모바일 기준 폭 390px / max-width 430px
- 폰트: 한글 UI → Pretendard, 영문 로고·타이틀 → Poppins, 아이콘 → Material Icons
- 색상 시스템은 CSS Custom Properties로만 사용 (하드코딩 금지)
- Supabase 연결 단계를 고려한 DataService 추상화 레이어 유지
- 사용자를 비난하지 않는 Tone & Voice 유지 (CLAUDE.md 기준)

---

## 1. 프로젝트 개요

| 항목 | 내용 |
|---|---|
| 앱명 | Money Coach (소비DNA) |
| 플랫폼 | Mobile Web App (SPA) |
| 기준 폭 | 390px ~ 430px |
| 진입점 | `index.html` (단일 파일) |
| 데이터 저장 | LocalStorage (MVP), 이후 Supabase 전환 예정 |
| 디자인 기조 | Calm Finance · Mint Green · 카드 중심 UI |

---

## 2. 구현 대상 화면 목록

| # | 화면 ID | 화면명 | Figma Node |
|---|---|---|---|
| 1 | `screen-onboarding` | 온보딩 | `6:689` |
| 2 | `screen-login` | 로그인 / 회원가입 | `6:725` |
| 3 | `screen-home` | 홈 대시보드 | `6:779` |
| 4 | `screen-expense-input` | 소비 기록 입력 | `6:884` |
| 5 | `screen-expense-complete` | 기록 완료 | `8:1477` |
| 6 | `screen-profile` | 마이페이지 | `6:1189` |
| 7 | `screen-report` | 나의 리포트 | `6:1259` |
| M1 | `modal-delete-confirm` | 삭제 확인 모달 | Recipe-Mobile `5:2` (접근 불가 → 공통 패턴으로 구현) |

---

## 3. 화면별 역할

### 3-1. 온보딩 (`screen-onboarding`)
- 앱 최초 진입 시 표시
- 캐릭터 일러스트(노란 병아리 + 초록 배경)
- Money Coach 로고 (Poppins Bold, `#006c49`)
- 헤드카피: "소비를 관리해요!"
- 서브카피: "AI 코치와 함께 나에게 꼭 맞는 건강한 금융 생활을 시작해 보세요."
- CTA 버튼: "시작하기 →" (딥그린 pill 버튼)
- 하단 링크: "이미 계정이 있으신가요? 로그인"
- 하단 페이지네이션 도트 (3개, 첫 번째 활성)
- 하단 탭 네비게이션 **숨김**

### 3-2. 로그인 / 회원가입 (`screen-login`)
- 상단: Money Coach 로고
- 중앙 카드: 탭 전환(로그인 ↔ 회원가입)
- 로그인 탭: 이메일 + 비밀번호 + "로그인 상태 유지" 체크 + "비밀번호 찾기" + "시작하기" 버튼
- 소셜 로그인: "또는 간편 로그인" 구분선 + 카카오(yellow) + Google(white) 버튼
- 하단: `© 2024 Money Coach. All rights reserved.`
- 하단 탭 네비게이션 **숨김**

### 3-3. 홈 대시보드 (`screen-home`)
- 헤더: Money Coach 로고 + 알림 아이콘
- AI Coach 카드 (mint green 배경, smart_toy 아이콘, AI 메시지)
- 2×2 그리드 카드: 이번 달 소비(col-span-2) + 소비 건강 점수 + 절약 목표 달성
- 남은 예산 카드 (프로그레스 바)
- 최근 소비 내역 섹션 (리스트 + 전체보기 버튼)
- 하단 탭 네비게이션 **표시** (Home 탭 활성)

### 3-4. 소비 기록 입력 (`screen-expense-input`)
- 헤더: "← 소비 기록" (뒤로가기 버튼)
- 금액 입력 섹션: "얼마를 사용하셨나요?" + ₩ + 큰 숫자 표시
- 카테고리 선택: 4×2 그리드 (식비/교통/쇼핑/문화/생활/의료/기타/추가)
- 선택된 카테고리: 민트그린 pill 배경 + 진한 색 아이콘
- 메모 섹션: 멀티라인 텍스트에어리어
- 커스텀 숫자 키패드: 3×4 그리드 (1-9, 00, 0, ⌫)
- 하단 탭 네비게이션 **숨김**

### 3-5. 기록 완료 (`screen-expense-complete`)
- 헤더: "← 기록 완료"
- 캐릭터 일러스트 (300px 원형 프레임)
- 체크 아이콘 (`check`, `#10b981`, 48px)
- 타이틀: "기록되었습니다!"
- 서브: "현명한 소비 습관이 만들어지고 있어요."
- 하단 탭 네비게이션 **표시** (Home 탭 활성 상태로)

### 3-6. 마이페이지 (`screen-profile`)
- 헤더: Money Coach 로고 + 알림 아이콘
- 프로필 카드: 아바타(초록 테두리) + 이름 + 이메일 + 포인트 + 목표 달성률
- 스마트 리포트 배너 (mint green 배경, 클릭 시 리포트 화면 이동)
- 환경 설정 섹션: 알림 설정 / 데이터 및 보안 관리
- 지원 및 기타: 고객 지원
- 로그아웃 버튼 (빨간 테두리, 빨간 텍스트)
- 앱 버전 표시 (`Money Coach v2.4.0`)
- 하단 탭 네비게이션 **표시** (Profile 탭 활성)

### 3-7. 나의 리포트 (`screen-report`)
- 헤더: Money Coach 로고 + 알림 아이콘
- AI Monthly Report 레이블 + 타이틀
- 소비 성향 진단 카드: 성향 뱃지 + 제목 + 설명 + 소비 자제력/계획 이행률 바
- 2열 카드: 절약 가능 제안 + 이번 달 목표
- 추천 액션 플랜 섹션 (3개 아이템 리스트)
- 응원 메시지 카드 (연한 민트 배경)
- "리포트 공유하기" CTA 버튼
- 하단 탭 네비게이션 **표시** (Home 탭 활성)

### 3-8. 삭제 확인 모달 (`modal-delete-confirm`)
- 오버레이 배경 (semi-transparent black)
- 바텀시트 or 중앙 다이얼로그 형태
- 타이틀: "정말 삭제하시겠어요?"
- 서브: "삭제된 기록은 복구할 수 없어요."
- 취소 버튼 (secondary, 회색 테두리)
- 삭제 버튼 (danger, `#ba1a1a` 배경)

---

## 4. 공통 컴포넌트 목록

| 컴포넌트 | CSS 클래스 | 설명 |
|---|---|---|
| 앱 래퍼 | `.app` | max-width 430px, 중앙 정렬 |
| 화면 컨테이너 | `.screen` | 기본 숨김, `.screen--active`일 때 표시 |
| 헤더 | `.app-header` | h:64px, 로고 + 우측 액션 |
| 뒤로가기 헤더 | `.page-header` | ← 버튼 + 타이틀 + 빈 공간 |
| 카드 | `.card` | bg white, border-radius 24px, shadow-sm |
| 기본 버튼 | `.btn-primary` | h:56px, radius 9999px, `#006c49`, Poppins SemiBold |
| 위험 버튼 | `.btn-danger` | h:56px, border `#ba1a1a`, text `#ba1a1a` |
| 소셜 버튼 | `.btn-kakao` / `.btn-google` | 각각 yellow/white 배경 |
| 입력 필드 | `.input-field` | h:40px, radius 12px, bg `#eef6ee`, border `#bbcabf` |
| 프로그레스 바 | `.progress-bar` | bg `#dde4dd`, inner `.progress-fill` |
| 하단 탭 바 | `.bottom-nav` | position fixed, 4 tabs |
| 탭 아이템 | `.nav-item` | 아이콘 + 레이블, `.nav-item--active` |
| 소비 내역 아이템 | `.expense-item` | 아이콘 + 이름/카테고리 + 금액 |
| 카테고리 버튼 | `.category-btn` | 아이콘 + 레이블, `.category-btn--active` |
| 모달 오버레이 | `.modal-overlay` | fixed 전체 화면, 투명 배경 |
| 모달 컨텐츠 | `.modal-content` | 카드 형태, 중앙 or 하단 배치 |
| 뱃지 | `.badge` | pill, 배경색 + 텍스트 |

---

## 5. 파일 구조

```
c:\Users\ezen\Desktop\money\
└── index.html          ← 단일 파일 SPA (HTML + <style> + <script> 포함)
```

### index.html 내부 구조

```
index.html
├── <head>
│   ├── CDN: Pretendard
│   ├── CDN: Poppins
│   ├── CDN: Material Icons
│   └── <style> (전체 CSS)
└── <body>
    ├── <div id="app" class="app">
    │   ├── <section id="screen-onboarding" class="screen screen--active">
    │   ├── <section id="screen-login" class="screen">
    │   ├── <section id="screen-home" class="screen">
    │   ├── <section id="screen-expense-input" class="screen">
    │   ├── <section id="screen-expense-complete" class="screen">
    │   ├── <section id="screen-profile" class="screen">
    │   ├── <section id="screen-report" class="screen">
    │   ├── <nav id="bottom-nav" class="bottom-nav bottom-nav--hidden">
    │   └── <div id="modal-delete-confirm" class="modal-overlay modal-overlay--hidden">
    └── <script> (전체 JS)
```

---

## 6. HTML section 구조

### 화면 공통 패턴

```html
<!-- 탭 있는 화면 (홈, 마이페이지, 리포트, 기록완료) -->
<section id="screen-home" class="screen" role="main" aria-label="홈 대시보드">
  <header class="app-header">...</header>
  <main class="screen-body">
    <div class="screen-inner">
      <!-- 콘텐츠 -->
    </div>
  </main>
</section>

<!-- 탭 없는 화면 (온보딩, 로그인, 소비기록 입력) -->
<section id="screen-onboarding" class="screen screen--no-nav" role="main" aria-label="온보딩">
  <main class="screen-body screen-body--full">
    <!-- 콘텐츠 -->
  </main>
</section>
```

### 하단 탭 (`.bottom-nav`)

```html
<nav id="bottom-nav" class="bottom-nav" aria-label="하단 메뉴">
  <a class="nav-item nav-item--active" data-screen="screen-home" role="button" tabindex="0">
    <span class="material-icons nav-item__icon">home</span>
    <span class="nav-item__label">Home</span>
  </a>
  <a class="nav-item" data-screen="screen-report" role="button" tabindex="0">
    <span class="material-icons nav-item__icon">analytics</span>
    <span class="nav-item__label">Analysis</span>
  </a>
  <a class="nav-item" role="button" tabindex="0">
    <span class="material-icons nav-item__icon">track_changes</span>
    <span class="nav-item__label">Goal</span>
  </a>
  <a class="nav-item" data-screen="screen-profile" role="button" tabindex="0">
    <span class="material-icons nav-item__icon">person</span>
    <span class="nav-item__label">Profile</span>
  </a>
</nav>
```

### 모달 (`#modal-delete-confirm`)

```html
<div id="modal-delete-confirm" class="modal-overlay modal-overlay--hidden" role="dialog" aria-modal="true" aria-labelledby="modal-delete-title">
  <div class="modal-content card">
    <h2 id="modal-delete-title" class="modal-title">정말 삭제하시겠어요?</h2>
    <p class="modal-desc">삭제된 기록은 복구할 수 없어요.</p>
    <div class="modal-actions">
      <button class="btn-secondary" id="btn-cancel-delete">취소</button>
      <button class="btn-danger" id="btn-confirm-delete">삭제</button>
    </div>
  </div>
</div>
```

---

## 7. CSS 설계 방식

### 7-1. CSS Custom Properties (Design Tokens)

```css
:root {
  /* 폰트 */
  --font-kor: "Pretendard", sans-serif;
  --font-eng: "Poppins", sans-serif;

  /* 색상 - Figma 실측값 */
  --color-bg: #f4fbf4;           /* 전체 배경 */
  --color-surface: #ffffff;      /* 카드 배경 */
  --color-primary: #006c49;      /* 딥 그린 (주요 버튼, 로고) */
  --color-primary-light: #10b981;/* 민트 그린 (활성 탭, AI 카드, 배지) */
  --color-secondary: #40c2fd;    /* 스카이 블루 (목표 프로그레스) */
  --color-text: #444444;         /* 기본 텍스트 */
  --color-text-mid: #3c4a42;     /* 중간 텍스트 */
  --color-text-sub: #6c7a71;     /* 서브 텍스트 */
  --color-text-muted: #bbcabf;   /* 비활성 텍스트 */
  --color-border: #dde4dd;       /* 구분선, 테두리 */
  --color-border-input: #bbcabf; /* 입력 필드 테두리 */
  --color-input-bg: #eef6ee;     /* 입력 필드 배경 */
  --color-danger: #ba1a1a;       /* 삭제, 에러 */
  --color-kakao: #fee500;        /* 카카오 버튼 */

  /* 카테고리 아이콘 배경 */
  --color-cat-food: #c4e7ff;
  --color-cat-shopping: #ffdad7;
  --color-cat-transport: #6ffbbe;

  /* 간격 (8px grid) */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;
  --space-12: 48px;

  /* Border Radius */
  --radius-sm: 6px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-xl: 24px;
  --radius-pill: 9999px;

  /* Shadow */
  --shadow-sm: 0 1px 3px rgba(28,25,23,.06);
  --shadow-md: 0 4px 12px rgba(28,25,23,.08);

  /* 하단 탭 높이 */
  --nav-height: 66px;
}
```

### 7-2. 기본 리셋 및 앱 레이아웃

```css
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

body {
  font-family: var(--font-kor);
  background: #e5e5e5;     /* 바깥 배경 (모바일 제외) */
  min-height: 100vh;
  color: var(--color-text);
}

.app {
  max-width: 430px;
  margin: 0 auto;
  min-height: 100vh;
  background: var(--color-bg);
  position: relative;
  overflow-x: hidden;
}

/* 로고/브랜드 텍스트 → Poppins */
.brand-logo, .hero-title {
  font-family: var(--font-eng);
}
```

### 7-3. 화면 전환 CSS

```css
.screen {
  display: none;
  flex-direction: column;
  min-height: 100vh;
  padding-bottom: var(--nav-height); /* 하단 탭 공간 */
}

.screen--active {
  display: flex;
}

.screen--no-nav {
  padding-bottom: 0; /* 탭 없는 화면 */
}

/* 탭이 있는 화면의 스크롤 영역 */
.screen-body {
  flex: 1;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
}

.screen-inner {
  padding: 0 var(--space-5) var(--space-6);
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
}
```

### 7-4. 주요 컴포넌트 CSS

```css
/* 카드 */
.card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-sm);
}

/* 기본 버튼 */
.btn-primary {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 56px;
  border: none;
  border-radius: var(--radius-pill);
  background: var(--color-primary);
  color: #fff;
  font-family: var(--font-eng);
  font-size: 20px;
  font-weight: 600;
  cursor: pointer;
  gap: var(--space-2);
}

/* 하단 탭 */
.bottom-nav {
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: 430px;
  height: var(--nav-height);
  background: var(--color-bg);
  border-radius: 12px 12px 0 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 50px;
  padding: var(--space-2) 0;
  z-index: 100;
  box-shadow: 0 -1px 0 var(--color-border);
}

.bottom-nav--hidden {
  display: none;
}

.nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  cursor: pointer;
  color: var(--color-text-mid);
  text-decoration: none;
  padding: 4px var(--space-4);
  border-radius: var(--radius-pill);
  transition: background 0.2s;
}

.nav-item--active {
  background: var(--color-primary-light);
  color: #00422b;
}

.nav-item__icon { font-size: 24px; }

.nav-item__label {
  font-family: var(--font-eng);
  font-size: 12px;
  font-weight: 700;
}
```

### 7-5. 모달 CSS

```css
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
  padding: var(--space-5);
}

.modal-overlay--hidden {
  display: none;
}

.modal-content {
  width: 100%;
  max-width: 360px;
  padding: var(--space-8) var(--space-6);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.modal-actions {
  display: flex;
  gap: var(--space-3);
  margin-top: var(--space-2);
}
```

---

## 8. JavaScript 모듈 설계

전체 JS는 `<script>` 태그 하나에 모듈 패턴으로 작성한다.

### 8-1. 구조 개요

```
<script>
  // ① 상수 / 설정
  // ② DataService — LocalStorage 추상화 (이후 Supabase 교체 지점)
  // ③ State — 앱 상태 관리
  // ④ Router — 화면 전환
  // ⑤ BottomNav — 하단 탭 제어
  // ⑥ Modal — 모달 제어
  // ⑦ Screens — 화면별 초기화 함수
  // ⑧ NumPad — 커스텀 숫자 키패드
  // ⑨ App.init() — 진입점
</script>
```

### 8-2. DataService (LocalStorage 추상화)

```javascript
const DataService = {
  // 키
  KEYS: {
    USER: 'mc_user',
    EXPENSES: 'mc_expenses',
    BUDGET: 'mc_budget',
  },

  // 지출 내역 조회
  getExpenses() {
    return JSON.parse(localStorage.getItem(this.KEYS.EXPENSES) || '[]');
  },

  // 지출 저장
  saveExpense(expense) {
    const list = this.getExpenses();
    list.unshift({ ...expense, id: Date.now(), createdAt: new Date().toISOString() });
    localStorage.setItem(this.KEYS.EXPENSES, JSON.stringify(list));
  },

  // 지출 삭제
  deleteExpense(id) {
    const list = this.getExpenses().filter(e => e.id !== id);
    localStorage.setItem(this.KEYS.EXPENSES, JSON.stringify(list));
  },

  // 예산 조회
  getBudget() {
    return JSON.parse(localStorage.getItem(this.KEYS.BUDGET) || '{"total":1700000,"spent":1245000}');
  },

  // 유저 조회
  getUser() {
    return JSON.parse(localStorage.getItem(this.KEYS.USER) || 'null');
  },
};
// 이후 Supabase 전환 시 DataService의 메서드 구현만 교체하면 된다.
```

### 8-3. Router (화면 전환)

```javascript
const Router = {
  // 하단 탭을 표시할 화면 목록
  NAV_SCREENS: ['screen-home', 'screen-expense-complete', 'screen-profile', 'screen-report'],

  current: null,

  // 화면 전환 핵심 함수
  showScreen(screenId) {
    // 1. 모든 screen 숨기기
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('screen--active'));

    // 2. 대상 screen 표시
    const target = document.getElementById(screenId);
    if (target) target.classList.add('screen--active');

    // 3. 하단 탭 표시/숨김
    const nav = document.getElementById('bottom-nav');
    if (this.NAV_SCREENS.includes(screenId)) {
      nav.classList.remove('bottom-nav--hidden');
    } else {
      nav.classList.add('bottom-nav--hidden');
    }

    // 4. 상단으로 스크롤
    const body = target?.querySelector('.screen-body');
    if (body) body.scrollTop = 0;

    this.current = screenId;
    BottomNav.update(screenId);
  },
};
```

### 8-4. BottomNav

```javascript
const BottomNav = {
  // 탭 활성화 업데이트
  update(screenId) {
    document.querySelectorAll('.nav-item').forEach(item => {
      item.classList.remove('nav-item--active');
      if (item.dataset.screen === screenId) {
        item.classList.add('nav-item--active');
      }
    });
  },

  // 탭 클릭 이벤트 등록
  bindEvents() {
    document.querySelectorAll('.nav-item[data-screen]').forEach(item => {
      item.addEventListener('click', () => Router.showScreen(item.dataset.screen));
    });
  },
};
```

### 8-5. Modal

```javascript
const Modal = {
  _pendingDeleteId: null,

  show(modalId) {
    document.getElementById(modalId).classList.remove('modal-overlay--hidden');
  },

  hide(modalId) {
    document.getElementById(modalId).classList.add('modal-overlay--hidden');
  },

  // 삭제 확인 모달 열기
  confirmDelete(expenseId) {
    this._pendingDeleteId = expenseId;
    this.show('modal-delete-confirm');
  },

  bindEvents() {
    document.getElementById('btn-cancel-delete').addEventListener('click', () => {
      this._pendingDeleteId = null;
      this.hide('modal-delete-confirm');
    });

    document.getElementById('btn-confirm-delete').addEventListener('click', () => {
      if (this._pendingDeleteId) {
        DataService.deleteExpense(this._pendingDeleteId);
        this._pendingDeleteId = null;
      }
      this.hide('modal-delete-confirm');
      Screens.home.render(); // 홈 화면 갱신
    });

    // 오버레이 클릭 시 닫기
    document.getElementById('modal-delete-confirm').addEventListener('click', (e) => {
      if (e.target === e.currentTarget) this.hide('modal-delete-confirm');
    });
  },
};
```

### 8-6. NumPad (커스텀 숫자 키패드)

```javascript
const NumPad = {
  _value: '0',
  _displayEl: null,

  init(displayEl) {
    this._value = '0';
    this._displayEl = displayEl;
    this._render();
  },

  getValue() {
    return parseInt(this._value, 10) || 0;
  },

  _handleKey(key) {
    if (key === '⌫') {
      this._value = this._value.length > 1 ? this._value.slice(0, -1) : '0';
    } else if (key === '00') {
      if (this._value !== '0') this._value += '00';
    } else {
      if (this._value === '0') this._value = key;
      else this._value += key;
    }
    // 최대 9자리 제한
    if (this._value.length > 9) this._value = this._value.slice(0, 9);
    this._render();
  },

  _render() {
    if (this._displayEl) {
      const num = parseInt(this._value, 10);
      this._displayEl.textContent = num.toLocaleString('ko-KR');
    }
  },

  bindEvents() {
    document.querySelectorAll('.numpad-key').forEach(btn => {
      btn.addEventListener('click', () => this._handleKey(btn.dataset.key));
    });
  },
};
```

### 8-7. Screens (화면별 초기화 및 렌더링)

```javascript
const Screens = {
  home: {
    render() {
      const expenses = DataService.getExpenses();
      const budget = DataService.getBudget();
      // 최근 소비 내역 3개 렌더링
      const listEl = document.getElementById('expense-list-home');
      if (!listEl) return;
      listEl.innerHTML = expenses.slice(0, 3).map(e => `
        <div class="expense-item">
          <div class="expense-icon" style="background:${CATEGORY_COLORS[e.category]}">
            <span class="material-icons">${CATEGORY_ICONS[e.category]}</span>
          </div>
          <div class="expense-info">
            <p class="expense-name">${e.memo || e.category}</p>
            <p class="expense-meta">${e.category} • ${formatDate(e.createdAt)}</p>
          </div>
          <p class="expense-amount">-${e.amount.toLocaleString('ko-KR')}원</p>
        </div>
      `).join('');

      // 이번 달 소비 합계
      const totalEl = document.getElementById('monthly-total');
      if (totalEl) totalEl.textContent = `${budget.spent.toLocaleString('ko-KR')}원`;
    },
  },

  expenseInput: {
    selectedCategory: null,

    init() {
      this.selectedCategory = null;
      NumPad.init(document.getElementById('amount-display'));
      NumPad.bindEvents();
      this._bindCategoryEvents();
      this._bindSaveEvent();
    },

    _bindCategoryEvents() {
      document.querySelectorAll('.category-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('category-btn--active'));
          btn.classList.add('category-btn--active');
          this.selectedCategory = btn.dataset.category;
        });
      });
    },

    _bindSaveEvent() {
      document.getElementById('btn-save-expense')?.addEventListener('click', () => {
        const amount = NumPad.getValue();
        const memo = document.getElementById('expense-memo')?.value || '';
        if (amount === 0) { alert('금액을 입력해주세요.'); return; }
        if (!this.selectedCategory) { alert('카테고리를 선택해주세요.'); return; }
        DataService.saveExpense({ amount, category: this.selectedCategory, memo });
        Router.showScreen('screen-expense-complete');
      });
    },
  },

  login: {
    init() {
      // 로그인/회원가입 탭 전환
      const tabs = document.querySelectorAll('.auth-tab');
      const forms = document.querySelectorAll('.auth-form');
      tabs.forEach(tab => {
        tab.addEventListener('click', () => {
          tabs.forEach(t => t.classList.remove('auth-tab--active'));
          forms.forEach(f => f.classList.add('auth-form--hidden'));
          tab.classList.add('auth-tab--active');
          document.getElementById(`form-${tab.dataset.tab}`).classList.remove('auth-form--hidden');
        });
      });

      // 로그인 버튼 (MVP: 바로 홈으로)
      document.getElementById('btn-login')?.addEventListener('click', () => {
        Router.showScreen('screen-home');
        Screens.home.render();
      });

      // 카카오/Google 버튼 (MVP: 바로 홈으로)
      document.querySelectorAll('.btn-social').forEach(btn => {
        btn.addEventListener('click', () => {
          Router.showScreen('screen-home');
          Screens.home.render();
        });
      });
    },
  },
};
```

### 8-8. 유틸리티 함수

```javascript
// 날짜 포맷
function formatDate(isoString) {
  const d = new Date(isoString);
  const now = new Date();
  const diff = now - d;
  if (diff < 86400000) {
    return `오후 ${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}`;
  } else if (diff < 172800000) {
    return '어제';
  }
  return `${d.getMonth()+1}월 ${d.getDate()}일`;
}

// 카테고리 아이콘 매핑
const CATEGORY_ICONS = {
  '식비': 'restaurant', '교통': 'directions_bus', '쇼핑': 'shopping_bag',
  '문화': 'movie', '생활': 'home_repair_service', '의료': 'medical_services', '기타': 'more_horiz',
};

// 카테고리 배경색 매핑
const CATEGORY_COLORS = {
  '식비': '#c4e7ff', '교통': '#6ffbbe', '쇼핑': '#ffdad7',
  '문화': '#fce7b4', '생활': '#e8f0e9', '의료': '#fce4ec', '기타': '#ede7f6',
};
```

### 8-9. App 진입점

```javascript
const App = {
  init() {
    // 초기 화면: 온보딩
    Router.showScreen('screen-onboarding');

    // 하단 탭 이벤트
    BottomNav.bindEvents();

    // 모달 이벤트
    Modal.bindEvents();

    // 온보딩 버튼
    document.getElementById('btn-start')?.addEventListener('click', () => {
      Router.showScreen('screen-login');
      Screens.login.init();
    });

    document.getElementById('btn-already-login')?.addEventListener('click', () => {
      Router.showScreen('screen-login');
      Screens.login.init();
    });

    // 소비 기록 FAB (홈 → 소비 기록 입력)
    document.getElementById('btn-add-expense')?.addEventListener('click', () => {
      Router.showScreen('screen-expense-input');
      Screens.expenseInput.init();
    });

    // 소비 기록 완료 → 홈
    document.getElementById('btn-go-home-from-complete')?.addEventListener('click', () => {
      Router.showScreen('screen-home');
      Screens.home.render();
    });

    // 마이페이지 → 리포트
    document.getElementById('btn-view-report')?.addEventListener('click', () => {
      Router.showScreen('screen-report');
    });

    // 로그아웃 → 온보딩
    document.getElementById('btn-logout')?.addEventListener('click', () => {
      Router.showScreen('screen-onboarding');
    });

    // 뒤로가기 버튼들
    document.querySelectorAll('[data-back]').forEach(btn => {
      btn.addEventListener('click', () => Router.showScreen(btn.dataset.back));
    });

    // 샘플 데이터 초기화 (비어있을 때)
    if (DataService.getExpenses().length === 0) {
      this._initSampleData();
    }
  },

  _initSampleData() {
    [
      { amount: 4500, category: '식비', memo: '스타벅스 커피', createdAt: new Date().toISOString() },
      { amount: 52000, category: '쇼핑', memo: '무신사 스토어', createdAt: new Date(Date.now() - 86400000).toISOString() },
      { amount: 2800, category: '교통', memo: '광역버스 요금', createdAt: new Date(Date.now() - 345600000).toISOString() },
    ].forEach(e => DataService.saveExpense(e));
  },
};

document.addEventListener('DOMContentLoaded', () => App.init());
```

---

## 9. 화면 전환 방식

```
온보딩
  ↓ [시작하기] 버튼
로그인/회원가입
  ↓ [시작하기] / [카카오] / [Google] 버튼
홈 대시보드 ←————————————————→ 마이페이지
  ↓ [+ 소비 기록] FAB              ↓ [스마트 리포트 배너]
소비 기록 입력               나의 리포트
  ↓ [저장] 버튼
기록 완료
  ↓ [홈으로] 또는 하단 탭 Home
홈 대시보드
```

| 이동 | 트리거 | 함수 |
|---|---|---|
| 온보딩 → 로그인 | `#btn-start` click | `Router.showScreen('screen-login')` |
| 로그인 → 홈 | `#btn-login` / 소셜 버튼 click | `Router.showScreen('screen-home')` |
| 홈 → 소비 기록 | FAB `#btn-add-expense` click | `Router.showScreen('screen-expense-input')` |
| 소비 기록 → 기록 완료 | `#btn-save-expense` click | `Router.showScreen('screen-expense-complete')` |
| 기록 완료 → 홈 | 하단 탭 Home / 버튼 | `Router.showScreen('screen-home')` |
| 홈 → 마이페이지 | 하단 탭 Profile | `Router.showScreen('screen-profile')` |
| 마이페이지 → 리포트 | `#btn-view-report` click | `Router.showScreen('screen-report')` |
| 소비 기록 → 이전 | `←` 버튼 (`data-back="screen-home"`) | `Router.showScreen('screen-home')` |

---

## 10. 하단 탭 메뉴 표시/숨김 규칙

| 화면 | 하단 탭 | 이유 |
|---|---|---|
| 온보딩 | **숨김** | 로그인 전 단계 |
| 로그인/회원가입 | **숨김** | 로그인 전 단계 |
| 홈 대시보드 | **표시** (Home 활성) | 메인 탭 화면 |
| 소비 기록 입력 | **숨김** | 전용 입력 화면 (전체 화면 사용) |
| 기록 완료 | **표시** (Home 활성) | Figma 디자인 기준 |
| 마이페이지 | **표시** (Profile 활성) | 메인 탭 화면 |
| 나의 리포트 | **표시** (Home 활성) | Figma 디자인 기준 |

**구현 방식:**
- `Router.NAV_SCREENS` 배열에 탭을 표시할 화면 ID를 열거
- `showScreen()` 호출 시 배열 포함 여부로 `.bottom-nav--hidden` 토글
- 활성 탭은 `BottomNav.update(screenId)` 로 `data-screen` 속성 매칭

---

## 11. 모달/바텀시트 처리 방식

### 삭제 확인 모달
- **트리거:** 소비 내역 아이템 길게 누르기 또는 스와이프 삭제 버튼
- **표시:** `Modal.show('modal-delete-confirm')`
- **숨김 조건:**
  - [취소] 버튼 클릭
  - 오버레이 바깥 영역 클릭
  - [삭제] 버튼 클릭 후 처리 완료
- **z-index:** `200` (하단 탭 `100` 위)

### 향후 추가 모달 패턴 (공통)
```javascript
// 모달 열기
Modal.show('modal-id');
// 모달 닫기
Modal.hide('modal-id');
// 오버레이 클릭 시 닫기 — bindEvents()에서 처리
```

---

## 12. 샘플 데이터 구조

### 지출 항목 (`mc_expenses`)

```javascript
// LocalStorage 키: 'mc_expenses' (JSON Array)
[
  {
    id: 1719200000000,           // Date.now() — PK
    amount: 4500,                // 금액 (원, 정수)
    category: '식비',            // 카테고리명
    memo: '스타벅스 커피',        // 메모 (선택)
    createdAt: '2026-06-24T14:30:00.000Z', // ISO 8601
  },
  {
    id: 1719113600000,
    amount: 52000,
    category: '쇼핑',
    memo: '무신사 스토어',
    createdAt: '2026-06-23T11:00:00.000Z',
  },
  {
    id: 1718777600000,
    amount: 2800,
    category: '교통',
    memo: '광역버스 요금',
    createdAt: '2026-06-20T08:20:00.000Z',
  },
]
```

### 예산 (`mc_budget`)

```javascript
// LocalStorage 키: 'mc_budget' (JSON Object)
{
  total: 1700000,    // 이번 달 총 예산
  spent: 1245000,    // 현재 지출 합계
  month: '2026-06',  // 대상 월
}
```

### 사용자 (`mc_user`)

```javascript
// LocalStorage 키: 'mc_user' (JSON Object | null)
{
  id: 'local_user_001',
  name: '김지수',
  email: 'jisu.kim@example.com',
  points: 12450,
  goalAchievementRate: 85,
}
```

---

## 13. 이후 Supabase 연결을 고려한 구조

### 교체 지점

`DataService` 객체의 메서드 구현만 Supabase SDK 호출로 교체하면 된다. 나머지 코드(Router, Screens, UI)는 변경 없이 동작한다.

```javascript
// MVP (LocalStorage)
const DataService = {
  async getExpenses() {
    return JSON.parse(localStorage.getItem('mc_expenses') || '[]');
  },
  async saveExpense(expense) { /* localStorage 저장 */ },
  async deleteExpense(id) { /* localStorage 삭제 */ },
};

// Supabase 전환 후 (인터페이스 동일)
const DataService = {
  async getExpenses() {
    const { data } = await supabase.from('expenses').select('*').order('created_at', { ascending: false });
    return data;
  },
  async saveExpense(expense) {
    await supabase.from('expenses').insert(expense);
  },
  async deleteExpense(id) {
    await supabase.from('expenses').delete().eq('id', id);
  },
};
```

### Supabase 테이블 설계 (예정)

```sql
-- expenses 테이블
CREATE TABLE expenses (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id),
  amount INTEGER NOT NULL,
  category TEXT NOT NULL,
  memo TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- budgets 테이블
CREATE TABLE budgets (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id),
  total INTEGER NOT NULL,
  month TEXT NOT NULL,  -- 'YYYY-MM'
  UNIQUE (user_id, month)
);
```

---

## 14. 구현 순서

### Phase 1: 뼈대 구축 (Task 1~2)

**Task 1: HTML 기반 구조 + CSS 토큰 설정**
- index.html 파일 생성
- CDN 링크 삽입 (Pretendard, Poppins, Material Icons)
- CSS Custom Properties (Design Tokens) 전체 작성
- 기본 리셋, `.app`, `.screen`, `.screen--active` 스타일
- 7개 `<section>` 뼈대 + 모달 + 하단 탭 뼈대 HTML 작성
- `Router.showScreen()` + `BottomNav` 기본 동작 확인

**Task 2: 공통 컴포넌트 CSS 완성**
- `.card`, `.btn-primary`, `.btn-danger`, `.btn-social` 스타일
- `.input-field`, `.progress-bar`, `.badge` 스타일
- `.bottom-nav`, `.nav-item`, `.nav-item--active` 스타일
- `.modal-overlay`, `.modal-content`, `.modal-actions` 스타일

### Phase 2: 화면별 UI 구현 (Task 3~9)

**Task 3: 온보딩 화면**
- 배경 원형 그라디언트 장식
- 캐릭터 이미지 (300px 원형 프레임)
- 로고 + 헤드카피 + 서브카피
- "시작하기" pill 버튼 + "이미 계정이 있으신가요?" 링크
- 하단 페이지네이션 도트 (3개)
- 버튼 클릭 → 로그인 화면 이동

**Task 4: 로그인/회원가입 화면**
- 로고 헤더
- 로그인↔회원가입 탭 전환 UI
- 이메일/비밀번호 입력 필드
- "로그인 상태 유지" 체크박스 + "비밀번호 찾기" 링크
- "시작하기" 버튼 → 홈 이동
- 구분선 + 카카오/Google 소셜 버튼

**Task 5: 홈 대시보드 화면**
- 헤더 (로고 + 알림 아이콘)
- AI Coach 카드 (딥민트 배경)
- 2×2 그리드 카드 (이번 달 소비 / 건강 점수 / 목표 달성)
- 남은 예산 프로그레스 바 카드
- 최근 소비 내역 섹션 (동적 렌더링)
- + FAB 버튼 (우하단 고정)

**Task 6: 소비 기록 입력 화면**
- 뒤로가기 헤더
- 금액 입력 섹션 (₩ + 큰 숫자)
- 카테고리 4×2 그리드
- 메모 텍스트에어리어
- 커스텀 숫자 키패드 3×4
- 저장 버튼

**Task 7: 기록 완료 화면**
- 뒤로가기 헤더
- 캐릭터 이미지
- 체크 아이콘 + "기록되었습니다!" 타이틀
- 서브 메시지
- 하단 탭 표시 (Home 활성)

**Task 8: 마이페이지 화면**
- 헤더
- 프로필 카드 (아바타 + 이름 + 이메일 + 포인트/목표 달성률)
- 스마트 리포트 배너 (클릭 → 리포트 화면)
- 설정 메뉴 리스트 (알림 설정 / 데이터 보안)
- 로그아웃 버튼
- 버전 정보 푸터

**Task 9: 나의 리포트 화면**
- 헤더 + AI Monthly Report 레이블
- 소비 성향 진단 카드 (뱃지 + 성향 타이틀 + 설명 + 자제력/이행률 바)
- 2열 카드 (절약 제안 / 이번 달 목표 + 프로그레스)
- 추천 액션 플랜 3개 아이템
- 응원 메시지 카드
- "리포트 공유하기" CTA

### Phase 3: 인터랙션 완성 (Task 10~11)

**Task 10: 모달 및 삭제 기능**
- 삭제 확인 모달 HTML/CSS
- 소비 내역 아이템에 삭제 버튼 추가
- Modal.show/hide + DataService.deleteExpense 연결
- 삭제 후 홈 화면 갱신

**Task 11: 전체 화면 전환 검증 + 샘플 데이터**
- 모든 화면 전환 흐름 확인
- 샘플 데이터 자동 초기화 (`App._initSampleData()`)
- 홈 화면 동적 데이터 렌더링 확인
- 소비 기록 저장 → 완료 → 홈 리스트 갱신 확인

---

## 15. 테스트 체크리스트

### 화면 전환
- [ ] 온보딩 → "시작하기" → 로그인 화면 이동
- [ ] 온보딩 → "이미 계정이 있으신가요? 로그인" → 로그인 화면 이동
- [ ] 로그인 → "시작하기" → 홈 이동
- [ ] 로그인 → "카카오로 시작하기" → 홈 이동
- [ ] 로그인 → "Google로 시작하기" → 홈 이동
- [ ] 홈 → FAB(+) → 소비 기록 입력 이동
- [ ] 소비 기록 입력 → "←" → 홈 이동
- [ ] 소비 기록 → 저장 → 기록 완료 이동
- [ ] 기록 완료 → 하단 탭 Home → 홈 이동
- [ ] 홈 → 하단 탭 Profile → 마이페이지 이동
- [ ] 마이페이지 → "스마트 리포트 배너" → 리포트 이동
- [ ] 마이페이지 → "로그아웃" → 온보딩 이동

### 하단 탭 표시/숨김
- [ ] 온보딩: 하단 탭 숨김 확인
- [ ] 로그인: 하단 탭 숨김 확인
- [ ] 홈: 하단 탭 표시, Home 탭 활성 확인
- [ ] 소비 기록 입력: 하단 탭 숨김 확인
- [ ] 기록 완료: 하단 탭 표시, Home 탭 활성 확인
- [ ] 마이페이지: 하단 탭 표시, Profile 탭 활성 확인
- [ ] 리포트: 하단 탭 표시 확인

### 커스텀 키패드
- [ ] 숫자 키 클릭 시 금액 표시 업데이트
- [ ] "00" 키 클릭 → 두 자리 추가 (0에서는 동작 안 함)
- [ ] "⌫" 키 클릭 → 마지막 자리 삭제 (한 자리일 때 0으로)
- [ ] 9자리 초과 입력 방지
- [ ] 금액 0원 상태에서 저장 시 경고

### 카테고리 선택
- [ ] 카테고리 클릭 시 활성 상태 토글 (green pill)
- [ ] 다른 카테고리 클릭 시 이전 활성 해제
- [ ] 카테고리 미선택 상태에서 저장 시 경고

### LocalStorage 데이터
- [ ] 앱 최초 실행 시 샘플 데이터 3개 자동 생성
- [ ] 소비 기록 저장 후 홈 최근 내역에 반영
- [ ] 삭제 확인 → [삭제] 클릭 후 목록에서 제거
- [ ] 삭제 확인 → [취소] 클릭 시 목록 유지

### 모달
- [ ] 삭제 버튼 클릭 시 모달 표시
- [ ] [취소] 클릭 시 모달 닫힘
- [ ] 오버레이 클릭 시 모달 닫힘
- [ ] [삭제] 클릭 시 항목 삭제 + 모달 닫힘

### 반응형/접근성
- [ ] 390px / 430px 화면 폭에서 레이아웃 정상 확인
- [ ] 스크롤: 홈/리포트 등 긴 화면에서 스크롤 동작
- [ ] `role`, `aria-label` 등 시맨틱 속성 확인
- [ ] 탭 키보드 포커스 이동 확인 (nav-item tabindex="0")

### 디자인 일치
- [ ] 배경색 `#f4fbf4` 전체 적용
- [ ] 카드 배경 `#ffffff`, 테두리 `#dde4dd`, 반지름 24px
- [ ] 기본 버튼 딥그린 `#006c49`, pill 형태
- [ ] 활성 탭 민트그린 `#10b981` pill 배경
- [ ] AI Coach 카드 민트그린 `#10b981` 배경
- [ ] 하단 탭 4개: Home / Analysis / Goal / Profile
- [ ] Material Icons 아이콘 올바르게 표시
- [ ] Pretendard (한글), Poppins (로고/영문 타이틀) 폰트 적용
