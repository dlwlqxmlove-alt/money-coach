/* ============================================================
   recipe.js — DataService (LocalStorage 추상화) + 상수 + 유틸
   ============================================================ */

/* ── 카테고리 매핑 ────────────────────────────────────────── */
const CATEGORY_ICONS = {
  '식비':   'restaurant',
  '교통':   'directions_bus',
  '쇼핑':   'shopping_bag',
  '문화':   'movie',
  '생활':   'home_repair_service',
  '의료':   'medical_services',
  '기타':   'more_horiz',
};

const CATEGORY_COLORS = {
  '식비':   '#c4e7ff',
  '교통':   '#6ffbbe',
  '쇼핑':   '#ffdad7',
  '문화':   '#fce7b4',
  '생활':   '#e8f0e9',
  '의료':   '#fce4ec',
  '기타':   '#ede7f6',
};

const CATEGORY_LIST = ['식비', '교통', '쇼핑', '문화', '생활', '의료', '기타'];


/* ── DataService ──────────────────────────────────────────── */
const DataService = {
  KEYS: {
    USER:     'mc_user',
    EXPENSES: 'mc_expenses',
    GOAL:     'mc_goal',
  },

  /* 지출 내역 전체 조회 */
  getExpenses() {
    return JSON.parse(localStorage.getItem(this.KEYS.EXPENSES) || '[]');
  },

  /* 지출 저장 */
  saveExpense(expense) {
    const list = this.getExpenses();
    const { createdAt, ...rest } = expense;
    list.unshift({
      ...rest,
      id: Date.now(),
      createdAt: createdAt || new Date().toISOString(),
    });
    localStorage.setItem(this.KEYS.EXPENSES, JSON.stringify(list));
  },

  /* 지출 삭제 */
  deleteExpense(id) {
    const list = this.getExpenses().filter(e => e.id !== id);
    localStorage.setItem(this.KEYS.EXPENSES, JSON.stringify(list));
  },

  /* 목표 금액 조회 — 기본값 0 (하드코딩 없음) */
  getGoal() {
    return JSON.parse(
      localStorage.getItem(this.KEYS.GOAL) ||
      '{"targetAmount":0}'
    );
  },

  /* 목표 금액 저장 */
  saveGoal(goal) {
    localStorage.setItem(this.KEYS.GOAL, JSON.stringify(goal));
  },

  /* 특정 월(YYYY-MM) 지출 내역 조회 */
  getExpensesByMonth(yearMonth) {
    return this.getExpenses().filter(
      e => e.createdAt.slice(0, 7) === yearMonth
    );
  },

  /* 최근 N개월 지출 내역 조회 (이번 달 포함) */
  getRecentExpenses(months) {
    const cutoff = new Date();
    cutoff.setMonth(cutoff.getMonth() - months + 1);
    cutoff.setDate(1);
    cutoff.setHours(0, 0, 0, 0);
    return this.getExpenses().filter(e => new Date(e.createdAt) >= cutoff);
  },

  /* 지출 배열로 통계 계산 */
  calcStats(expenses) {
    const total = expenses.reduce((s, e) => s + e.amount, 0);
    const catMap = {};
    expenses.forEach(e => {
      catMap[e.category] = (catMap[e.category] || 0) + e.amount;
    });
    const categories = Object.entries(catMap)
      .sort(([, a], [, b]) => b - a)
      .map(([name, amount]) => ({
        name,
        amount,
        pct: total > 0 ? Math.round((amount / total) * 100) : 0,
      }));
    return {
      total,
      categories,
      topCategory: categories[0] ?? null,
    };
  },

  /* 사용자 조회 */
  getUser() {
    return JSON.parse(localStorage.getItem(this.KEYS.USER) || 'null');
  },

  /* 사용자 저장 */
  saveUser(user) {
    localStorage.setItem(this.KEYS.USER, JSON.stringify(user));
  },

  /* 전체 데이터 초기화 */
  clearAll() {
    Object.values(this.KEYS).forEach(k => localStorage.removeItem(k));
  },
};


/* ── 유틸리티 함수 ────────────────────────────────────────── */

/**
 * ISO 날짜 문자열 → 한국어 상대 날짜 표시
 */
function formatDate(isoString) {
  const d = new Date(isoString);
  const now = new Date();
  const diff = now - d;

  if (diff < 86400000) {
    const h = d.getHours();
    const m = String(d.getMinutes()).padStart(2, '0');
    const period = h < 12 ? '오전' : '오후';
    const h12 = h % 12 || 12;
    return `${period} ${h12}:${m}`;
  }
  if (diff < 172800000) return '어제';
  return `${d.getMonth() + 1}월 ${d.getDate()}일`;
}

/**
 * 숫자 → 원화 포맷 (예: 1245000 → "1,245,000원")
 */
function formatCurrency(amount) {
  return amount.toLocaleString('ko-KR') + '원';
}

/**
 * 소비 점수 계산 (예산 대비 지출 비율 기반)
 * @returns {number|null} 데이터 없으면 null
 */
function calcScore(spent, budgetTotal) {
  if (!budgetTotal || spent === 0) return null;
  const r = spent / budgetTotal;
  if (r <= 0.5)  return 95;
  if (r <= 0.7)  return 88;
  if (r <= 0.85) return 80;
  if (r <= 1.0)  return 72;
  return Math.max(45, Math.round(72 - (r - 1) * 60));
}
