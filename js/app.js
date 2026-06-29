/* ============================================================
   app.js — Router + BottomNav + Modal + App 진입점
   의존: recipe.js, ui.js, auth.js, share.js (먼저 로드됨)
   ============================================================ */

/* ── Notifications — 알림 패널 ───────────────────────────── */
const Notifications = {
  READ_KEY: 'mc_notif_read_at',

  /* 알림 항목 동적 생성 */
  _buildItems() {
    const now = new Date();
    const ym  = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const expenses  = DataService.getExpensesByMonth(ym);
    const goal      = DataService.getGoal();
    const stats     = DataService.calcStats(expenses);
    const items     = [];

    /* 오늘 기록한 소비 최신 1건 */
    const todayStr  = now.toISOString().slice(0, 10);
    const todayExps = expenses.filter(e => e.createdAt.slice(0, 10) === todayStr);
    if (todayExps.length > 0) {
      const latest = todayExps[0];
      items.push({
        icon: 'receipt_long',
        iconBg: 'var(--color-primary-pale)',
        iconColor: 'var(--color-primary)',
        title: '소비가 기록됐어요',
        desc: `${latest.category} · ${formatCurrency(latest.amount)}`,
        time: formatDate(latest.createdAt),
        at: latest.createdAt,
      });
    }

    /* 목표 달성률 */
    if (goal.targetAmount > 0 && stats.total > 0) {
      const pct       = Math.round((stats.total / goal.targetAmount) * 100);
      const remaining = goal.targetAmount - stats.total;
      if (remaining > 0) {
        items.push({
          icon: 'track_changes',
          iconBg: 'var(--color-primary-pale)',
          iconColor: 'var(--color-primary-light)',
          title: `목표 달성률 ${pct}%`,
          desc: `${formatCurrency(remaining)} 더 절약하면 이번 달 목표를 달성해요!`,
          time: `${now.getMonth() + 1}월`,
          at: new Date(now.getFullYear(), now.getMonth(), 1).toISOString(),
        });
      } else {
        items.push({
          icon: 'celebration',
          iconBg: 'rgba(245,158,11,0.1)',
          iconColor: 'var(--color-warning)',
          title: '이번 달 예산을 초과했어요',
          desc: `${formatCurrency(Math.abs(remaining))} 초과했어요. 다음 달엔 더 잘 할 수 있어요!`,
          time: `${now.getMonth() + 1}월`,
          at: new Date(now.getFullYear(), now.getMonth(), 1).toISOString(),
        });
      }
    }

    /* 이번 달 소비 현황 요약 */
    if (expenses.length > 0 && stats.topCategory) {
      items.push({
        icon: 'bar_chart',
        iconBg: 'rgba(56,189,248,0.1)',
        iconColor: 'var(--color-info)',
        title: `이번 달 ${expenses.length}건 기록`,
        desc: `${stats.topCategory.name} 지출이 가장 많아요 (${formatCurrency(stats.topCategory.amount)})`,
        time: `${now.getMonth() + 1}월`,
        at: expenses[expenses.length - 1]?.createdAt,
      });
    }

    /* AI 코칭 고정 알림 */
    items.push({
      icon: 'smart_toy',
      iconBg: 'var(--color-primary-pale)',
      iconColor: 'var(--color-primary)',
      title: 'AI 코치 메시지',
      desc: '오늘도 좋은 소비 습관을 이어가고 있어요. 계속 화이팅!',
      time: '오늘',
      at: now.toISOString(),
    });

    return items;
  },

  /* 읽지 않은 알림 존재 여부 */
  hasUnread() {
    const readAt = localStorage.getItem(this.READ_KEY);
    if (!readAt) return true;
    const now = new Date();
    const ym  = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    return DataService.getExpensesByMonth(ym)
      .some(e => e.createdAt > readAt);
  },

  markRead() {
    localStorage.setItem(this.READ_KEY, new Date().toISOString());
  },

  /* 배지 갱신 */
  updateBadge() {
    const badge = document.getElementById('notif-badge');
    if (badge) badge.style.display = this.hasUnread() ? '' : 'none';
  },

  /* 패널 열기 */
  open() {
    const overlay = document.getElementById('notif-overlay');
    if (!overlay) return;
    this._render();
    overlay.classList.add('notif-overlay--open');
    overlay.setAttribute('aria-hidden', 'false');
    this.markRead();
    this.updateBadge();
  },

  /* 패널 닫기 */
  close() {
    const overlay = document.getElementById('notif-overlay');
    if (!overlay) return;
    overlay.classList.remove('notif-overlay--open');
    overlay.setAttribute('aria-hidden', 'true');
  },

  /* 목록 렌더링 */
  _render() {
    const list  = document.getElementById('notif-list');
    if (!list) return;
    const items = this._buildItems();

    if (items.length === 0) {
      list.innerHTML = `<li class="notif-empty">새로운 알림이 없어요</li>`;
      return;
    }

    const readAt = localStorage.getItem(this.READ_KEY);
    list.innerHTML = items.map(item => {
      const isUnread = !readAt || item.at > readAt;
      return `
        <li class="notif-item">
          <div class="notif-item__icon-wrap"
               style="background:${item.iconBg};">
            <span class="material-icons" style="color:${item.iconColor};">${item.icon}</span>
          </div>
          <div class="notif-item__body">
            <p class="notif-item__title">
              ${isUnread ? '<span class="notif-item__unread-dot"></span>' : ''}
              ${item.title}
            </p>
            <p class="notif-item__desc">${item.desc}</p>
          </div>
          <span class="notif-item__time">${item.time}</span>
        </li>`;
    }).join('');
  },

  bindEvents() {
    document.getElementById('btn-notifications')?.addEventListener('click', () => {
      this.open();
    });
    document.getElementById('btn-close-notifications')?.addEventListener('click', () => {
      this.close();
    });
    document.getElementById('notif-overlay')?.addEventListener('click', e => {
      if (e.target === e.currentTarget) this.close();
    });
  },
};


