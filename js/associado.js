// ─── AUTH + DADOS ─────────────────────────────────────────────────────────────
let currentAssoc = null;

function checkAuth() {
  const sessao = JSON.parse(localStorage.getItem('amas_sessao') || 'null');
  if (!sessao || sessao.tipo !== 'associado') { window.location.href = 'index.html'; return; }
  const assoc = getAssociados().find(a => a.id === sessao.id);
  if (!assoc) { window.location.href = 'index.html'; return; }
  currentAssoc = assoc;
  if (assoc.primeiroLogin) {
    document.getElementById('senhaObs').textContent = '⚠️ Primeiro acesso detectado. Você precisa definir uma nova senha antes de continuar.';
    document.getElementById('modalSenha').classList.add('active');
    document.getElementById('btnFecharSenha').innerHTML = '';
  } else {
    document.getElementById('btnFecharSenha').innerHTML = '<button class="btn btn-full" onclick="document.getElementById(\'modalSenha\').classList.remove(\'active\')" style="margin-top:.6rem;background:var(--surface2);border:1px solid var(--border);color:var(--text2)">Cancelar</button>';
  }
}

function sair() { localStorage.removeItem('amas_sessao'); window.location.href = 'index.html'; }

function getAssociados() { return JSON.parse(localStorage.getItem('amas_associados') || '[]'); }
function saveAssociados(arr) { localStorage.setItem('amas_associados', JSON.stringify(arr)); }
function getContrib() { return JSON.parse(localStorage.getItem('amas_contribuicoes') || '[]'); }
function saveContrib(arr) { localStorage.setItem('amas_contribuicoes', JSON.stringify(arr)); }

function badgeClass(s) {
  const m = { Regular:'badge-regular',Inadimplente:'badge-inadimplente',Pendente:'badge-pendente','Em análise':'badge-analise',Aprovado:'badge-aprovado','Revisão solicitada':'badge-revisao',Recusado:'badge-recusado' };
  return m[s] || 'badge-pendente';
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
}

// ─── TABS ─────────────────────────────────────────────────────────────────────
function showTab(name) {
  document.querySelectorAll('.tab-page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.tab-item').forEach(t => t.classList.remove('active'));
  document.getElementById('tab-' + name).classList.add('active');
  document.querySelectorAll('.tab-item').forEach(t => {
    if (t.getAttribute('onclick') === `showTab('${name}')`) t.classList.add('active');
  });
  if (name === 'historico') renderHistorico();
}

// ─── RENDER INÍCIO ────────────────────────────────────────────────────────────
function renderInicio() {
  document.getElementById('welcomeName').textContent = `Olá, ${currentAssoc.nome.split(' ')[0]}!`;
  document.getElementById('welcomeMatricula').textContent = `Matrícula: ${currentAssoc.matricula}`;
  document.getElementById('welcomeStatus').innerHTML = `<span class="welcome-badge">${currentAssoc.status}</span>`;

  const contrib = getContrib().filter(c => c.associadoId === currentAssoc.id);
  const ultima = contrib.sort((a, b) => b.mes.localeCompare(a.mes))[0];

  if (ultima) {
    document.getElementById('ultimaContrib').innerHTML = `
      <div class="card-title">Última contribuição</div>
      <div style="display:flex;justify-content:space-between;align-items:center">
        <div>
          <p style="font-size:.88rem;color:var(--text2)">Mês: <strong>${ultima.mes}</strong></p>
          <p style="font-size:.88rem;color:var(--text2)">Valor: <strong>R$ ${(ultima.valor||0).toFixed(2)}</strong></p>
          ${ultima.mensagem ? `<p class="history-msg">💬 "${ultima.mensagem}"</p>` : ''}
        </div>
        <span class="badge ${badgeClass(ultima.status)}">${ultima.status}</span>
      </div>`;
  }
}

// ─── DADOS PESSOAIS ───────────────────────────────────────────────────────────
function renderDados() {
  const a = currentAssoc;
  document.getElementById('dadosPessoais').innerHTML = `
    <div class="info-item"><label>Nome completo</label><p>${a.nome}</p></div>
    <div class="info-item"><label>CPF</label><p>${a.cpf}</p></div>
    <div class="info-item"><label>Matrícula</label><p>${a.matricula}</p></div>
    <div class="info-item"><label>Status</label><p><span class="badge ${badgeClass(a.status)}">${a.status}</span></p></div>
    <div class="info-item"><label>Data de nascimento</label><p>${a.nascimento || '—'}</p></div>
    <div class="info-item"><label>Telefone</label><p>${a.telefone}</p></div>
    <div class="info-item"><label>E-mail</label><p>${a.email}</p></div>
    <div class="info-item"><label>Profissão</label><p>${a.profissao || '—'}</p></div>
    <div class="info-item" style="grid-column:1/-1"><label>Endereço</label><p>${a.endereco || '—'}</p></div>
    <div class="info-item"><label>Data de entrada</label><p>${a.dataEntrada || '—'}</p></div>
  `;
}

