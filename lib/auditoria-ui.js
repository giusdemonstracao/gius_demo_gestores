/* Aba "Registro de ações": lista a trilha (quem, quando, antes/depois). Visivel a administrador e coordenacao. */
(function () {
  'use strict';
  var COL = { central_chamados: 'Central · Chamados', central_empresas: 'Central · Empresas', central_anexos: 'Central · Anexos', pop_documentos: 'POP', planos_acao: 'Planos de ação', treinamentos: 'Treinamentos', pertences: 'Pertences', atestos: 'Atestos', subhue_acoes: 'Adequação SUBHUE' };
  var CAMPO = { numero: 'Nº', opened: 'Data da solicitação', performed: 'Data da execução', company: 'Empresa', sector: 'Setor', asset: 'Ativo', type: 'Tipo', priority: 'Prioridade', execution: 'Situação da execução', attestation: 'Situação do atesto', custodian: 'Guardião do atesto', reference: 'Referência', due: 'Prazo', description: 'Descrição', notes: 'Observações', name: 'Nome', cnpj: 'CNPJ', specialty: 'Especialidade' };
  var ACAO = { criou: ['Criou', '#17652d'], alterou: ['Alterou', '#8a5a00'], excluiu: ['Excluiu', '#a51e30'] };
  var dados = [];
  function $(i) { return document.getElementById(i); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function msg(t, ok) { var m = $('au-msg'); m.textContent = t || ''; m.style.cssText = t ? 'margin:8px 0;padding:10px;border-radius:8px;font-weight:600;background:' + (ok ? '#e8f6ec;color:#17652d' : '#fdecea;color:#a51e30') : ''; }
  function mudancas(a, d) {
    var k = {}, o = []; Object.keys(a || {}).concat(Object.keys(d || {})).forEach(function (x) { k[x] = 1; });
    Object.keys(k).forEach(function (x) { if (x === 'updated' || x === 'editado_em' || x === 'editado_por') return; var va = a ? a[x] : undefined, vb = d ? d[x] : undefined; if (JSON.stringify(va) !== JSON.stringify(vb)) o.push([CAMPO[x] || x, va, vb]); });
    return o;
  }
  function fmt(v) { return v === undefined || v === null || v === '' ? '<i>vazio</i>' : esc(typeof v === 'object' ? JSON.stringify(v) : v); }
  function desenhar() {
    var c = $('au-col').value, a = $('au-acao').value, q = ($('au-q').value || '').toLowerCase();
    var l = dados.filter(function (r) { return (!c || r.colecao === c) && (!a || r.acao === a) && (!q || (r.usuario_nome + ' ' + r.registro_id + ' ' + JSON.stringify(r.depois || r.antes || {})).toLowerCase().indexOf(q) >= 0); });
    if (!l.length) { $('au-list').innerHTML = '<p>Nenhuma ação encontrada para os filtros escolhidos.</p>'; return; }
    $('au-list').innerHTML = '<div style="overflow:auto"><table style="width:100%;border-collapse:collapse;font-size:13px"><thead><tr style="text-align:left;border-bottom:2px solid #cfd8e3"><th>Quando</th><th>Quem</th><th>Ação</th><th>Módulo</th><th>Registro</th><th>O que mudou (antes → depois)</th></tr></thead><tbody>' + l.map(function (r) {
      var ref = (r.depois || r.antes || {}), nome = ref.numero || ref.name || ref.title || ref.titulo || String(r.registro_id).slice(0, 8);
      var ms = r.acao === 'alterou' ? mudancas(r.antes, r.depois).map(function (m) { return '<div><b>' + esc(m[0]) + ':</b> ' + fmt(m[1]) + ' → ' + fmt(m[2]) + '</div>'; }).join('') : (r.acao === 'criou' ? '<i>Registro criado</i>' : '<i>Registro excluído</i>');
      var ac = ACAO[r.acao] || [r.acao, '#333'];
      return '<tr style="border-bottom:1px solid #e3e9f0;vertical-align:top"><td style="white-space:nowrap;padding:6px">' + esc(new Date(r.em).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })) + '</td><td style="padding:6px">' + esc(r.usuario_nome || '—') + '</td><td style="padding:6px;color:' + ac[1] + ';font-weight:700">' + ac[0] + '</td><td style="padding:6px">' + esc(COL[r.colecao] || r.colecao) + '</td><td style="padding:6px">' + esc(nome) + '</td><td style="padding:6px">' + ms + '</td></tr>';
    }).join('') + '</tbody></table></div>';
  }
  function carregar() {
    msg('Carregando…', true);
    UPA.client().from('auditoria_acoes').select('*').order('em', { ascending: false }).limit(500).then(function (r) {
      if (r.error) { msg('Não foi possível carregar o registro de ações. Seu perfil pode não ter acesso a esta área.', false); $('au-list').innerHTML = ''; return; }
      dados = r.data || []; msg('');
      var sel = $('au-col'), atual = sel.value; var cols = {}; dados.forEach(function (x) { cols[x.colecao] = 1; });
      sel.innerHTML = '<option value="">Todos os módulos</option>' + Object.keys(cols).map(function (x) { return '<option value="' + esc(x) + '">' + esc(COL[x] || x) + '</option>'; }).join(''); sel.value = atual;
      desenhar();
    });
  }
  function iniciar() {
    if (!$('au-ref') || !window.UPA) return;
    $('au-ref').onclick = carregar; ['au-col', 'au-acao'].forEach(function (i) { $(i).onchange = desenhar; }); $('au-q').oninput = desenhar;
    var sec = $('mod-auditoria'); if (sec) { var jaAtiva = function () { return sec.classList.contains('active'); }; new MutationObserver(function () { if (jaAtiva() && !sec.__c) { sec.__c = 1; UPA.ready().then(carregar); } else if (!jaAtiva()) sec.__c = 0; }).observe(sec, { attributes: true, attributeFilter: ['class'] }); if (jaAtiva()) { sec.__c = 1; UPA.ready().then(carregar); } }
    var b = document.querySelector('button[data-tab="mod-auditoria"]'); if (b) b.addEventListener('click', function () { UPA.ready().then(carregar); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
