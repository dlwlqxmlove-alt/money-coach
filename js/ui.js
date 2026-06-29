/* ============================================================
   ui.js — 화면별 렌더링 함수 + 커스텀 숫자 키패드
   의존: recipe.js (DataService, 상수, formatDate, formatCurrency, calcScore)
   ============================================================ */

/* ── Toast (알림 메시지) ──────────────────────────────────── */
const Toast = {
  _container: null,

  _get() {
    if (!this._container) this._container = document.getElementById('toast-container');
    return this._container;
  },

  show(message, type = 'default', duration = 3000) {
    const container = this._get();
    if (!container) return;

    const iconMap = { success: 'check_circle', error: 'error_outline', info: 'info', default: 'notifications' };
    const toast = document.createElement('div');
    toast.className = `toast${type !== 'default' ? ` toast--${type}` : ''}`;
    toast.innerHTML = `<span class="material-icons">${iconMap[type] || iconMap.default}</span><span>${message}</span>`;
    container.appendChild(toast);

    requestAnimationFrame(() => requestAnimationFrame(() => toast.classList.add('toast--visible')));
    setTimeout(() => {
      toast.classList.remove('toast--visible');
      setTimeout(() => toast.remove(), 350);
    }, duration);
  },

  success(msg, d) { this.show(msg, 'success', d); },
  error(msg, d)   { this.show(msg, 'error', d); },
  info(msg, d)    { this.show(msg, 'info', d); },
};