/* ── MonthPicker — 커스텀 월 선택 모달 ───────────────────── */
const MonthPicker = {
  _year: new Date().getFullYear(),

  open() {
    this._year = new Date().getFullYear();
    this._render();
    document.getElementById('modal-month-picker')?.classList.remove('modal-overlay--hidden');
  },

  close() {
    document.getElementById('modal-month-picker')?.classList.add('modal-overlay--hidden');
  },

  _render() {
    const label = document.getElementById('month-picker-year-label');
    if (label) label.textContent = `${this._year}년`;

    const now       = new Date();
    const currentYm = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const activeYm  = Screens.analytics.customYm || '';

    const grid = document.getElementById('month-picker-grid');
    if (!grid) return;

    grid.innerHTML = Array.from({ length: 12 }, (_, i) => {
      const m  = i + 1;
      const ym = `${this._year}-${String(m).padStart(2, '0')}`;
      const isActive  = ym === activeYm;
      const isToday   = ym === currentYm;
      const isFuture  = ym > currentYm;
      const cls = [
        'month-btn',
        isActive ? 'month-btn--active' : '',
        !isActive && isToday ? 'month-btn--today' : '',
      ].filter(Boolean).join(' ');
      return `<button class="${cls}" data-ym="${ym}" ${isFuture ? 'disabled' : ''}>${m}월</button>`;
    }).join('');
  },

  bindEvents() {
    document.getElementById('month-picker-prev')?.addEventListener('click', () => {
      this._year--;
      this._render();
    });

    document.getElementById('month-picker-next')?.addEventListener('click', () => {
      if (this._year < new Date().getFullYear()) {
        this._year++;
        this._render();
      }
    });

    document.getElementById('month-picker-grid')?.addEventListener('click', e => {
      const btn = e.target.closest('.month-btn');
      if (!btn || btn.disabled) return;
      const ym = btn.dataset.ym;
      this.close();
      Screens.analytics.customYm = ym;
      document.querySelectorAll('.filter-chip[data-period]')
        .forEach(b => b.classList.remove('filter-chip--active'));
      Screens.analytics.render('custom');
    });

    document.getElementById('modal-month-picker')?.addEventListener('click', e => {
      if (e.target === e.currentTarget) this.close();
    });
  },
};