// ─── TROCA DE SENHA ───────────────────────────────────────────────────────────
function trocarSenha() {
  const atual = document.getElementById('senhaAtual').value;
  const nova = document.getElementById('senhaNova').value;
  const confirm = document.getElementById('senhaConfirm').value;
  const alertEl = document.getElementById('alertSenha');

  if (atual !== currentAssoc.senha) {
    alertEl.innerHTML = '<div class="alert alert-error">Senha atual incorreta.</div>'; return;
  }
  if (nova.length < 6) {
    alertEl.innerHTML = '<div class="alert alert-error">A nova senha deve ter pelo menos 6 caracteres.</div>'; return;
  }
  if (nova !== confirm) {
    alertEl.innerHTML = '<div class="alert alert-error">As senhas não coincidem.</div>'; return;
  }

  const assoc = getAssociados();
  const idx = assoc.findIndex(a => a.id === currentAssoc.id);
  assoc[idx].senha = nova;
  assoc[idx].primeiroLogin = false;
  saveAssociados(assoc);
  currentAssoc = assoc[idx];

  alertEl.innerHTML = '<div class="alert alert-success">✅ Senha alterada com sucesso!</div>';
  setTimeout(() => {
    document.getElementById('modalSenha').classList.remove('active');
    alertEl.innerHTML = '';
    document.getElementById('senhaAtual').value = '';
    document.getElementById('senhaNova').value = '';
    document.getElementById('senhaConfirm').value = '';
    document.getElementById('btnFecharSenha').innerHTML = '<button class="btn btn-full" onclick="document.getElementById(\'modalSenha\').classList.remove(\'active\')" style="margin-top:.6rem;background:var(--surface2);border:1px solid var(--border);color:var(--text2)">Cancelar</button>';
  }, 1500);
}

// ─── ENVIAR CONTRIBUIÇÃO ──────────────────────────────────────────────────────
let arquivoSelecionado = null;

function onArquivoChange(input) {
  if (input.files && input.files[0]) {
    arquivoSelecionado = input.files[0];
    document.getElementById('arquivoLabel').textContent = `✅ ${arquivoSelecionado.name}`;
  }
}

function enviarContribuicao() {
  const mes = document.getElementById('contrib-mes').value;
  const valor = parseFloat(document.getElementById('contrib-valor').value);
  const alertEl = document.getElementById('alertContrib');

  if (!mes) { alertEl.innerHTML = '<div class="alert alert-error">Selecione o mês de referência.</div>'; return; }
  if (!valor || valor <= 0) { alertEl.innerHTML = '<div class="alert alert-error">Informe um valor válido.</div>'; return; }
  if (!arquivoSelecionado) { alertEl.innerHTML = '<div class="alert alert-error">Selecione o comprovante.</div>'; return; }

  const contrib = getContrib();
  // Verificar duplicata de mês
  const existe = contrib.find(c => c.associadoId === currentAssoc.id && c.mes === mes);
  if (existe) {
    alertEl.innerHTML = '<div class="alert alert-error">Você já enviou contribuição para este mês.</div>'; return;
  }

  const novoId = Math.max(0, ...contrib.map(c => c.id)) + 1;
  contrib.push({
    id: novoId,
    associadoId: currentAssoc.id,
    mes,
    valor,
    status: 'Em análise',
    comprovante: arquivoSelecionado.name,
    mensagem: '',
    dataEnvio: new Date().toISOString().split('T')[0]
  });
  saveContrib(contrib);

  // Reset
  document.getElementById('contrib-mes').value = '';
  document.getElementById('contrib-valor').value = '';
  document.getElementById('contrib-arquivo').value = '';
  document.getElementById('arquivoLabel').textContent = 'Clique para selecionar arquivo';
  arquivoSelecionado = null;

  alertEl.innerHTML = '<div class="alert alert-success">✅ Comprovante enviado! Aguarde análise do administrador.</div>';
  setTimeout(() => alertEl.innerHTML = '', 5000);
}

// ─── HISTÓRICO ────────────────────────────────────────────────────────────────
function renderHistorico() {
  const contrib = getContrib().filter(c => c.associadoId === currentAssoc.id);
  contrib.sort((a, b) => b.mes.localeCompare(a.mes));
  const el = document.getElementById('listaHistorico');

  if (!contrib.length) {
    el.innerHTML = '<p style="color:var(--text3)">Nenhuma contribuição registrada ainda.</p>'; return;
  }

  el.innerHTML = contrib.map(c => `
    <div class="history-item">
      <div class="history-header">
        <span class="history-mes">📅 ${c.mes}</span>
        <span class="badge ${badgeClass(c.status)}">${c.status}</span>
      </div>
      <div style="font-size:.85rem;color:var(--text2)">
        Valor: <strong>R$ ${(c.valor||0).toFixed(2)}</strong>
        ${c.comprovante ? ` &nbsp;|&nbsp; 📎 ${c.comprovante}` : ''}
        &nbsp;|&nbsp; Enviado em: ${c.dataEnvio || '—'}
      </div>
      ${c.mensagem ? `<p class="history-msg">💬 Mensagem: "${c.mensagem}"</p>` : ''}
    </div>
  `).join('');
}

// ─── INIT ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  checkAuth();
  initTheme();
  renderInicio();
  renderDados();

  document.getElementById('themeBtn').addEventListener('click', toggleTheme);

  // Mês padrão = mês atual
  const now = new Date();
  const mesAtual = now.toISOString().slice(0, 7);
  document.getElementById('contrib-mes').value = mesAtual;
});