/* ── NumPad (커스텀 숫자 키패드) ─────────────────────────── */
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

  reset() {
    this._value = '0';
    this._render();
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


/* ── Screens — 화면별 초기화 · 렌더링 ───────────────────── */
const Screens = {

  /* ── 홈 대시보드 ──────────────────────────────────────── */
  home: {
    render() {
      const now       = new Date();
      const yearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      const monthExp  = DataService.getExpensesByMonth(yearMonth);

      /* 인사말 */
      const user = DataService.getUser();
      const greetEl = document.getElementById('home-greeting');
      if (greetEl) {
        const h = now.getHours();
        const timeGreet = h < 12 ? '좋은 아침이에요' : h < 18 ? '안녕하세요' : '좋은 저녁이에요';
        greetEl.textContent = user?.name
          ? `${timeGreet}, ${user.name}님! 👋`
          : `${timeGreet}! 👋`;
      }

      /* AI 메시지 */
      const aiMsgEl = document.getElementById('home-ai-message');
      if (aiMsgEl) {
        const msgs = [
          '좋은 소비 습관이 만들어지고 있어요. 지난주보다 더 좋아졌어요! 🎉',
          '작은 기록이 큰 변화를 만들어요. 오늘도 소비를 기록해봐요 🌱',
          '목표에 가까워지고 있어요. 계속 유지해봐요! 💪',
          '현명한 소비 습관은 하루하루 쌓여가요. 잘 하고 있어요 ✨',
        ];
        aiMsgEl.textContent = msgs[now.getDate() % msgs.length];
      }
      const allExp    = DataService.getExpenses();
      const goal      = DataService.getGoal();
      const spent     = monthExp.reduce((s, e) => s + e.amount, 0);
      const hasData   = monthExp.length > 0;
      const hasGoal   = goal.targetAmount > 0;
      const pct       = hasGoal
        ? Math.min(Math.round((spent / goal.targetAmount) * 100), 100)
        : 0;

      /* 이번 달 소비 총액 */
      const totalEl = document.getElementById('monthly-total');
      if (totalEl) totalEl.textContent = hasData ? formatCurrency(spent) : '기록 없음';

      /* 예산 사용률 문구 */
      const subEl = document.getElementById('budget-sub');
      if (subEl) {
        if (!hasData) {
          subEl.textContent = '아직 소비 기록이 없어요';
        } else if (!hasGoal) {
          subEl.textContent = '목표 금액을 설정해보세요';
        } else {
          subEl.textContent = `예산의 ${pct}% 사용했어요`;
        }
      }

      /* 남은 예산 */
      const remainEl = document.getElementById('budget-remain');
      if (remainEl) {
        remainEl.textContent = (hasData && hasGoal)
          ? formatCurrency(Math.max(0, goal.targetAmount - spent))
          : '-';
      }

      /* 예산 프로그레스 바 */
      const fillEl = document.getElementById('budget-progress-fill');
      if (fillEl) fillEl.style.width = `${pct}%`;

      /* 소비 점수 */
      const scoreEl = document.getElementById('score-value');
      if (scoreEl) {
        const sc = calcScore(spent, goal.targetAmount);
        scoreEl.textContent = sc !== null ? `${sc}점` : '-';
      }
      const scoreTrendEl = document.getElementById('score-trend');
      if (scoreTrendEl) scoreTrendEl.style.display = hasData ? '' : 'none';

      /* 절약 금액 */
      const savingEl = document.getElementById('saving-value');
      if (savingEl) {
        const saving = (hasGoal && goal.targetAmount > spent) ? goal.targetAmount - spent : 0;
        savingEl.textContent = (hasData && hasGoal) ? formatCurrency(saving) : '-';
      }

      /* 최근 소비 내역 */
      const listEl = document.getElementById('expense-list-home');
      if (!listEl) return;

      if (allExp.length === 0) {
        listEl.innerHTML = `
          <p style="text-align:center;color:var(--color-text-muted);
                    padding:var(--sp-8) 0;font-size:14px;">
            아직 기록된 소비가 없어요
          </p>`;
        return;
      }

      listEl.innerHTML = allExp.slice(0, 3).map(e => `
        <div class="expense-item" data-id="${e.id}">
          <div class="expense-icon"
               style="background:${CATEGORY_COLORS[e.category] || '#e8f0e9'}">
            <span class="material-icons">
              ${CATEGORY_ICONS[e.category] || 'more_horiz'}
            </span>
          </div>
          <div class="expense-info">
            <p class="expense-name">${e.memo || e.category}</p>
            <p class="expense-meta">${e.category} · ${formatDate(e.createdAt)}</p>
          </div>
          <p class="expense-amount">-${formatCurrency(e.amount)}</p>
        </div>
      `).join('');
    },
  },


  /* ── 소비 기록 입력 ───────────────────────────────────── */
  expenseInput: {
    selectedCategory: null,

    init() {
      this.selectedCategory = null;
      NumPad.init(document.getElementById('amount-display'));
      NumPad.bindEvents();
      this._bindCategoryEvents();
      this._bindSaveEvent();
      /* 날짜 기본값 오늘 */
      const dateEl = document.getElementById('expense-date');
      if (dateEl) {
        const today = new Date();
        dateEl.value = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
      }
      /* 카테고리 선택 초기화 */
      document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('category-btn--active'));
      const memoEl = document.getElementById('expense-memo');
      if (memoEl) memoEl.value = '';
    },

    _bindCategoryEvents() {
      document.querySelectorAll('.category-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('.category-btn').forEach(b =>
            b.classList.remove('category-btn--active')
          );
          btn.classList.add('category-btn--active');
          this.selectedCategory = btn.dataset.category;
        });
      });
    },

    _bindSaveEvent() {
      const saveBtn = document.getElementById('btn-save-expense');
      if (!saveBtn) return;

      saveBtn.addEventListener('click', () => {
        const amount = NumPad.getValue();
        const memo   = document.getElementById('expense-memo')?.value.trim() || '';
        const dateEl = document.getElementById('expense-date');
        const selectedDate = dateEl?.value;

        if (amount === 0) {
          Toast.error('금액을 입력해주세요.');
          return;
        }
        if (!this.selectedCategory) {
          Toast.error('카테고리를 선택해주세요.');
          return;
        }

        const createdAt = selectedDate
          ? new Date(selectedDate + 'T12:00:00').toISOString()
          : new Date().toISOString();

        DataService.saveExpense({ amount, category: this.selectedCategory, memo, createdAt });
        Router.showScreen('screen-expense-complete');
      });
    },
  },


  /* ── 마이페이지 ───────────────────────────────────────── */
  profile: {
    render() {
      const user = DataService.getUser();
      if (!user) return;

      const nameEl  = document.getElementById('profile-name');
      const emailEl = document.getElementById('profile-email');
      if (nameEl)  nameEl.textContent  = user.name  || '사용자';
      if (emailEl) emailEl.textContent = user.email || '-';

      /* 포인트: 기록 1건 = 10P */
      const allExp = DataService.getExpenses();
      const points = allExp.length * 10;
      const pointsEl = document.getElementById('profile-points');
      if (pointsEl) pointsEl.textContent = `${points.toLocaleString('ko-KR')}P`;

      /* 목표 달성률: 이번 달 소비 / 목표금액 */
      const now = new Date();
      const yearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      const monthExp  = DataService.getExpensesByMonth(yearMonth);
      const goal      = DataService.getGoal();
      const spent     = monthExp.reduce((s, e) => s + e.amount, 0);
      const goalPct   = goal.targetAmount > 0
        ? Math.min(Math.round((spent / goal.targetAmount) * 100), 100)
        : 0;
      const goalRateEl = document.getElementById('profile-goal-rate');
      if (goalRateEl) goalRateEl.textContent = goal.targetAmount > 0 ? `${goalPct}%` : '-';

      /* 기록 유지일: 소비가 있었던 날짜 수 */
      const recordDays = new Set(allExp.map(e => e.createdAt.slice(0, 10))).size;
      const daysEl = document.getElementById('profile-record-days');
      if (daysEl) daysEl.textContent = `${recordDays}일`;
    },
  },


  /* ── 목표 관리 ────────────────────────────────────────── */
  goal: {
    render() {
      const now       = new Date();
      const yearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      const monthExp  = DataService.getExpensesByMonth(yearMonth);
      const goal      = DataService.getGoal();
      const spent     = monthExp.reduce((s, e) => s + e.amount, 0);
      const target    = goal.targetAmount;
      const hasGoal   = target > 0;
      const hasData   = monthExp.length > 0;
      const pct       = hasGoal ? Math.min(Math.round((spent / target) * 100), 100) : 0;
      const remain    = hasGoal ? Math.max(0, target - spent) : 0;

      /* 월 라벨 */
      const monthLabelEl = document.getElementById('goal-month-label');
      if (monthLabelEl) monthLabelEl.textContent = `${now.getMonth() + 1}월 예산 달성률`;

      /* 도넛 차트 */
      const donutPctEl    = document.getElementById('goal-donut-pct');
      const donutStrokeEl = document.getElementById('goal-donut-stroke');
      if (donutPctEl) donutPctEl.textContent = hasGoal ? `${pct}%` : '-';
      if (donutStrokeEl) {
        const circumference = 351.86;
        const offset = hasGoal ? circumference * (1 - pct / 100) : circumference;
        donutStrokeEl.setAttribute('stroke-dashoffset', offset.toFixed(1));
      }

      /* 통계 수치 */
      const targetEl = document.getElementById('goal-target-amount');
      const spentEl  = document.getElementById('goal-spent-amount');
      const remainEl = document.getElementById('goal-remain-amount');
      if (targetEl) targetEl.textContent = hasGoal  ? formatCurrency(target) : '미설정';
      if (spentEl)  spentEl.textContent  = hasData  ? formatCurrency(spent)  : '-';
      if (remainEl) remainEl.textContent = hasGoal  ? formatCurrency(remain) : '-';

      /* 배지 */
      const badgeEl = document.getElementById('goal-badge');
      if (badgeEl) {
        if (!hasGoal) {
          badgeEl.textContent = '목표 미설정';
          badgeEl.className   = 'badge badge--neutral';
        } else if (pct >= 100) {
          badgeEl.textContent = '예산 초과';
          badgeEl.className   = 'badge badge--danger';
        } else if (pct >= 80) {
          badgeEl.textContent = '거의 다 왔어요';
          badgeEl.className   = 'badge badge--warning';
        } else {
          badgeEl.textContent = '목표에 가까워요';
          badgeEl.className   = 'badge badge--success';
        }
      }

      /* 프로그레스 바 */
      const fillEl    = document.getElementById('goal-progress-fill');
      const labelEl   = document.getElementById('goal-progress-label');
      const pctLblEl  = document.getElementById('goal-progress-pct');
      if (fillEl)   fillEl.style.width = `${pct}%`;
      if (labelEl)  labelEl.textContent = hasGoal
        ? `사용 ${formatCurrency(spent)} / 예산 ${formatCurrency(target)}`
        : '목표 금액을 설정해주세요';
      if (pctLblEl) pctLblEl.textContent = hasGoal ? `${pct}%` : '-';

      /* AI 코치 메시지 */
      const aiMsgEl = document.getElementById('goal-ai-coach-msg');
      if (aiMsgEl) {
        if (!hasGoal) {
          aiMsgEl.textContent = '목표 금액을 설정하면 달성률을 확인할 수 있어요!';
        } else if (pct >= 100) {
          aiMsgEl.textContent = '이번 달 예산을 초과했어요. 다음 달엔 더 잘할 수 있어요 💪';
        } else if (pct >= 80) {
          aiMsgEl.textContent = `남은 예산이 ${formatCurrency(remain)}이에요. 조금만 더 신경 써볼까요?`;
        } else {
          aiMsgEl.textContent = `목표에 가까워지고 있어요. 남은 예산 ${formatCurrency(remain)} 잘 지켜봐요!`;
        }
      }
    },

    _bindGoalEdit() {
      const openModal = () => {
        const goal  = DataService.getGoal();
        const input = document.getElementById('goal-amount-input');
        if (input) input.value = goal.targetAmount > 0 ? goal.targetAmount : '';
        Modal.show('modal-goal-edit');
      };

      /* 헤더 편집 버튼 + 본문 CTA 버튼 둘 다 연결 */
      document.getElementById('btn-edit-goal')?.addEventListener('click', openModal);
      document.getElementById('btn-edit-goal-body')?.addEventListener('click', openModal);

      document.getElementById('btn-save-goal')?.addEventListener('click', () => {
        const input  = document.getElementById('goal-amount-input');
        const amount = parseInt(input?.value || '0', 10);
        if (!input?.value || isNaN(amount) || amount <= 0) {
          alert('올바른 금액을 입력해주세요.');
          return;
        }
        DataService.saveGoal({ targetAmount: amount });
        Modal.hide('modal-goal-edit');
        Screens.goal.render();
        Screens.home.render();
      });

      document.getElementById('btn-cancel-goal')?.addEventListener('click', () => {
        Modal.hide('modal-goal-edit');
      });

      document.getElementById('modal-goal-edit')?.addEventListener('click', e => {
        if (e.target === e.currentTarget) Modal.hide('modal-goal-edit');
      });
    },
  },


  /* ── 월간 리포트 ──────────────────────────────────────── */
  report: {
    render() {
      const now       = new Date();
      const yearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      const monthExp  = DataService.getExpensesByMonth(yearMonth);
      const goal      = DataService.getGoal();
      const spent     = monthExp.reduce((s, e) => s + e.amount, 0);
      const hasData   = monthExp.length > 0;
      const hasGoal   = goal.targetAmount > 0;
      const saving    = (hasGoal && goal.targetAmount > spent) ? goal.targetAmount - spent : 0;
      const goalPct   = hasGoal ? Math.min(Math.round((spent / goal.targetAmount) * 100), 100) : 0;
      const score     = calcScore(spent, goal.targetAmount);

      const monthLabelEl = document.getElementById('report-month-label');
      const scoreNumEl   = document.getElementById('report-score-num');
      const scoreBadgeEl = document.getElementById('report-score-badge');
      const totalEl      = document.getElementById('report-total');
      const savingEl     = document.getElementById('report-saving');
      const countEl      = document.getElementById('report-count');
      const goalRateEl   = document.getElementById('report-goal-rate');

      if (monthLabelEl) monthLabelEl.textContent = `${now.getFullYear()}년 ${now.getMonth() + 1}월`;
      if (scoreNumEl)   scoreNumEl.textContent   = score !== null ? score : '-';
      if (scoreBadgeEl) scoreBadgeEl.textContent = score !== null ? `소비 점수 ${score}점` : '목표를 설정해보세요';
      if (totalEl)      totalEl.textContent      = hasData ? formatCurrency(spent) : '-';
      if (savingEl)     savingEl.textContent     = (hasData && hasGoal) ? formatCurrency(saving) : '-';
      if (countEl)      countEl.textContent      = hasData ? `${monthExp.length}회` : '-';
      if (goalRateEl)   goalRateEl.textContent   = hasGoal ? `${goalPct}%` : '-';
    },
  },


  /* ── 소비 분석 ────────────────────────────────────────── */
  analytics: {
    currentPeriod: 'current',
    customYm: null,

    /* 필터 버튼 이벤트 바인딩 (App.init 시 1회 호출) */
    _bindFilters() {
      document.querySelectorAll('.filter-chip[data-period]').forEach(btn => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('.filter-chip[data-period]')
            .forEach(b => b.classList.remove('filter-chip--active'));
          btn.classList.add('filter-chip--active');
          this.render(btn.dataset.period);
        });
      });

      /* 달력 아이콘 → 커스텀 월 선택 모달 */
      document.getElementById('btn-analytics-calendar')
        ?.addEventListener('click', () => MonthPicker.open());
    },

    /* 기간별 렌더링 */
    render(period) {
      if (period) this.currentPeriod = period;

      const now = new Date();
      let expenses, periodLabel, dayCount;

      switch (this.currentPeriod) {
        case 'prev': {
          const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
          const ym   = `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, '0')}`;
          expenses    = DataService.getExpensesByMonth(ym);
          periodLabel = `${prev.getMonth() + 1}월 총 소비`;
          /* 지난달 말일 = 이번달 0일 */
          dayCount = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
          break;
        }
        case '3m':
          expenses    = DataService.getRecentExpenses(3);
          periodLabel = '3개월 총 소비';
          dayCount    = 90;
          break;
        case '6m':
          expenses    = DataService.getRecentExpenses(6);
          periodLabel = '6개월 총 소비';
          dayCount    = 180;
          break;
        case 'custom': {
          const ym = this.customYm;
          expenses = DataService.getExpensesByMonth(ym);
          const [cy, cm] = ym.split('-').map(Number);
          periodLabel = `${cy}년 ${cm}월 총 소비`;
          dayCount = new Date(cy, cm, 0).getDate();
          break;
        }
        default: { /* 'current' */
          const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
          expenses    = DataService.getExpensesByMonth(ym);
          periodLabel = `${now.getMonth() + 1}월 총 소비`;
          dayCount    = now.getDate();
          break;
        }
      }

      const stats   = DataService.calcStats(expenses);
      const hasData = expenses.length > 0;

      /* Empty state 토글 */
      const emptyEl = document.getElementById('analytics-empty');
      const dataEl  = document.getElementById('analytics-data');
      if (emptyEl) emptyEl.style.display = hasData ? 'none' : '';
      if (dataEl)  dataEl.style.display  = hasData ? '' : 'none';

      if (!hasData) return;

      /* 기간 라벨 & 총액 */
      const labelEl = document.getElementById('analytics-period-label');
      if (labelEl) labelEl.textContent = periodLabel;

      const totalEl = document.getElementById('analytics-total-val');
      if (totalEl) totalEl.textContent = formatCurrency(stats.total);

      const subEl = document.getElementById('analytics-total-sub');
      if (subEl) subEl.textContent = `${expenses.length}건의 소비를 기록했어요`;

      /* 최대 지출 카테고리 */
      const topNameEl = document.getElementById('analytics-top-name');
      const topAmtEl  = document.getElementById('analytics-top-amt');
      if (topNameEl) topNameEl.textContent = stats.topCategory ? stats.topCategory.name : '-';
      if (topAmtEl)  topAmtEl.textContent  = stats.topCategory
        ? formatCurrency(stats.topCategory.amount) : '-';

      /* 평균 일 지출 */
      const avgEl = document.getElementById('analytics-avg-val');
      if (avgEl) {
        const avg = dayCount > 0 ? Math.round(stats.total / dayCount) : 0;
        avgEl.textContent = formatCurrency(avg);
      }

      /* 카테고리 목록 */
      const catListEl = document.getElementById('analytics-cat-list');
      if (catListEl) {
        if (stats.categories.length === 0) {
          catListEl.innerHTML =
            `<p style="padding:16px 0;color:var(--color-text-muted);font-size:14px;
                       text-align:center;">카테고리 데이터가 없어요</p>`;
        } else {
          catListEl.innerHTML = stats.categories.map(cat => `
            <div class="analytics-cat-row">
              <div class="analytics-cat-icon"
                   style="background:${CATEGORY_COLORS[cat.name] || 'var(--color-border)'}">
                <span class="material-icons">
                  ${CATEGORY_ICONS[cat.name] || 'more_horiz'}
                </span>
              </div>
              <div class="analytics-cat-body">
                <p class="analytics-cat-name">${cat.name}</p>
                <div class="analytics-cat-bar-row">
                  <div class="progress-bar progress-bar--sm" style="flex:1;">
                    <div class="progress-fill" style="width:${cat.pct}%;"></div>
                  </div>
                  <span class="analytics-cat-pct">${cat.pct}%</span>
                </div>
              </div>
              <span class="analytics-cat-amount">${formatCurrency(cat.amount)}</span>
            </div>
          `).join('');
        }
      }

      /* AI 절약 제안 */
      const aiMsgEl = document.getElementById('analytics-ai-msg');
      if (aiMsgEl) {
        if (stats.topCategory) {
          const saving = formatCurrency(Math.round(stats.topCategory.amount * 0.1));
          aiMsgEl.textContent =
            `${stats.topCategory.name} 지출을 10% 줄이면 ${saving}를 아낄 수 있어요!`;
        } else {
          aiMsgEl.textContent = '소비를 기록하면 AI가 절약 방법을 알려드릴게요!';
        }
      }
    },
  },


  /* ── 소비 내역 목록 ──────────────────────────────────────── */
  expenseList: {
    currentCatFilter: 'all',
    currentDateFilter: 'current',
    searchQuery: '',

    init() {
      this.currentCatFilter = 'all';
      this.currentDateFilter = 'current';
      this.searchQuery = '';

      /* 필터 칩 초기화 */
      document.querySelectorAll('[data-cat-filter]').forEach(b =>
        b.classList.toggle('filter-chip--active', b.dataset.catFilter === 'all')
      );
      document.querySelectorAll('[data-date-filter]').forEach(b =>
        b.classList.toggle('filter-chip--active', b.dataset.dateFilter === 'current')
      );
      const searchInput = document.getElementById('expense-search-input');
      if (searchInput) searchInput.value = '';

      this.render();
    },

    render() {
      let expenses = DataService.getExpenses();
      const now = new Date();

      /* 날짜 필터 */
      if (this.currentDateFilter === 'current') {
        const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        expenses = expenses.filter(e => e.createdAt.slice(0, 7) === ym);
      } else if (this.currentDateFilter === 'prev') {
        const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const ym = `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, '0')}`;
        expenses = expenses.filter(e => e.createdAt.slice(0, 7) === ym);
      }

      /* 카테고리 필터 */
      if (this.currentCatFilter !== 'all') {
        expenses = expenses.filter(e => e.category === this.currentCatFilter);
      }

      /* 검색 필터 */
      if (this.searchQuery) {
        const q = this.searchQuery.toLowerCase();
        expenses = expenses.filter(e =>
          (e.memo || '').toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q)
        );
      }

      /* 요약 업데이트 */
      const countEl = document.getElementById('expense-list-count');
      const totalEl = document.getElementById('expense-list-total');
      if (countEl) countEl.textContent = expenses.length;
      const total = expenses.reduce((s, e) => s + e.amount, 0);
      if (totalEl) totalEl.textContent = formatCurrency(total);

      /* 목록 렌더링 */
      const listEl = document.getElementById('expense-list-full');
      if (!listEl) return;

      if (expenses.length === 0) {
        listEl.innerHTML = `
          <div class="empty-state" style="padding:var(--sp-12) 0;">
            <div class="empty-state__icon-wrap">
              <span class="material-icons" style="font-size:40px;color:var(--color-text-muted);">receipt_long</span>
            </div>
            <p class="empty-state__title">소비 내역이 없어요</p>
            <p class="empty-state__desc">선택한 기간과 카테고리에<br>해당하는 내역이 없어요</p>
          </div>`;
        return;
      }

      listEl.innerHTML = expenses.map(e => `
        <div class="expense-item" data-id="${e.id}">
          <div class="expense-icon" style="background:${CATEGORY_COLORS[e.category] || '#e8f0e9'}">
            <span class="material-icons">${CATEGORY_ICONS[e.category] || 'more_horiz'}</span>
          </div>
          <div class="expense-info">
            <p class="expense-name">${e.memo || e.category}</p>
            <p class="expense-meta">${e.category} · ${formatDate(e.createdAt)}</p>
          </div>
          <p class="expense-amount">-${formatCurrency(e.amount)}</p>
          <button class="expense-item__delete" data-delete-id="${e.id}" aria-label="삭제">
            <span class="material-icons">delete_outline</span>
          </button>
        </div>
      `).join('');

      /* 삭제 버튼 이벤트 */
      listEl.querySelectorAll('[data-delete-id]').forEach(btn => {
        btn.addEventListener('click', ev => {
          ev.stopPropagation();
          Modal.confirmDelete(parseInt(btn.dataset.deleteId, 10));
        });
      });
    },
  },


  /* ── AI 코치 ─────────────────────────────────────────────── */
  aiCoach: {
    render() {
      const now       = new Date();
      const yearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      const monthExp  = DataService.getExpensesByMonth(yearMonth);
      const allExp    = DataService.getExpenses();
      const goal      = DataService.getGoal();
      const spent     = monthExp.reduce((s, e) => s + e.amount, 0);
      const stats     = DataService.calcStats(monthExp);

      const cardsEl = document.getElementById('ai-coach-cards');
      if (!cardsEl) return;

      const msgs = this._generateMessages(monthExp, allExp, goal, spent, stats);
      cardsEl.innerHTML = msgs.map((m, i) => `
        <div class="coach-card" style="animation-delay:${i * 0.07}s;">
          <div class="coach-card__icon-wrap" style="background:${m.color};">
            <span class="material-icons">${m.icon}</span>
          </div>
          <div class="coach-card__body">
            <p class="coach-card__title">${m.title}</p>
            <p class="coach-card__message">${m.message}</p>
          </div>
        </div>
      `).join('');
    },

    _generateMessages(monthExp, allExp, goal, spent, stats) {
      const msgs = [];
      const target  = goal.targetAmount;
      const hasGoal = target > 0;
      const hasData = monthExp.length > 0;

      if (!hasData) {
        msgs.push({
          icon: 'emoji_events', color: '#10B981',
          title: '소비 기록을 시작해보세요!',
          message: '첫 번째 소비를 기록하면 AI 코치가 분석을 시작해요. 작은 기록이 큰 변화를 만들어요 🌱',
        });
        msgs.push({
          icon: 'track_changes', color: '#38BDF8',
          title: '목표 금액을 설정해보세요',
          message: '월 예산을 설정하면 소비 달성률을 실시간으로 확인할 수 있어요. 목표가 있으면 절약이 더 쉬워져요!',
        });
      } else {
        if (hasGoal) {
          const pct = Math.min(Math.round((spent / target) * 100), 100);
          if (pct <= 50) {
            msgs.push({ icon: 'savings', color: '#10B981',
              title: '예산 관리를 잘 하고 있어요!',
              message: `이번 달 예산의 ${pct}%만 사용했어요. 절약 습관이 잘 잡혀가고 있어요 🎉`,
            });
          } else if (pct <= 80) {
            msgs.push({ icon: 'speed', color: '#38BDF8',
              title: '목표에 가까워지고 있어요',
              message: `이번 달 예산의 ${pct}%를 사용했어요. 남은 ${formatCurrency(target - spent)} 현명하게 사용해봐요.`,
            });
          } else if (pct < 100) {
            msgs.push({ icon: 'tips_and_updates', color: '#F59E0B',
              title: '조금만 더 절약해봐요',
              message: `예산의 ${pct}%를 사용했어요. 남은 ${formatCurrency(Math.max(0, target - spent))}으로 한 달을 잘 마무리해봐요!`,
            });
          } else {
            msgs.push({ icon: 'insights', color: '#F59E0B',
              title: '다음 달에는 더 잘할 수 있어요!',
              message: '이번 달 예산을 초과했지만 괜찮아요. 기록을 유지하면서 다음 달 예산 계획을 세워봐요 💪',
            });
          }
        } else {
          msgs.push({ icon: 'track_changes', color: '#38BDF8',
            title: '목표 금액을 설정해보세요',
            message: '월 예산을 설정하면 소비 달성률을 실시간으로 확인할 수 있어요!',
          });
        }

        if (stats.topCategory) {
          msgs.push({ icon: 'lightbulb', color: '#F59E0B',
            title: `${stats.topCategory.name} 지출이 가장 많아요`,
            message: `이번 달 ${stats.topCategory.name} 지출이 ${formatCurrency(stats.topCategory.amount)}예요. 10%만 줄여도 ${formatCurrency(Math.round(stats.topCategory.amount * 0.1))}를 절약할 수 있어요!`,
          });
        }

        if (allExp.length >= 5) {
          msgs.push({ icon: 'local_fire_department', color: '#EF4444',
            title: '꾸준한 기록이 최고예요!',
            message: `총 ${allExp.length}번의 소비를 기록했어요. 이런 꾸준함이 현명한 소비 습관을 만들어요 🔥`,
          });
        }

        const recordDays = new Set(allExp.map(e => e.createdAt.slice(0, 10))).size;
        if (recordDays >= 3) {
          msgs.push({ icon: 'calendar_today', color: '#10B981',
            title: `${recordDays}일째 기록 중이에요`,
            message: '매일 기록하는 습관이 소비 패턴을 더 잘 이해하게 해줘요. 오늘도 기록해봐요!',
          });
        }
      }

      msgs.push({ icon: 'favorite', color: '#10B981',
        title: '좋은 소비 습관이 만들어지고 있어요',
        message: '지금처럼 소비를 기록하면 1년 뒤엔 훨씬 현명한 소비자가 되어 있을 거예요. 응원해요! 💚',
      });

      return msgs;
    },
  },
};
