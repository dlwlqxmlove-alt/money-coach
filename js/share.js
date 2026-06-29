/* ============================================================
   share.js — 리포트 공유 / 내보내기 기능
   의존: recipe.js (DataService)
   ============================================================ */

const Share = {
  _toastTimer: null,

  /* 리포트 공유하기 — 현재 URL을 클립보드에 복사 */
  shareReport() {
    const url = window.location.href;
    this._copyToClipboard(url);
  },

  /* 클립보드 복사 */
  _copyToClipboard(text) {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text)
        .then(() => this._showToast('링크가 복사되었어요!'))
        .catch(() => this._showToast('복사에 실패했어요.'));
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none;';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        this._showToast('링크가 복사되었어요!');
      } catch {
        this._showToast('복사에 실패했어요.');
      }
      document.body.removeChild(ta);
    }
  },

  /* 토스트 알림 표시 */
  _showToast(msg) {
    let toast = document.getElementById('share-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'share-toast';
      toast.className = 'share-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('share-toast--visible');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => {
      toast.classList.remove('share-toast--visible');
    }, 2000);
  },
};
