// ─── AUTH ─────────────────────────────────────────────────────────────────────
function checkAuth() {
  const sessao = JSON.parse(localStorage.getItem('amas_sessao') || 'null');
  if (!sessao || sessao.tipo !== 'admin') { window.location.href = 'index.html'; }
}

function sair() {
  localStorage.removeItem('amas_sessao');
  window.location.href = 'index.html';
}

// ─── TEMA ─────────────────────────────────────────────────────────────────────
function initTheme() {
  const t = localStorage.getItem('amas_theme') || 'light';
  document.documentElement.setAttribute('data-theme', t);
  document.getElementById('themeBtn').textContent = t === 'dark' ? '☀️' : '🌙';
}
function toggleTheme() {
  const cur = document.documentElement.getAttribute('data-theme');
  const next = cur === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('amas_theme', next);
  document.getElementById('themeBtn').textContent = next === 'dark' ? '☀️' : '🌙';
  renderCharts();
}

// ─── NAVEGAÇÃO ────────────────────────────────────────────────────────────────
const pageTitles = {
  dashboard: 'Dashboard', associados: 'Associados', cadastrar: 'Novo Associado',
  financeiro: 'Controle Financeiro', solicitacoes: 'Solicitações', relatorios: 'Relatórios'
};

function showPage(name) {
  document.querySelectorAll('.panel-page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById('page-' + name).classList.add('active');
  document.getElementById('pageTitle').textContent = pageTitles[name] || name;
  document.querySelectorAll('.nav-item').forEach(n => {
    if (n.getAttribute('onclick') === `showPage('${name}')`) n.classList.add('active');
  });
  if (name === 'dashboard') renderCharts();
  if (name === 'associados') renderAssociados();
  if (name === 'financeiro') renderFinanceiro();
  if (name === 'solicitacoes') renderSolicitacoes();
  if (name === 'relatorios') renderRelatorios();
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function getAssociados() { return JSON.parse(localStorage.getItem('amas_associados') || '[]'); }
function saveAssociados(arr) { localStorage.setItem('amas_associados', JSON.stringify(arr)); }
function getContrib() { return JSON.parse(localStorage.getItem('amas_contribuicoes') || '[]'); }
function saveContrib(arr) { localStorage.setItem('amas_contribuicoes', JSON.stringify(arr)); }

function badgeClass(s) {
  const map = { 'Regular': 'badge-regular', 'Inadimplente': 'badge-inadimplente', 'Pendente': 'badge-pendente',
    'Em análise': 'badge-analise', 'Aprovado': 'badge-aprovado', 'Revisão solicitada': 'badge-revisao', 'Recusado': 'badge-recusado' };
  return map[s] || 'badge-pendente';
}

function maskCPF(v) {
  v = v.replace(/\D/g, '').slice(0, 11);
  v = v.replace(/(\d{3})(\d)/, '$1.$2');
  v = v.replace(/(\d{3})(\d)/, '$1.$2');
  v = v.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  return v;
}

function showAlert(elId, msg, type = 'success') {
  const el = document.getElementById(elId);
  el.innerHTML = `<div class="alert alert-${type}">${msg}</div>`;
  setTimeout(() => el.innerHTML = '', 4000);
}

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
function renderDashboard() {
  const assoc = getAssociados();
  const contrib = getContrib();
  const regulares = assoc.filter(a => a.status === 'Regular').length;
  const inadimplentes = assoc.filter(a => a.status === 'Inadimplente').length;
  const aprovadas = contrib.filter(c => c.status === 'Aprovado');
  const total = aprovadas.reduce((s, c) => s + (c.valor || 0), 0);

  document.getElementById('statsGrid').innerHTML = `
    <div class="stat-card"><div class="label">Total de associados</div><div class="value">${assoc.length}</div><div class="sub">Cadastrados no sistema</div></div>
    <div class="stat-card"><div class="label">Regulares</div><div class="value">${regulares}</div><div class="sub">Em dia com contribuições</div></div>
    <div class="stat-card"><div class="label">Inadimplentes</div><div class="value">${inadimplentes}</div><div class="sub">Com pagamentos em atraso</div></div>
    <div class="stat-card"><div class="label">Arrecadado</div><div class="value">R$ ${total.toLocaleString('pt-BR')}</div><div class="sub">Total aprovado</div></div>
  `;
}

let chartPizza = null, chartBarras = null;

function renderCharts() {
  const assoc = getAssociados();
  const contrib = getContrib();
  const dark = document.documentElement.getAttribute('data-theme') === 'dark';
  const txtColor = dark ? '#9fa3cc' : '#4C4F75';

  // Pizza
  const counts = {};
  assoc.forEach(a => { counts[a.status] = (counts[a.status] || 0) + 1; });
  const labels = Object.keys(counts);
  const data = Object.values(counts);
  const colors = labels.map(l => ({ Regular: '#2e7d32', Inadimplente: '#c62828', Pendente: '#f57f17', 'Em análise': '#1565c0' }[l] || '#6C6E84'));

  if (chartPizza) chartPizza.destroy();
  chartPizza = new Chart(document.getElementById('chartPizza'), {
    type: 'doughnut',
    data: { labels, datasets: [{ data, backgroundColor: colors, borderWidth: 2, borderColor: dark ? '#181c42' : '#fff' }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: txtColor, font: { family: 'DM Sans' } } } } }
  });

  // Barras por mês
  const meses = {};
  contrib.filter(c => c.status === 'Aprovado').forEach(c => {
    const m = c.mes || '2025-01';
    meses[m] = (meses[m] || 0) + (c.valor || 0);
  });
  const mLabels = Object.keys(meses).sort();
  const mData = mLabels.map(m => meses[m]);

  if (chartBarras) chartBarras.destroy();
  chartBarras = new Chart(document.getElementById('chartBarras'), {
    type: 'bar',
    data: {
      labels: mLabels,
      datasets: [{ label: 'R$ Arrecadado', data: mData, backgroundColor: 'rgba(77,83,160,0.7)', borderRadius: 8, borderSkipped: false }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { labels: { color: txtColor, font: { family: 'DM Sans' } } } },
      scales: { x: { ticks: { color: txtColor } }, y: { ticks: { color: txtColor }, grid: { color: dark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' } } }
    }
  });
}

// ─── ASSOCIADOS ───────────────────────────────────────────────────────────────
function renderAssociados(filtro = '') {
  const assoc = getAssociados();
  const filtered = filtro ? assoc.filter(a =>
    a.nome.toLowerCase().includes(filtro.toLowerCase()) || a.cpf.includes(filtro)
  ) : assoc;

  document.getElementById('tabelaAssociados').innerHTML = filtered.map(a => `
    <tr>
      <td><strong>${a.matricula}</strong></td>
      <td>${a.nome}</td>
      <td>${a.cpf}</td>
      <td><span class="badge ${badgeClass(a.status)}">${a.status}</span></td>
      <td>${a.dataEntrada || '—'}</td>
      <td style="display:flex;gap:6px">
        <button class="btn btn-outline btn-sm" onclick="editarAssociado(${a.id})">✏️</button>
        <button class="btn btn-danger btn-sm" onclick="excluirAssociado(${a.id})">🗑️</button>
      </td>
    </tr>
  `).join('') || '<tr><td colspan="6" style="text-align:center;color:var(--text3)">Nenhum associado encontrado.</td></tr>';
}

function buscarAssociado() {
  renderAssociados(document.getElementById('searchCPF').value);
}

function editarAssociado(id) {
  const assoc = getAssociados().find(a => a.id === id);
  if (!assoc) return;
  document.getElementById('edit-id').value = id;
  document.getElementById('edit-nome').value = assoc.nome;
  document.getElementById('edit-cpf').value = assoc.cpf;
  document.getElementById('edit-tel').value = assoc.telefone;
  document.getElementById('edit-email').value = assoc.email;
  document.getElementById('edit-end').value = assoc.endereco;
  document.getElementById('edit-prof').value = assoc.profissao;
  document.getElementById('edit-status').value = assoc.status;
  document.getElementById('modalEditar').classList.add('active');
}

function salvarEdicao() {
  const id = parseInt(document.getElementById('edit-id').value);
  const assoc = getAssociados();
  const idx = assoc.findIndex(a => a.id === id);
  if (idx === -1) return;
  assoc[idx].nome = document.getElementById('edit-nome').value;
  assoc[idx].telefone = document.getElementById('edit-tel').value;
  assoc[idx].email = document.getElementById('edit-email').value;
  assoc[idx].endereco = document.getElementById('edit-end').value;
  assoc[idx].profissao = document.getElementById('edit-prof').value;
  assoc[idx].status = document.getElementById('edit-status').value;
  saveAssociados(assoc);
  closeModal('modalEditar');
  renderAssociados();
}

function excluirAssociado(id) {
  if (!confirm('Tem certeza que deseja excluir este associado?')) return;
  const assoc = getAssociados().filter(a => a.id !== id);
  saveAssociados(assoc);
  renderAssociados();
}

// ─── CADASTRAR ────────────────────────────────────────────────────────────────
function cadastrarAssociado() {
  const nome = document.getElementById('c-nome').value.trim();
  const cpf = document.getElementById('c-cpf').value.trim();
  const nasc = document.getElementById('c-nasc').value;
  const tel = document.getElementById('c-tel').value.trim();
  const email = document.getElementById('c-email').value.trim();
  const prof = document.getElementById('c-prof').value.trim();
  const end = document.getElementById('c-end').value.trim();
  const status = document.getElementById('c-status').value;
  const senha = document.getElementById('c-senha').value.trim();

  if (!nome || !cpf || !nasc || !tel || !email || !senha) {
    showAlert('alertCadastro', 'Preencha todos os campos obrigatórios.', 'error'); return;
  }

  const assoc = getAssociados();
  if (assoc.some(a => a.cpf === cpf)) {
    showAlert('alertCadastro', 'CPF já cadastrado no sistema.', 'error'); return;
  }

  const novoId = Math.max(0, ...assoc.map(a => a.id)) + 1;
  const matricula = 'AMAS-' + String(novoId).padStart(3, '0');
  assoc.push({
    id: novoId, matricula, nome, cpf, nascimento: nasc, telefone: tel,
    email, profissao: prof, endereco: end, dataEntrada: new Date().toISOString().split('T')[0],
    status, senha, primeiroLogin: true
  });
  saveAssociados(assoc);

  // Limpar campos
  ['c-nome','c-cpf','c-nasc','c-tel','c-email','c-prof','c-end','c-senha'].forEach(id => document.getElementById(id).value = '');
  document.getElementById('c-status').value = 'Regular';
  showAlert('alertCadastro', `✅ Associado <strong>${nome}</strong> cadastrado com matrícula <strong>${matricula}</strong>!`);
}

// ─── FINANCEIRO ───────────────────────────────────────────────────────────────
function renderFinanceiro() {
  const contrib = getContrib();
  const assoc = getAssociados();

  document.getElementById('tabelaContribuicoes').innerHTML = contrib.map(c => {
    const a = assoc.find(x => x.id === c.associadoId);
    return `
      <tr>
        <td>${a ? a.nome : '—'}</td>
        <td>${c.mes}</td>
        <td>R$ ${(c.valor || 0).toFixed(2)}</td>
        <td><span class="badge ${badgeClass(c.status)}">${c.status}</span></td>
        <td>${c.dataEnvio || '—'}</td>
        <td>
          <button class="btn btn-outline btn-sm" onclick="abrirRevisao(${c.id})">📋 Analisar</button>
        </td>
      </tr>`;
  }).join('') || '<tr><td colspan="6" style="text-align:center;color:var(--text3)">Nenhuma contribuição.</td></tr>';
}

function abrirRevisao(id) {
  const contrib = getContrib();
  const assoc = getAssociados();
  const c = contrib.find(x => x.id === id);
  if (!c) return;
  const a = assoc.find(x => x.id === c.associadoId);

  document.getElementById('revisaoContribId').value = id;
  document.getElementById('revisaoMsg').value = c.mensagem || '';
  document.getElementById('revisaoInfo').innerHTML = `
    <strong>Associado:</strong> ${a ? a.nome : '—'}<br>
    <strong>Mês:</strong> ${c.mes} &nbsp; <strong>Valor:</strong> R$ ${(c.valor||0).toFixed(2)}<br>
    <strong>Status atual:</strong> <span class="badge ${badgeClass(c.status)}">${c.status}</span>
    ${c.mensagem ? `<br><strong>Mensagem anterior:</strong> ${c.mensagem}` : ''}
  `;
  document.getElementById('modalRevisao').classList.add('active');
}

function atualizarContrib(novoStatus) {
  const id = parseInt(document.getElementById('revisaoContribId').value);
  const msg = document.getElementById('revisaoMsg').value.trim();

  if ((novoStatus === 'Revisão solicitada' || novoStatus === 'Recusado') && !msg) {
    alert('Escreva uma mensagem para o associado ao solicitar revisão ou recusar.'); return;
  }

  const contrib = getContrib();
  const idx = contrib.findIndex(c => c.id === id);
  if (idx === -1) return;
  contrib[idx].status = novoStatus;
  contrib[idx].mensagem = msg;
  saveContrib(contrib);

  // Atualizar status do associado baseado nas contribuições
  atualizarStatusAssociado(contrib[idx].associadoId);

  closeModal('modalRevisao');
  renderFinanceiro();
}

function atualizarStatusAssociado(assocId) {
  const contrib = getContrib().filter(c => c.associadoId === assocId);
  const assoc = getAssociados();
  const idx = assoc.findIndex(a => a.id === assocId);
  if (idx === -1) return;

  if (contrib.some(c => c.status === 'Aprovado')) {
    assoc[idx].status = 'Regular';
  } else if (contrib.some(c => c.status === 'Em análise')) {
    assoc[idx].status = 'Em análise';
  }
  saveAssociados(assoc);
}

// ─── SOLICITAÇÕES ─────────────────────────────────────────────────────────────
function renderSolicitacoes() {
  const sol = JSON.parse(localStorage.getItem('amas_solicitacoes') || '[]');
  const el = document.getElementById('listaSolicitacoes');

  if (!sol.length) {
    el.innerHTML = '<p style="color:var(--text3);padding:1rem">Nenhuma solicitação pendente.</p>'; return;
  }

  el.innerHTML = sol.map((s, i) => `
    <div style="border:1px solid var(--border);border-radius:12px;padding:1.2rem;margin-bottom:1rem">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:.8rem">
        <div>
          <strong style="color:var(--text)">${s.nome}</strong>
          <span style="font-size:.8rem;color:var(--text3);margin-left:.5rem">${s.cpf}</span>
        </div>
        <span style="font-size:.78rem;color:var(--text3)">${new Date(s.data).toLocaleDateString('pt-BR')}</span>
      </div>
      <div style="font-size:.85rem;color:var(--text2);display:grid;grid-template-columns:1fr 1fr;gap:.4rem .8rem;margin-bottom:.8rem">
        <span>📧 ${s.email}</span>
        <span>📞 ${s.telefone}</span>
        <span>💼 ${s.profissao}</span>
        <span>📍 ${s.endereco}</span>
      </div>
      <p style="font-size:.85rem;color:var(--text2);margin-bottom:.8rem"><em>"${s.motivo}"</em></p>
      <div style="display:flex;gap:.6rem">
        <button class="btn btn-success btn-sm" onclick="aprovarSolicitacao(${i})">✅ Aprovar e cadastrar</button>
        <button class="btn btn-danger btn-sm" onclick="rejeitarSolicitacao(${i})">❌ Rejeitar</button>
      </div>
    </div>
  `).join('');
}

function aprovarSolicitacao(i) {
  const sol = JSON.parse(localStorage.getItem('amas_solicitacoes') || '[]');
  const s = sol[i];
  const assoc = getAssociados();

  if (assoc.some(a => a.cpf === s.cpf)) {
    alert('CPF já cadastrado!'); return;
  }

  const novoId = Math.max(0, ...assoc.map(a => a.id)) + 1;
  assoc.push({
    id: novoId, matricula: 'AMAS-' + String(novoId).padStart(3, '0'),
    nome: s.nome, cpf: s.cpf, nascimento: s.nascimento, telefone: s.telefone,
    email: s.email, profissao: s.profissao, endereco: s.endereco,
    dataEntrada: new Date().toISOString().split('T')[0],
    status: 'Pendente', senha: '123456', primeiroLogin: true
  });
  saveAssociados(assoc);
  sol.splice(i, 1);
  localStorage.setItem('amas_solicitacoes', JSON.stringify(sol));
  renderSolicitacoes();
  alert('Associado cadastrado! Senha inicial: 123456');
}

function rejeitarSolicitacao(i) {
  if (!confirm('Rejeitar esta solicitação?')) return;
  const sol = JSON.parse(localStorage.getItem('amas_solicitacoes') || '[]');
  sol.splice(i, 1);
  localStorage.setItem('amas_solicitacoes', JSON.stringify(sol));
  renderSolicitacoes();
}

// ─── RELATÓRIOS ───────────────────────────────────────────────────────────────
function renderRelatorios() {
  const assoc = getAssociados();
  const contrib = getContrib();

  const regulares = assoc.filter(a => a.status === 'Regular').length;
  const inadimplentes = assoc.filter(a => a.status === 'Inadimplente').length;
  const total = contrib.filter(c => c.status === 'Aprovado').reduce((s, c) => s + (c.valor || 0), 0);

  document.getElementById('relatorioStats').innerHTML = `
    <div class="stat-card"><div class="label">Total associados</div><div class="value">${assoc.length}</div></div>
    <div class="stat-card"><div class="label">Regulares</div><div class="value">${regulares}</div></div>
    <div class="stat-card"><div class="label">Inadimplentes</div><div class="value">${inadimplentes}</div></div>
    <div class="stat-card"><div class="label">Total arrecadado</div><div class="value">R$ ${total.toLocaleString('pt-BR')}</div></div>
  `;

  document.getElementById('tabelaRelatorio').innerHTML = assoc.map(a => {
    const cnt = contrib.filter(c => c.associadoId === a.id).length;
    return `
      <tr>
        <td>${a.matricula}</td>
        <td>${a.nome}</td>
        <td>${a.cpf}</td>
        <td><span class="badge ${badgeClass(a.status)}">${a.status}</span></td>
        <td>${cnt} contribuição(ões)</td>
      </tr>`;
  }).join('');
}

// ─── MODAL ────────────────────────────────────────────────────────────────────
function closeModal(id) {
  document.getElementById(id).classList.remove('active');
}

// ─── INIT ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  checkAuth();
  initTheme();
  renderDashboard();
  renderCharts();

  document.getElementById('themeBtn').addEventListener('click', toggleTheme);

  // Máscara CPF cadastro
  document.getElementById('c-cpf').addEventListener('input', function () {
    this.value = maskCPF(this.value);
  });

  // Fechar modais ao clicar fora
  document.querySelectorAll('.modal-overlay').forEach(m => {
    m.addEventListener('click', e => { if (e.target === m) m.classList.remove('active'); });
  });
});

function maskCPF(v) {
  v = v.replace(/\D/g, '').slice(0, 11);
  v = v.replace(/(\d{3})(\d)/, '$1.$2');
  v = v.replace(/(\d{3})(\d)/, '$1.$2');
  v = v.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  return v;
}