/* ── Router — 화면 전환 ──────────────────────────────────── */
const Router = {
  NAV_SCREENS: [
    'screen-home',
    'screen-expense-complete',
    'screen-analytics',
    'screen-goal',
    'screen-profile',
    'screen-report',
  ],

  current: null,

  showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s =>
      s.classList.remove('screen--active')
    );

    const target = document.getElementById(screenId);
    if (target) target.classList.add('screen--active');

    const nav = document.getElementById('bottom-nav');
    if (nav) {
      if (this.NAV_SCREENS.includes(screenId)) {
        nav.classList.remove('bottom-nav--hidden');
      } else {
        nav.classList.add('bottom-nav--hidden');
      }
    }

    const body = target?.querySelector('.screen-body');
    if (body) body.scrollTop = 0;

    this.current = screenId;
    BottomNav.update(screenId);
  },
};


/* ── BottomNav — 하단 탭 제어 ────────────────────────────── */
const BottomNav = {
  update(screenId) {
    document.querySelectorAll('.nav-item').forEach(item => {
      item.classList.remove('nav-item--active');
      if (item.dataset.screen === screenId) {
        item.classList.add('nav-item--active');
      }
    });

    if (screenId === 'screen-expense-complete') {
      document.querySelector('.nav-item[data-screen="screen-home"]')
        ?.classList.add('nav-item--active');
    }
    if (screenId === 'screen-report') {
      document.querySelector('.nav-item[data-screen="screen-home"]')
        ?.classList.add('nav-item--active');
    }
  },

  bindEvents() {
    document.querySelectorAll('.nav-item[data-screen]').forEach(item => {
      item.addEventListener('click', () => {
        const screenId = item.dataset.screen;
        Router.showScreen(screenId);

        if (screenId === 'screen-home')      Screens.home.render();
        if (screenId === 'screen-analytics') Screens.analytics.render();
        if (screenId === 'screen-goal')      Screens.goal.render();
        if (screenId === 'screen-profile')   Screens.profile.render();
      });
    });
  },
};


/* ── Modal — 모달 제어 ───────────────────────────────────── */
const Modal = {
  _pendingDeleteId: null,

  show(modalId) {
    document.getElementById(modalId)?.classList.remove('modal-overlay--hidden');
  },

  hide(modalId) {
    document.getElementById(modalId)?.classList.add('modal-overlay--hidden');
  },

  confirmDelete(expenseId) {
    this._pendingDeleteId = expenseId;
    this.show('modal-delete-confirm');
  },

  bindEvents() {
    document.getElementById('btn-cancel-delete')?.addEventListener('click', () => {
      this._pendingDeleteId = null;
      this.hide('modal-delete-confirm');
    });

    document.getElementById('btn-confirm-delete')?.addEventListener('click', () => {
      if (this._pendingDeleteId) {
        DataService.deleteExpense(this._pendingDeleteId);
        this._pendingDeleteId = null;
      }
      this.hide('modal-delete-confirm');
      if (Router.current === 'screen-expense-list') {
        Screens.expenseList.render();
      } else {
        Screens.home.render();
      }
      Toast.success('소비 내역이 삭제되었어요.');
    });

    document.getElementById('modal-delete-confirm')?.addEventListener('click', e => {
      if (e.target === e.currentTarget) this.hide('modal-delete-confirm');
    });
  },
};


