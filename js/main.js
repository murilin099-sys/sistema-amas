// ─── DADOS INICIAIS (localStorage) ───────────────────────────────────────────
function initData() {
  if (!localStorage.getItem('amas_associados')) {
    const associados = [
      {
        id: 1, matricula: 'AMAS-001', nome: 'João da Silva', cpf: '111.111.111-11',
        nascimento: '1985-03-15', telefone: '(61) 99111-1111', email: 'joao@email.com',
        endereco: 'Rua das Flores, 10 – São Sebastião', profissao: 'Comerciante',
        dataEntrada: '2022-01-10', status: 'Regular', senha: '123456', primeiroLogin: false
      },
      {
        id: 2, matricula: 'AMAS-002', nome: 'Maria Oliveira', cpf: '222.222.222-22',
        nascimento: '1990-07-22', telefone: '(61) 99222-2222', email: 'maria@email.com',
        endereco: 'Av. Central, 55 – São Sebastião', profissao: 'Professora',
        dataEntrada: '2022-05-18', status: 'Inadimplente', senha: '123456', primeiroLogin: false
      },
      {
        id: 3, matricula: 'AMAS-003', nome: 'Carlos Mendes', cpf: '333.333.333-33',
        nascimento: '1978-11-05', telefone: '(61) 99333-3333', email: 'carlos@email.com',
        endereco: 'Quadra 12, Lote 5 – São Sebastião', profissao: 'Técnico',
        dataEntrada: '2023-02-20', status: 'Pendente', senha: '123456', primeiroLogin: true
      }
    ];
    localStorage.setItem('amas_associados', JSON.stringify(associados));
  }

  if (!localStorage.getItem('amas_contribuicoes')) {
    const contribuicoes = [
      { id: 1, associadoId: 1, mes: '2025-01', valor: 50, status: 'Aprovado', comprovante: null, mensagem: '', dataEnvio: '2025-01-05' },
      { id: 2, associadoId: 1, mes: '2025-02', valor: 50, status: 'Aprovado', comprovante: null, mensagem: '', dataEnvio: '2025-02-06' },
      { id: 3, associadoId: 1, mes: '2025-03', valor: 50, status: 'Em análise', comprovante: null, mensagem: '', dataEnvio: '2025-03-04' },
      { id: 4, associadoId: 2, mes: '2025-01', valor: 50, status: 'Aprovado', comprovante: null, mensagem: '', dataEnvio: '2025-01-08' },
      { id: 5, associadoId: 3, mes: '2025-03', valor: 50, status: 'Revisão solicitada', comprovante: null, mensagem: 'Comprovante ilegível. Favor reenviar.', dataEnvio: '2025-03-10' }
    ];
    localStorage.setItem('amas_contribuicoes', JSON.stringify(contribuicoes));
  }

  if (!localStorage.getItem('amas_admin')) {
    localStorage.setItem('amas_admin', JSON.stringify({ cpf: '000.000.000-00', senha: 'admin123' }));
  }

  if (!localStorage.getItem('amas_empresario')) {
    localStorage.setItem('amas_empresario', JSON.stringify({ cpf: 'empresa', senha: 'empresa123' }));
  }

  if (!localStorage.getItem('amas_theme')) {
    localStorage.setItem('amas_theme', 'light');
  }
}

