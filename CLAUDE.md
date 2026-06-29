# CLAUDE.md

## Project Overview

프로젝트명: Money Coach (소비DNA)
플랫폼: Mobile Web App
기술스택: HTML, CSS, JavaScript (Vanilla JS)
디자인 스타일: Calm Finance / Modern Mobile UI
목표: 사용자의 소비 습관을 분석하고 개선을 돕는 AI 소비 코치 서비스

---

## Design Principles

### Core Keywords
- 따뜻함 (Warm)
- 신뢰감 (Trust)
- 성장 (Growth)
- 긍정적 피드백 (Positive Feedback)
- 심리적 안정감 (Peace of Mind)

### UX Principles
- 사용자를 비난하지 않는다.
- 소비 습관 개선을 응원한다.
- 숫자보다 인사이트를 강조한다.
- 여백을 충분히 활용한다.
- 카드 중심 UI를 사용한다.
- 작은 성취도 적극적으로 축하한다.

---

## Typography

### Font Rules

한글 UI
- Pretendard 사용

영문 로고
- Poppins 사용

주요 영문 타이틀
- Poppins 사용

본문
- Pretendard 사용

### CDN

```html
<link rel="preconnect" href="https://cdn.jsdelivr.net" />
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/pretendard/dist/web/static/pretendard.css" />

<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap" rel="stylesheet">
```

### CSS

```css
:root{
  --font-kor: "Pretendard", sans-serif;
  --font-eng: "Poppins", sans-serif;
}

body{
  font-family: var(--font-kor);
}

.logo,
.brand-title,
.hero-title{
  font-family: var(--font-eng);
}
```

---

## Color System

```css
:root{
  --primary:#10B981;
  --primary-dark:#059669;

  --secondary:#38BDF8;

  --bg:#FAFFFE;
  --surface:#FFFFFF;

  --text:#1C1917;
  --text-secondary:#78716C;

  --border:#E7E5E4;

  --success:#10B981;
  --warning:#F59E0B;
  --error:#EF4444;
  --info:#38BDF8;
}
```

---

## Layout

### Mobile First

기준 폭
- 390px
- 393px
- 430px

최대 폭

```css
.app{
  max-width:430px;
  margin:0 auto;
  min-height:100vh;
}
```

### Spacing

8px Grid System

```text
8
16
24
32
40
48
64
80
96
```

---

## Border Radius

```css
--radius-sm:6px;
--radius-md:12px;
--radius-lg:16px;
--radius-xl:24px;
--radius-full:9999px;
```

---

## Shadow

```css
--shadow-sm:0 1px 3px rgba(28,25,23,.06);
--shadow-md:0 4px 12px rgba(28,25,23,.08);
--shadow-lg:0 8px 24px rgba(28,25,23,.10);
```

절대 강한 그림자를 사용하지 않는다.

---

## UI Structure

### Splash

구성
- 캐릭터 일러스트
- 앱 로고
- 소개 문구
- 시작하기 버튼

### Login

구성
- 이메일 로그인
- 카카오 로그인
- Google 로그인
- 회원가입

### Home

구성
- AI 코칭 카드
- 이번 달 소비 카드
- 소비 점수 카드
- 절약 금액 카드
- 최근 소비 내역
- 빠른 입력 버튼

홈 화면이 앱의 핵심 대시보드 역할을 수행한다.

---

## Expense Input

구성
- 금액 입력
- 카테고리 선택
- 메모 입력
- 저장

특징
- 입력 단계 최소화
- 한 손 사용 최적화

---

## Analytics

구성
- 소비 분석
- 카테고리 분석
- 원형 차트
- 절약 제안
- AI 리포트

시각화는 단순하고 직관적으로 구성한다.

---

## Goals

구성
- 월간 목표
- 진행률
- 남은 금액
- 달성률

성공 상태는 Mint Green 중심으로 표현한다.

---

## Profile

구성
- 사용자 정보
- 소비 유형
- 설정
- 로그아웃

---

## Components

### Primary Button

```css
.btn-primary{
  height:48px;
  border:none;
  border-radius:12px;
  background:#10B981;
  color:#fff;
  font-weight:600;
}
```

### Card

```css
.card{
  background:#fff;
  border:1px solid #E7E5E4;
  border-radius:16px;
  box-shadow:0 1px 3px rgba(28,25,23,.06);
}
```

### Input

```css
.input{
  height:44px;
  border-radius:12px;
  border:1.5px solid #D6D3D1;
}
```

---

## Bottom Navigation

메뉴

- Home
- Analysis
- Goal
- Profile

고정 하단 네비게이션 사용

```css
position:fixed;
bottom:0;
left:50%;
transform:translateX(-50%);
``

---

## Tone & Voice

좋은 예

- 좋은 소비 습관이 만들어지고 있어요.
- 지난주보다 더 좋아졌어요.
- 목표에 가까워지고 있어요.
- 이번 주 소비 점수는 82점이에요.

사용 금지

- 과소비했습니다.
- 위험합니다.
- 실패했습니다.
- 지출이 너무 많습니다.

항상 코치처럼 말한다.

---

## Development Rules

- HTML Semantic Tag 사용
- CSS는 Component 기반 작성
- Mobile First
- Accessibility 고려
- Vanilla JavaScript 사용
- 불필요한 라이브러리 사용 금지
- 로컬스토리지 기반 MVP 우선 개발
- 반응형은 모바일 우선 후 태블릿 대응

---

## Reference UI

현재 피그마 디자인 기준

1. Splash
2. Login
3. Home Dashboard
4. Expense Input
5. Success Screen
6. Analytics
7. Goal Management
8. Profile
9. AI Monthly Report

전체 UI는 카드 기반 구조와 Mint Green 중심의 Calm Finance 디자인을 유지한다.