/* ── App — 진입점 ────────────────────────────────────────── */
const App = {
  init() {
    BottomNav.bindEvents();
    Modal.bindEvents();
    MonthPicker.bindEvents();
    Notifications.bindEvents();
    Notifications.updateBadge();

    /* 분석 화면 필터 이벤트 1회 등록 */
    Screens.analytics._bindFilters();

    /* 목표 금액 편집 이벤트 1회 등록 */
    Screens.goal._bindGoalEdit();

    /* 소비 내역 목록 — 카테고리 필터 */
    document.querySelectorAll('[data-cat-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-cat-filter]').forEach(b => b.classList.remove('filter-chip--active'));
        btn.classList.add('filter-chip--active');
        Screens.expenseList.currentCatFilter = btn.dataset.catFilter;
        Screens.expenseList.render();
      });
    });

    /* 소비 내역 목록 — 날짜 필터 */
    document.querySelectorAll('[data-date-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-date-filter]').forEach(b => b.classList.remove('filter-chip--active'));
        btn.classList.add('filter-chip--active');
        Screens.expenseList.currentDateFilter = btn.dataset.dateFilter;
        Screens.expenseList.render();
      });
    });

    /* 소비 내역 목록 — 검색 토글 */
    document.getElementById('btn-toggle-expense-search')?.addEventListener('click', () => {
      const wrap = document.getElementById('expense-list-search-wrap');
      const isHidden = wrap?.style.display === 'none';
      if (wrap) wrap.style.display = isHidden ? '' : 'none';
      if (isHidden) {
        document.getElementById('expense-search-input')?.focus();
      } else {
        Screens.expenseList.searchQuery = '';
        Screens.expenseList.render();
      }
    });

    /* 소비 내역 목록 — 검색 입력 */
    document.getElementById('expense-search-input')?.addEventListener('input', e => {
      Screens.expenseList.searchQuery = e.target.value.trim();
      Screens.expenseList.render();
    });

    /* 온보딩 */
    document.getElementById('btn-start')?.addEventListener('click', () => {
      Router.showScreen('screen-login');
      Auth.initLoginScreen('signup');
    });

    document.getElementById('btn-already-login')?.addEventListener('click', () => {
      Router.showScreen('screen-login');
      Auth.initLoginScreen('login');
    });

    /* 홈 FAB — 소비 기록 입력 */
    document.getElementById('btn-add-expense')?.addEventListener('click', () => {
      Router.showScreen('screen-expense-input');
      Screens.expenseInput.init();
    });

    /* 홈 AI 카드 → AI 코치 화면 */
    document.getElementById('btn-go-ai-coach')?.addEventListener('click', () => {
      Router.showScreen('screen-ai-coach');
      Screens.aiCoach.render();
    });

    /* AI 코치 새로고침 */
    document.getElementById('btn-refresh-ai-coach')?.addEventListener('click', () => {
      Screens.aiCoach.render();
      Toast.success('코칭 메시지를 새로 불러왔어요!');
    });

    /* 홈 전체보기 → 소비 내역 목록 */
    document.getElementById('btn-view-all-expenses')?.addEventListener('click', () => {
      Router.showScreen('screen-expense-list');
      Screens.expenseList.init();
    });

    /* 기록 완료 → 홈 (홈 데이터 즉시 갱신) */
    document.getElementById('btn-go-home-from-complete')?.addEventListener('click', () => {
      Router.showScreen('screen-home');
      Screens.home.render();
      Toast.success('소비가 기록되었어요! +10P 적립 🎉');
      Notifications.updateBadge();
    });

    /* 마이페이지 → 리포트 */
    document.getElementById('btn-view-report')?.addEventListener('click', () => {
      Router.showScreen('screen-report');
      Screens.report.render();
    });

    /* 마이페이지 톱니바퀴 → 앱 설정 섹션으로 스크롤 */
    document.getElementById('btn-profile-settings')?.addEventListener('click', () => {
      const section = document.getElementById('section-app-settings');
      const body    = document.querySelector('#screen-profile .screen-body');
      if (section && body) {
        body.scrollTo({ top: section.offsetTop - 16, behavior: 'smooth' });
      }
    });

    /* 로그아웃 → 온보딩 */
    document.getElementById('btn-logout')?.addEventListener('click', () => {
      Router.showScreen('screen-onboarding');
      Toast.info('로그아웃 되었어요.');
    });

    /* 리포트 공유 */
    document.getElementById('btn-share-report')?.addEventListener('click', () => {
      Share.shareReport();
    });

    /* data-back 속성으로 뒤로가기 */
    document.querySelectorAll('[data-back]').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.back;
        Router.showScreen(target);
        if (target === 'screen-home') Screens.home.render();
      });
    });

    /* 다크모드 토글 */
    const darkToggle = document.getElementById('toggle-darkmode');
    if (darkToggle) {
      const saved = localStorage.getItem('moneyCoach_darkmode') === 'true';
      darkToggle.checked = saved;
      if (saved) document.documentElement.setAttribute('data-theme', 'dark');

      darkToggle.addEventListener('change', () => {
        if (darkToggle.checked) {
          document.documentElement.setAttribute('data-theme', 'dark');
          localStorage.setItem('moneyCoach_darkmode', 'true');
        } else {
          document.documentElement.removeAttribute('data-theme');
          localStorage.setItem('moneyCoach_darkmode', 'false');
        }
      });
    }

    /* 초기 화면: 온보딩 */
    Router.showScreen('screen-onboarding');
  },
};

document.addEventListener('DOMContentLoaded', () => App.init());