// ─── TEMA ────────────────────────────────────────────────────────────────────
function initTheme() {
  const saved = localStorage.getItem('amas_theme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);
  updateThemeBtn(saved);
}

function updateThemeBtn(theme) {
  const btn = document.getElementById('themeToggle');
  if (btn) btn.textContent = theme === 'dark' ? '☀️' : '🌙';
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('amas_theme', next);
  updateThemeBtn(next);
}

// ─── MODAL LOGIN ─────────────────────────────────────────────────────────────
let selectedProfile = null;

function openLoginModal() {
  document.getElementById('loginModal').classList.add('active');
  document.getElementById('profileStep').style.display = 'block';
  document.getElementById('loginFormStep').classList.remove('visible');
  selectedProfile = null;
  document.querySelectorAll('.profile-card').forEach(c => c.classList.remove('selected'));
}

function closeLoginModal() {
  document.getElementById('loginModal').classList.remove('active');
}

function selectProfile(profile) {
  selectedProfile = profile;
  document.querySelectorAll('.profile-card').forEach(c => c.classList.remove('selected'));
  document.querySelector(`[data-profile="${profile}"]`).classList.add('selected');
  setTimeout(() => showLoginForm(profile), 200);
}

function showLoginForm(profile) {
  document.getElementById('profileStep').style.display = 'none';
  document.getElementById('loginFormStep').classList.add('visible');
  document.getElementById('loginError').style.display = 'none';

  const labels = { admin: 'Administrador', associado: 'Associado', empresario: 'Empresário Parceiro' };
  const icons = { admin: '👨‍💼', associado: '👤', empresario: '🏪' };

  document.getElementById('loginFormContent').innerHTML = `
    <p style="font-size:.85rem;color:var(--text3);margin-bottom:1rem">${icons[profile]} Entrando como <strong>${labels[profile]}</strong></p>
    <div class="form-group" style="margin-bottom:.8rem">
      <label>${profile === 'empresario' ? 'Usuário' : 'CPF'}</label>
      <input type="text" id="loginCPF" placeholder="${profile === 'empresario' ? 'empresa' : '000.000.000-00'}" style="width:100%">
    </div>
    <div class="form-group" style="margin-bottom:1rem">
      <label>Senha</label>
      <input type="password" id="loginSenha" placeholder="••••••••" style="width:100%">
    </div>
    <button class="btn-submit" onclick="doLogin()" style="margin-top:0">Entrar →</button>
  `;

  document.getElementById('loginSenha').addEventListener('keydown', e => {
    if (e.key === 'Enter') doLogin();
  });
}

function backToProfiles() {
  document.getElementById('profileStep').style.display = 'block';
  document.getElementById('loginFormStep').classList.remove('visible');
}

function doLogin() {
  const cpf = document.getElementById('loginCPF').value.trim();
  const senha = document.getElementById('loginSenha').value.trim();
  const errEl = document.getElementById('loginError');

  if (selectedProfile === 'admin') {
    const admin = JSON.parse(localStorage.getItem('amas_admin'));
    if (cpf === admin.cpf && senha === admin.senha) {
      localStorage.setItem('amas_sessao', JSON.stringify({ tipo: 'admin' }));
      window.location.href = 'admin.html';
    } else {
      errEl.style.display = 'block';
    }
  } else if (selectedProfile === 'associado') {
    const associados = JSON.parse(localStorage.getItem('amas_associados'));
    const assoc = associados.find(a => a.cpf === cpf && a.senha === senha);
    if (assoc) {
      localStorage.setItem('amas_sessao', JSON.stringify({ tipo: 'associado', id: assoc.id }));
      window.location.href = 'associado.html';
    } else {
      errEl.style.display = 'block';
    }
  } else if (selectedProfile === 'empresario') {
    const emp = JSON.parse(localStorage.getItem('amas_empresario'));
    if (cpf === emp.cpf && senha === emp.senha) {
      localStorage.setItem('amas_sessao', JSON.stringify({ tipo: 'empresario' }));
      window.location.href = 'empresario.html';
    } else {
      errEl.style.display = 'block';
    }
  }
}

// ─── FORMULÁRIO ASSOCIE-SE ────────────────────────────────────────────────────
function initForm() {
  const form = document.getElementById('formAssociado');
  if (!form) return;

  // Máscara CPF
  const cpfInput = document.getElementById('f-cpf');
  if (cpfInput) {
    cpfInput.addEventListener('input', function () {
      let v = this.value.replace(/\D/g, '');
      if (v.length > 11) v = v.slice(0, 11);
      v = v.replace(/(\d{3})(\d)/, '$1.$2');
      v = v.replace(/(\d{3})(\d)/, '$1.$2');
      v = v.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
      this.value = v;
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    const nome = document.getElementById('f-nome').value.trim();
    const cpf = document.getElementById('f-cpf').value.trim();

    // Verifica CPF duplicado
    const associados = JSON.parse(localStorage.getItem('amas_associados') || '[]');
    if (associados.some(a => a.cpf === cpf)) {
      alert('Este CPF já está cadastrado no sistema.');
      return;
    }

    // Salva solicitação
    const solicitacoes = JSON.parse(localStorage.getItem('amas_solicitacoes') || '[]');
    solicitacoes.push({
      nome, cpf,
      nascimento: document.getElementById('f-nasc').value,
      telefone: document.getElementById('f-tel').value,
      email: document.getElementById('f-email').value,
      endereco: document.getElementById('f-end').value,
      profissao: document.getElementById('f-prof').value,
      motivo: document.getElementById('f-motivo').value,
      data: new Date().toISOString()
    });
    localStorage.setItem('amas_solicitacoes', JSON.stringify(solicitacoes));

    form.reset();
    document.getElementById('formSuccess').style.display = 'block';
    setTimeout(() => document.getElementById('formSuccess').style.display = 'none', 6000);
  });
}

// ─── SCROLL REVEAL ────────────────────────────────────────────────────────────
function initReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); } });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

// ─── INIT ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initData();
  initTheme();
  initForm();
  initReveal();

  const themeBtn = document.getElementById('themeToggle');
  if (themeBtn) themeBtn.addEventListener('click', toggleTheme);

  const openBtn = document.getElementById('openLogin');
  if (openBtn) openBtn.addEventListener('click', openLoginModal);

  const closeBtn = document.getElementById('closeModal');
  if (closeBtn) closeBtn.addEventListener('click', closeLoginModal);

  const overlay = document.getElementById('loginModal');
  if (overlay) overlay.addEventListener('click', e => { if (e.target === overlay) closeLoginModal(); });
});
