/* Mostra nome e perfil de quem esta logado, acima do botao Sair. */
(function () {
  'use strict';
  var ROT = { admin: 'Administrador', coordenacao: 'Coordenação', rotina_enf: 'Rotina de Enfermagem', almox_externo: 'Almoxarifado (externo)', enfermagem: 'Enfermagem' };
  function pintar(u) {
    var lo = document.getElementById('logout'); if (!u || !lo || document.getElementById('usuarioLogado')) return;
    var m = u.app_metadata || {}, um = u.user_metadata || {};
    var nome = um.full_name || um.nome || (u.email || '').split('@')[0];
    var mat = (u.email || '').split('@')[0];
    var d = document.createElement('div'); d.id = 'usuarioLogado';
    d.style.cssText = 'margin:8px 10px;padding:8px 10px;border-radius:8px;background:rgba(255,255,255,.12);font-size:12px;line-height:1.35;color:inherit';
    var a = document.createElement('b'); a.style.cssText = 'display:block;font-size:13px'; a.textContent = nome;
    var b = document.createElement('span'); b.textContent = (ROT[m.perfil] || 'Acesso completo') + ' · Matrícula ' + mat;
    d.appendChild(a); d.appendChild(b); lo.parentNode.insertBefore(d, lo);
  }
  function iniciar() { if (!window.UPA || !UPA.ready) return; UPA.ready().then(function (s) { pintar(s && s.user); }).catch(function () {}); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
