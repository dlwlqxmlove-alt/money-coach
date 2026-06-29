/* ============================================================
   auth.js — 로그인 / 회원가입 화면 로직
   의존: recipe.js (DataService), app.js (Router) — 런타임 참조
   ============================================================ */

const Auth = {
  _bound: false,

  /* 로그인 화면 초기화 — 기본 탭 리셋 후 이벤트는 1회만 바인딩 */
  initLoginScreen(defaultTab = 'login') {
    this._resetToTab(defaultTab);

    if (!this._bound) {
      this._bindTabSwitch();
      this._bindLoginButton();
      this._bindSocialButtons();
      this._bindSignupButton();
      this._bindSwitchLinks();
      this._bound = true;
    }
  },

  /* 탭 상태를 지정한 탭으로 초기화 */
  _resetToTab(tab) {
    document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('auth-tab--active'));
    document.querySelectorAll('.auth-form').forEach(f => f.classList.add('auth-form--hidden'));
    document.querySelector(`.auth-tab[data-tab="${tab}"]`)?.classList.add('auth-tab--active');
    document.getElementById(`form-${tab}`)?.classList.remove('auth-form--hidden');
  },

  /* 로그인 ↔ 회원가입 탭 전환 */
  _bindTabSwitch() {
    document.querySelectorAll('.auth-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        this._resetToTab(tab.dataset.tab);
      });
    });
  },

  /* "회원가입하기" / "로그인하기" 인라인 스위치 링크 */
  _bindSwitchLinks() {
    document.querySelectorAll('[data-switch-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        this._resetToTab(btn.dataset.switchTab);
      });
    });
  },

  /* 이메일 로그인 버튼 */
  _bindLoginButton() {
    document.getElementById('btn-login')?.addEventListener('click', () => {
      const email = document.getElementById('login-email')?.value.trim() || '';
      this._loginSuccess('', email);
    });
  },

  /* 소셜 로그인 / 소셜 회원가입 버튼 (모든 .btn-social) */
  _bindSocialButtons() {
    document.querySelectorAll('.btn-social').forEach(btn => {
      btn.addEventListener('click', () => {
        this._loginSuccess('', '');
      });
    });
  },

  /* 회원가입 버튼 */
  _bindSignupButton() {
    document.getElementById('btn-signup')?.addEventListener('click', () => {
      const name  = document.getElementById('signup-name')?.value.trim() || '';
      const email = document.getElementById('signup-email')?.value.trim() || '';
      this._loginSuccess(name, email);
    });
  },

  /* 로그인 성공 처리 — 이미 저장된 유저가 있으면 덮어쓰지 않음 */
  _loginSuccess(name, email) {
    if (!DataService.getUser()) {
      DataService.saveUser({
        id:    'local_user_001',
        name:  name  || '사용자',
        email: email || '',
      });
    }
    Router.showScreen('screen-home');
    Screens.home.render();
  },
};
