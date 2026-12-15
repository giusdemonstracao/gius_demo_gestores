/* Exportar/Importar JSON e Backup: so para administrador (e com confirmacao). Roda no portal e nos modulos. */
(function () {
  'use strict';
  var meta = {};
  try {
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (k === 'upa-auth' || /^sb-.*-auth-token$/.test(k)) { var s = JSON.parse(localStorage.getItem(k)); meta = ((s.user || (s.currentSession && s.currentSession.user)) || {}).app_metadata || {}; break; }
    }
  } catch (e) {}
  var admin = meta.perfil === 'admin';
  var RE = /(export|import|restaur|baixar|backup)[^]*?(json|backup|dados)|backup|importar pops|importar modelo/i;
  var ALVO = 'button, label, a, [data-view], [data-tab], .rod';
  function alvo(el) {
    if (el.matches && el.matches('[data-view="backup"],#backup,#exportBackup,#bBackup,#exportAll,.side-import')) return true;
    var t = (el.textContent || '').trim();
    if (el.matches && el.matches('.rod')) return /backup/i.test(t);
    return t.length < 60 && RE.test(t) && !/relat[oó]rio mensal/i.test(t);
  }
  function varrer(raiz) {
    (raiz.querySelectorAll ? raiz.querySelectorAll(ALVO + ',#backup,#exportBackup,#bBackup,#exportAll') : []).forEach(function (el) {
      if (!alvo(el)) return;
      if (admin) { if (!el.__conf) { el.__conf = 1; el.addEventListener('click', function (ev) { if (el.__ok) { el.__ok = 0; return; } if (!window.confirm('Esta ação exporta ou importa dados do sistema. Deseja continuar?')) { ev.preventDefault(); ev.stopImmediatePropagation(); } }, true); } }
      else { el.style.setProperty('display', 'none', 'important'); el.setAttribute('aria-hidden', 'true'); }
    });
  }
  function iniciar() { varrer(document); new MutationObserver(function () { varrer(document); }).observe(document.body, { childList: true, subtree: true }); }
  if (document.body) iniciar(); else document.addEventListener('DOMContentLoaded', iniciar);
})();
