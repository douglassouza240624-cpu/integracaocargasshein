// ═══════════════════════ COLORS PALETTE ═══════════════════════
const AVATAR_COLORS = [
  { bg:'rgba(0,212,170,0.18)', color:'#00d4aa' },
  { bg:'rgba(245,166,35,0.18)', color:'#f5a623' },
  { bg:'rgba(77,158,255,0.18)', color:'#4d9eff' },
  { bg:'rgba(255,77,77,0.18)', color:'#ff4d4d' },
  { bg:'rgba(180,100,255,0.18)', color:'#b464ff' },
];
function avatarColor(str) {
  let h = 0; for (let c of str) h = (h*31 + c.charCodeAt(0)) % AVATAR_COLORS.length;
  return AVATAR_COLORS[h];
}
function initials(nome) {
  return nome.split(' ').filter(Boolean).slice(0,2).map(w=>w[0].toUpperCase()).join('');
}

// ═══════════════════════ USER STORE ═══════════════════════
const DEFAULT_USERS = [
  { id:'u1', nome:'Administrador', username:'admin',    email:'admin@gru.com',    senha:'admin123', role:'admin' },
  { id:'u2', nome:'Operador Pista', username:'operador', email:'operador@gru.com', senha:'op123',    role:'operador' },
  { id:'u3', nome:'Agente Pista',   username:'agente',   email:'agente@gru.com',   senha:'ag123',    role:'agente' },
  { id:'u4', nome:'Analista GRU',   username:'analista', email:'analista@gru.com', senha:'ana123',   role:'analista', ativo:true },
];

function getUsers() {
  const raw = localStorage.getItem('gru_users_v2');
  return raw ? JSON.parse(raw) : [...DEFAULT_USERS];
}
function saveUsers(users) { localStorage.setItem('gru_users_v2', JSON.stringify(users)); }

// ═══════════════════════ SESSION ═══════════════════════
let currentUser = null;

function fazerLogin() {
  const username = document.getElementById('login-user').value.trim();
  const senha = document.getElementById('login-pass').value;
  const errEl = document.getElementById('login-error');
  const errMsg = document.getElementById('login-error-msg');
  errEl.classList.remove('show');

  if (!username || !senha) {
    errMsg.textContent = 'Preencha usuário e senha.';
    errEl.classList.add('show'); return;
  }
  const users = getUsers();
  const user = users.find(u => u.username === username && u.senha === senha);
  if (!user) {
    errMsg.textContent = 'Usuário ou senha incorretos.';
    errEl.classList.add('show');
    document.getElementById('login-pass').value = '';
    return;
  }
  currentUser = user;
  // Record lastLogin
  const _allU = getUsers();
  const _ui = _allU.findIndex(u => u.id === user.id);
  if (_ui >= 0) { _allU[_ui].lastLogin = new Date().toISOString(); saveUsers(_allU); currentUser = _allU[_ui]; }
  sessionStorage.setItem('gru_session', JSON.stringify({ id: user.id }));
  entrarNoApp();
}

function entrarNoApp() {
  document.getElementById('login-screen').style.display = 'none';
  document.getElementById('app-shell').style.display = 'flex';

  // Topbar user info
  const ac = avatarColor(currentUser.nome);
  const av = document.getElementById('topbar-avatar');
  av.style.background = ac.bg; av.style.color = ac.color;
  av.textContent = initials(currentUser.nome);
  document.getElementById('topbar-name').textContent = currentUser.nome.split(' ')[0];
  const roleBadge = document.getElementById('topbar-role');
  const _rLabel = { admin:'ADMIN', operador:'OPERADOR', agente:'AGENTE', analista:'ANALISTA' };
  const _rClass = { admin:'role-admin', operador:'role-operador', agente:'role-agente', analista:'role-analista' };
  roleBadge.textContent = _rLabel[currentUser.role] || currentUser.role.toUpperCase();
  roleBadge.className = 'user-role-badge ' + (_rClass[currentUser.role] || 'role-operador');

  // Dropdown info
  document.getElementById('dd-name').textContent = currentUser.nome;
  document.getElementById('dd-email').textContent = currentUser.email || currentUser.username;

  // Show/hide admin tabs
  document.querySelectorAll('.admin-only').forEach(el => {
    el.style.display = currentUser.role === 'admin' ? '' : 'none';
  });

  // Show/hide analista tabs
  document.querySelectorAll('.analista-only').forEach(el => {
    el.style.display = (currentUser.role === 'analista' || currentUser.role === 'admin') ? '' : 'none';
  });

  initApp();
}

function fazerLogout() {
  currentUser = null;
  sessionStorage.removeItem('gru_session');
  document.getElementById('app-shell').style.display = 'none';
  document.getElementById('login-screen').style.display = 'flex';
  document.getElementById('login-user').value = '';
  document.getElementById('login-pass').value = '';
  document.getElementById('login-error').classList.remove('show');
  closeUserMenu();
}

// Check existing session on load
window.addEventListener('DOMContentLoaded', () => {
  // Initialize drop zone click handler
  resetDropZone();

  const session = sessionStorage.getItem('gru_session');
  if (session) {
    const { id } = JSON.parse(session);
    const user = getUsers().find(u => u.id === id);
    // Sempre carrega dados frescos do storage para refletir alterações de perfil/role
    if (user) { currentUser = user; entrarNoApp(); return; }
    // Sessão inválida (usuário removido), limpa e mostra login
    sessionStorage.removeItem('gru_session');
  }
  document.getElementById('login-user').focus();
});

document.getElementById('login-user').addEventListener('keydown', e => { if(e.key==='Enter') document.getElementById('login-pass').focus(); });
document.getElementById('login-pass').addEventListener('keydown', e => { if(e.key==='Enter') fazerLogin(); });

function toggleSenha() {
  const inp = document.getElementById('login-pass');
  const icon = document.getElementById('eye-icon');
  if (inp.type === 'password') {
    inp.type = 'text';
    icon.innerHTML = '<path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>';
  } else {
    inp.type = 'password';
    icon.innerHTML = '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>';
  }
}

// ═══════════════════════ USER MENU ═══════════════════════
function toggleUserMenu() {
  document.getElementById('user-dropdown').classList.toggle('open');
}
function closeUserMenu() {
  document.getElementById('user-dropdown').classList.remove('open');
}
document.addEventListener('click', e => {
  if (!document.getElementById('user-btn').contains(e.target)) closeUserMenu();
});

// ═══════════════════════ USERS MANAGEMENT ═══════════════════════
function renderUsuarios() {
  const isAdmin = currentUser && currentUser.role === 'admin';

  // Show/hide toolbars based on role
  const tbAdmin = document.getElementById('users-toolbar-admin');
  const tbRO    = document.getElementById('users-toolbar-readonly');
  if (tbAdmin) tbAdmin.style.display = isAdmin ? '' : 'none';
  if (tbRO)    tbRO.style.display    = isAdmin ? 'none' : '';

  // Read search/filter from whichever toolbar is active
  const busca = isAdmin
    ? (document.getElementById('filtro-users')?.value || '').toLowerCase()
    : (document.getElementById('filtro-users-ro')?.value || '').toLowerCase();
  const roleF = isAdmin
    ? (document.getElementById('filtro-users-role')?.value || '')
    : (document.getElementById('filtro-users-role-ro')?.value || '');

  let users = getUsers();

  // Stats
  const total   = users.length;
  const admins  = users.filter(u => u.role === 'admin').length;
  const agentes = users.filter(u => u.role === 'agente').length;
  const ativos  = users.filter(u => u.ativo !== false).length;
  const statsRow = document.getElementById('user-stats-row');
  if (statsRow) {
    statsRow.innerHTML = `
    <div style="background:var(--bg2);border:1px solid var(--border);border-radius:var(--radius-lg);padding:14px 18px;display:flex;align-items:center;gap:12px;">
      <div style="width:36px;height:36px;border-radius:50%;background:var(--accent-dim);color:var(--accent);display:flex;align-items:center;justify-content:center;">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:16px;height:16px"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>
      </div>
      <div><div style="font-size:11px;color:var(--text3);text-transform:uppercase;letter-spacing:0.07em;font-weight:600;">Total</div><div style="font-size:24px;font-weight:800;font-family:var(--mono);">${total}</div></div>
    </div>
    <div style="background:var(--bg2);border:1px solid var(--border);border-radius:var(--radius-lg);padding:14px 18px;display:flex;align-items:center;gap:12px;">
      <div style="width:36px;height:36px;border-radius:50%;background:var(--amber-dim);color:var(--amber);display:flex;align-items:center;justify-content:center;">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:16px;height:16px"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
      </div>
      <div><div style="font-size:11px;color:var(--text3);text-transform:uppercase;letter-spacing:0.07em;font-weight:600;">Admins</div><div style="font-size:24px;font-weight:800;font-family:var(--mono);color:var(--amber);">${admins}</div></div>
    </div>
    <div style="background:var(--bg2);border:1px solid var(--border);border-radius:var(--radius-lg);padding:14px 18px;display:flex;align-items:center;gap:12px;">
      <div style="width:36px;height:36px;border-radius:50%;background:var(--blue-dim);color:var(--blue);display:flex;align-items:center;justify-content:center;">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:16px;height:16px"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
      </div>
      <div><div style="font-size:11px;color:var(--text3);text-transform:uppercase;letter-spacing:0.07em;font-weight:600;">Agentes</div><div style="font-size:24px;font-weight:800;font-family:var(--mono);color:var(--blue);">${agentes}</div></div>
    </div>
    <div style="background:var(--bg2);border:1px solid var(--border);border-radius:var(--radius-lg);padding:14px 18px;display:flex;align-items:center;gap:12px;">
      <div style="width:36px;height:36px;border-radius:50%;background:var(--accent-dim);color:var(--accent);display:flex;align-items:center;justify-content:center;">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:16px;height:16px"><circle cx="12" cy="12" r="10"/><polyline points="20 6 9 17 4 12"/></svg>
      </div>
      <div><div style="font-size:11px;color:var(--text3);text-transform:uppercase;letter-spacing:0.07em;font-weight:600;">Ativos</div><div style="font-size:24px;font-weight:800;font-family:var(--mono);color:var(--accent);">${ativos}</div></div>
    </div>`;
  }

  // Apply filters
  if (busca) users = users.filter(u => u.nome.toLowerCase().includes(busca) || u.username.toLowerCase().includes(busca));
  if (roleF) users = users.filter(u => u.role === roleF);

  const grid = document.getElementById('users-grid');
  if (!users.length) {
    grid.innerHTML = `<div class="empty" style="grid-column:1/-1"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="width:40px;height:40px;margin:0 auto 12px;display:block;opacity:.3"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/></svg><p>Nenhum usuário encontrado</p></div>`;
    return;
  }

  const _cardClass  = { admin:'role-admin-card', operador:'role-operador-card', agente:'role-agente-card', analista:'role-analista-card' };
  const _badgeClass = { admin:'role-admin', operador:'role-operador', agente:'role-agente', analista:'role-analista' };
  const _badgeLabel = { admin:'ADMIN', operador:'OPERADOR', agente:'AGENTE', analista:'ANALISTA' };

  grid.innerHTML = users.map(u => {
    const ac       = avatarColor(u.nome);
    const isMe     = u.id === currentUser.id;
    const ativo    = u.ativo !== false;
    const lastLogin = u.lastLogin
      ? new Date(u.lastLogin).toLocaleString('pt-BR', {day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})
      : 'Nunca';

    // Admin-only action buttons
    const adminActions = isAdmin ? `
      <button class="btn btn-ghost btn-sm" onclick="openModalUsuario('${u.id}')" title="Editar usuário" style="padding:5px 7px;">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
      </button>
      ${!isMe ? `
      <button class="btn btn-ghost btn-sm" onclick="toggleAtivoUsuario('${u.id}')" title="${ativo ? 'Desativar conta' : 'Ativar conta'}" style="padding:5px 7px;color:${ativo ? 'var(--amber)' : 'var(--accent)'};">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px"><circle cx="12" cy="12" r="10"/>${ativo ? '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>' : '<polyline points="20 6 9 17 4 12"/>'}</svg>
      </button>
      <button class="btn btn-danger btn-sm" onclick="excluirUsuario('${u.id}')" title="Excluir usuário" style="padding:5px 7px;">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/></svg>
      </button>` : ''}` : '';

    return `<div class="user-card ${_cardClass[u.role] || 'role-operador-card'} ${!ativo ? 'inactive-card' : ''}">
      <div class="user-card-avatar" style="background:${ac.bg};color:${ac.color};">${initials(u.nome)}</div>
      <div class="user-card-info">
        <div class="user-card-name">
          ${u.nome}
          ${isMe ? '<span style="font-size:10px;color:var(--text3);font-family:var(--mono);"> (você)</span>' : ''}
          ${!ativo ? '<span class="inactive-badge">INATIVO</span>' : ''}
        </div>
        <div class="user-card-email">${u.email || u.username}</div>
        <div class="user-card-meta">
          <span class="user-role-badge ${_badgeClass[u.role] || 'role-operador'}">${_badgeLabel[u.role] || u.role.toUpperCase()}</span>
          ${u.turno ? `<span style="font-size:10px;background:var(--bg4);padding:2px 7px;border-radius:4px;color:var(--text2);">⏰ ${u.turno}</span>` : ''}
          ${u.tel   ? `<span style="font-size:10px;color:var(--text3);">📞 ${u.tel}</span>` : ''}
        </div>
        ${u.obs ? `<div style="font-size:11px;color:var(--text3);margin-top:5px;font-family:var(--mono);">${u.obs}</div>` : ''}
        <div style="font-size:10px;color:var(--text3);margin-top:6px;font-family:var(--mono);">Último login: ${lastLogin}</div>
      </div>
      <div class="user-card-actions">${adminActions}</div>
    </div>`;
  }).join('');
}

function toggleAtivoUsuario(id) {
  const users = getUsers();
  const u = users.find(x => x.id === id);
  if (!u) return;
  u.ativo = u.ativo === false ? true : false;
  saveUsers(users);
  renderUsuarios();
  toast(`${u.nome} — conta ${u.ativo ? 'ativada ✓' : 'desativada'}`);
}

function updateUserPreview() {
  const nome = document.getElementById('eu-nome').value.trim() || 'Novo Usuário';
  const role = document.getElementById('eu-role').value;
  const ac   = avatarColor(nome);
  const av   = document.getElementById('eu-avatar-preview');
  av.style.background = ac.bg; av.style.color = ac.color;
  av.textContent = initials(nome) || '?';
  document.getElementById('eu-avatar-nome').textContent = nome;
  const _previewLabel = { admin:'Administrador', operador:'Operador', agente:'Agente', analista:'Analista' };
  document.getElementById('eu-avatar-role').textContent = _previewLabel[role] || role;
}

function syncToggleUI() {
  const checked = document.getElementById('eu-ativo').checked;
  document.getElementById('eu-ativo-track').style.background = checked ? 'var(--accent)' : 'var(--bg4)';
  document.getElementById('eu-ativo-thumb').style.transform = checked ? 'translateX(20px)' : 'translateX(0)';
}

function openModalUsuario(id) {
  closeUserMenu();
  document.getElementById('eu-id').value = '';
  document.getElementById('modal-user-title').textContent = 'Novo Usuário';
  ['eu-nome','eu-user','eu-email','eu-senha','eu-tel','eu-obs'].forEach(f => document.getElementById(f).value='');
  document.getElementById('eu-role').value = 'operador';
  document.getElementById('eu-turno').value = '';
  document.getElementById('eu-senha-aviso').style.display = 'none';
  document.getElementById('eu-senha').placeholder = 'Mínimo 6 caracteres';
  document.getElementById('eu-ativo').checked = true;
  syncToggleUI(); updateUserPreview();
  if (id) {
    const u = getUsers().find(x => x.id === id);
    if (u) {
      document.getElementById('modal-user-title').textContent = 'Editar Usuário';
      document.getElementById('eu-id').value     = u.id;
      document.getElementById('eu-nome').value   = u.nome;
      document.getElementById('eu-user').value   = u.username;
      document.getElementById('eu-email').value  = u.email  || '';
      document.getElementById('eu-tel').value    = u.tel    || '';
      document.getElementById('eu-obs').value    = u.obs    || '';
      document.getElementById('eu-role').value   = u.role;
      document.getElementById('eu-turno').value  = u.turno  || '';
      document.getElementById('eu-senha').placeholder = '(deixe em branco para manter)';
      document.getElementById('eu-senha-aviso').style.display = 'block';
      document.getElementById('eu-ativo').checked = u.ativo !== false;
      syncToggleUI(); updateUserPreview();
    }
  }
  document.getElementById('eu-ativo').addEventListener('change', syncToggleUI);
  document.getElementById('modal-user-overlay').classList.add('open');
  setTimeout(() => document.getElementById('eu-nome').focus(), 50);
}

function closeModalUser() { document.getElementById('modal-user-overlay').classList.remove('open'); }
function closeModalUserOutside(e) { if(e.target===document.getElementById('modal-user-overlay')) closeModalUser(); }

function salvarUsuario() {
  const nome     = document.getElementById('eu-nome').value.trim();
  const username = document.getElementById('eu-user').value.trim().toLowerCase();
  const email    = document.getElementById('eu-email').value.trim();
  const senha    = document.getElementById('eu-senha').value;
  const role     = document.getElementById('eu-role').value;
  const turno    = document.getElementById('eu-turno').value;
  const tel      = document.getElementById('eu-tel').value.trim();
  const obs      = document.getElementById('eu-obs').value.trim();
  const ativo    = document.getElementById('eu-ativo').checked;
  const id       = document.getElementById('eu-id').value;

  if (!nome || !username) { toast('Preencha nome e usuário'); return; }
  const users = getUsers();
  const dup = users.find(u => u.username === username && u.id !== id);
  if (dup) { toast('Nome de usuário já existe'); return; }

  if (id) {
    const i = users.findIndex(u => u.id === id);
    if (i >= 0) {
      Object.assign(users[i], { nome, username, email, role, turno, tel, obs, ativo });
      if (senha) {
        if (senha.length < 6) { toast('Senha mínima: 6 caracteres'); return; }
        users[i].senha = senha;
      }
    }
  } else {
    if (!senha || senha.length < 6) { toast('Informe senha com mínimo 6 caracteres'); return; }
    users.push({ id: 'u'+Date.now(), nome, username, email, senha, role, turno, tel, obs, ativo: true });
  }
  saveUsers(users);
  closeModalUser();
  renderUsuarios();
  toast(id ? `✅ ${nome} atualizado` : `✅ ${nome} criado`);
}

function excluirUsuario(id) {
  const users = getUsers();
  const u = users.find(x => x.id === id);
  if (!u || !confirm(`Excluir usuário "${u.nome}"? Esta ação não pode ser desfeita.`)) return;
  saveUsers(users.filter(x => x.id !== id));
  renderUsuarios();
  toast('Usuário removido');
}

// ═══════════════════════ MY PROFILE ═══════════════════════
function openMeuPerfil() {
  closeUserMenu();
  const ac = avatarColor(currentUser.nome);
  const av = document.getElementById('perfil-avatar');
  av.style.background = ac.bg; av.style.color = ac.color;
  av.textContent = initials(currentUser.nome);
  document.getElementById('perfil-nome').textContent = currentUser.nome;
  document.getElementById('perfil-email').textContent = currentUser.email || currentUser.username;
  document.getElementById('perfil-nova-senha').value = '';
  document.getElementById('perfil-conf-senha').value = '';
  document.getElementById('modal-perfil-overlay').classList.add('open');
}
function closeModalPerfil() { document.getElementById('modal-perfil-overlay').classList.remove('open'); }
function closeModalPerfilOutside(e) { if(e.target===document.getElementById('modal-perfil-overlay')) closeModalPerfil(); }

function salvarPerfil() {
  const nova = document.getElementById('perfil-nova-senha').value;
  const conf = document.getElementById('perfil-conf-senha').value;
  if (!nova && !conf) { closeModalPerfil(); return; }
  if (nova.length < 6) { toast('Senha mínima: 6 caracteres'); return; }
  if (nova !== conf) { toast('As senhas não conferem'); return; }
  const users = getUsers();
  const i = users.findIndex(u=>u.id===currentUser.id);
  if (i>=0) { users[i].senha = nova; currentUser.senha = nova; saveUsers(users); }
  closeModalPerfil();
  toast('Senha alterada com sucesso');
}

// ═══════════════════════ DATA ═══════════════════════
const COMPANIES = [
  // ── Brasil ──────────────────────────────────────
  { s:'LA', n:'LATAM Airlines', p:'Brasil/Chile' },
  { s:'G3', n:'Gol Linhas Aéreas', p:'Brasil' },
  { s:'AD', n:'Azul Linhas Aéreas', p:'Brasil' },
  // ── América do Norte ────────────────────────────
  { s:'AA', n:'American Airlines', p:'EUA' },
  { s:'DL', n:'Delta Air Lines', p:'EUA' },
  { s:'UA', n:'United Airlines', p:'EUA' },
  { s:'5Y', n:'Atlas Air', p:'EUA' },
  { s:'FX', n:'FedEx Express', p:'EUA' },
  { s:'UPS', n:'UPS Airlines', p:'EUA' },
  // ── América Latina ───────────────────────────────
  { s:'4M', n:'LAN Cargo', p:'Chile' },
  { s:'CM', n:'Copa Airlines', p:'Panamá' },
  { s:'AV', n:'Avianca Cargo', p:'Colômbia' },
  // ── Europa ──────────────────────────────────────
  { s:'BA', n:'British Airways', p:'Reino Unido' },
  { s:'LH', n:'Lufthansa Cargo', p:'Alemanha' },
  { s:'AF', n:'Air France / KLM Cargo', p:'França' },
  { s:'IB', n:'Iberia', p:'Espanha' },
  { s:'TP', n:'TAP Air Portugal', p:'Portugal' },
  { s:'AZ', n:'ITA Airways (ex-Alitalia)', p:'Itália' },
  { s:'SK', n:'SAS Cargo', p:'Escandinávia' },
  { s:'CV', n:'Cargolux', p:'Luxemburgo' },
  // ── Oriente Médio ────────────────────────────────
  { s:'EK', n:'Emirates / Emirates SkyCargo', p:'EAU' },
  { s:'QR', n:'Qatar Airways Cargo', p:'Qatar' },
  { s:'EY', n:'Etihad Cargo', p:'EAU' },
  { s:'SV', n:'Saudia Cargo', p:'Arábia Saudita' },
  { s:'TK', n:'Turkish Airlines Cargo', p:'Turquia' },
  // ── África ──────────────────────────────────────
  { s:'ET', n:'Ethiopian Airlines Cargo', p:'Etiópia' },
  { s:'KQ', n:'Kenya Airways Cargo', p:'Quênia' },
  { s:'MS', n:'EgyptAir Cargo', p:'Egito' },
  // ── Ásia / Pacífico ──────────────────────────────
  { s:'CX', n:'Cathay Pacific Cargo', p:'Hong Kong' },
  { s:'CA', n:'Air China Cargo', p:'China' },
  { s:'MU', n:'China Eastern Cargo', p:'China' },
  { s:'CZ', n:'China Southern Cargo', p:'China' },
  { s:'CI', n:'China Airlines Cargo', p:'Taiwan' },
  { s:'KE', n:'Korean Air Cargo', p:'Coreia do Sul' },
  { s:'JL', n:'Japan Airlines Cargo', p:'Japão' },
  { s:'NH', n:'ANA Cargo', p:'Japão' },
  { s:'SQ', n:'Singapore Airlines Cargo', p:'Singapura' },
  { s:'TG', n:'Thai Airways Cargo', p:'Tailândia' },
];

let cargas = JSON.parse(localStorage.getItem('gru_cargas_v2') || '[]');
let historico = JSON.parse(localStorage.getItem('gru_hist_v2') || '[]');
let chartTipos = null;

function save() {
  localStorage.setItem('gru_cargas_v2', JSON.stringify(cargas));
  localStorage.setItem('gru_hist_v2', JSON.stringify(historico));
}

function uid() { return 'id_' + Date.now() + '_' + Math.random().toString(36).slice(2,7); }
function hoje() { return new Date().toISOString().slice(0,10); }
function fmtDate(d) { return d ? d.split('-').reverse().join('/') : '—'; }

function tempoEspera(c) {
  // Usa hora de chegada na pista se disponível, senão hora de descida
  const horaRef = c.horaChegada || c.hora;
  const dataRef = c.data;
  if (!horaRef) return null;
  const base = dataRef ? new Date(dataRef + 'T' + horaRef) : (() => {
    const d = new Date(); const [h,m] = horaRef.split(':').map(Number);
    d.setHours(h,m,0,0); return d;
  })();
  if (isNaN(base.getTime())) return null;
  const diff = Math.floor((Date.now() - base.getTime()) / 60000);
  if (diff < 0) return null;
  const hh = Math.floor(diff/60), mm = diff%60;
  return { total: diff, str: hh > 0 ? `${hh}h ${String(mm).padStart(2,'0')}m` : `${mm}m` };
}

// ═══════════════════════ UI HELPERS ═══════════════════════
function statusBadge(s) {
  if (!s) return '<span class="badge badge-gray">—</span>';
  if (s==='Liberado') return `<span class="badge badge-green"><span class="dot"></span>${s}</span>`;
  if (s==='Aguardando na Pista') return `<span class="badge badge-amber"><span class="dot"></span>Aguardando</span>`;
  if (s==='Não Localizado') return `<span class="badge badge-red"><span class="dot"></span>Não Loc.</span>`;
  return `<span class="badge badge-blue"><span class="dot"></span>${s}</span>`;
}

function ck(v) { return v ? '<span class="ck-yes">✓</span>' : '<span class="ck-no">·</span>'; }

function toast(msg) {
  const el = document.getElementById('toast');
  document.getElementById('toast-msg').textContent = msg;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 2800);
}

function toggleCheck(lblId, cbId) {
  document.getElementById(lblId).classList.toggle('checked', document.getElementById(cbId).checked);
}

// ═══════════════════════ CLOCK ═══════════════════════
function updateClock() {
  document.getElementById('clock').textContent =
    new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',second:'2-digit'});
}
setInterval(updateClock, 1000);
updateClock();

// ═══════════════════════ NAVIGATION ═══════════════════════
function goPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-tab').forEach(b => b.classList.remove('active'));
  document.getElementById('page-'+id).classList.add('active');
  document.getElementById('nav-'+id).classList.add('active');
  if (id==='dashboard') renderDashboard();
  if (id==='alertas') renderAlertas();
  if (id==='historico') renderHistorico();
  if (id==='usuarios') renderUsuarios();
  if (id==='analise') renderAnalise();
  closeUserMenu();
}

// ═══════════════════════ REGISTRO DIÁRIO ═══════════════════════

// Monta o HTML do tempo de espera para uma carga (reutilizado pelo ticker)
function buildTempoHtml(c) {
  if (c.status !== 'Aguardando na Pista') return '—';
  const t = tempoEspera(c);
  if (!t) return '—';
  const cls = t.total > 120 ? 'time-crit' : t.total > 60 ? 'time-warn' : 'time-ok';
  const label = c.horaChegada ? `⏱ ${t.str}` : `~${t.str}`;
  const title = c.horaChegada ? 'Calculado desde a chegada na pista' : 'Calculado desde a hora de descida';
  return `<span class="${cls}" title="${title}">${label}</span>`;
}

// Atualiza APENAS as células de tempo sem re-renderizar a tabela inteira
function tickEspera() {
  document.querySelectorAll('[data-espera-id]').forEach(cell => {
    const id = cell.dataset.esperaId;
    const c = cargas.find(x => x.id === id);
    if (c) cell.innerHTML = buildTempoHtml(c);
  });
  const el = document.getElementById('last-update-time');
  if (el) {
    el.textContent = new Date().toLocaleTimeString('pt-BR', {hour:'2-digit', minute:'2-digit', second:'2-digit'});
    el.classList.add('tick-flash');
    setTimeout(() => el.classList.remove('tick-flash'), 600);
  }
  updateAlertPill();
  if (document.getElementById('page-alertas').classList.contains('active')) renderAlertas();
}

function renderTable() {
  const statusF = document.getElementById('filtro-status').value;
  const busca = document.getElementById('filtro-busca').value.toLowerCase();
  const filtered = cargas.filter(c => {
    if (statusF && c.status !== statusF) return false;
    if (busca && !(c.uld||'').toLowerCase().includes(busca) && !(c.comp||'').toLowerCase().includes(busca)) return false;
    return true;
  });
  const tb = document.getElementById('tbody-registro');
  if (!filtered.length) {
    tb.innerHTML = `<tr><td colspan="16"><div class="empty">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M20 7H4a2 2 0 00-2 2v10a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2z"/><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/></svg>
      <p>Nenhuma carga registrada</p><small>Clique em "Nova Carga" para começar</small>
    </div></td></tr>`;
    return;
  }
  tb.innerHTML = filtered.map((c, i) => {
    const tHtml = buildTempoHtml(c);
    // Status quick-change popup
    const statusOpts = [
      { v:'Liberado', cls:'badge-green', dot:'var(--accent)' },
      { v:'Aguardando na Pista', cls:'badge-amber', dot:'var(--amber)' },
      { v:'Não Localizado', cls:'badge-red', dot:'var(--red)' },
    ];
    const popId = `sp_${c.id}`;
    const statusPopHtml = `
      <div class="status-cell">
        <span style="cursor:pointer;" onclick="toggleStatusPop('${popId}',event)">${statusBadge(c.status)} <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:10px;height:10px;vertical-align:middle;color:var(--text3)"><polyline points="6 9 12 15 18 9"/></svg></span>
        <div class="status-pop" id="${popId}">
          ${statusOpts.map(o=>`<button class="status-pop-item" onclick="quickStatus('${c.id}','${o.v}','${popId}')"><span class="dot" style="background:${o.dot}"></span>${o.v}</button>`).join('')}
        </div>
      </div>`;
    const _rowCls = c.status==='Liberado'?'row-lib':c.status==='Aguardando na Pista'?'row-aw':c.status==='Não Localizado'?'row-nl':'';
    return `<tr class="${_rowCls}">
      <td class="text-mono text-muted">${i+1}</td>
      <td class="mono" style="font-weight:600;letter-spacing:0.04em;">${c.uld||'—'}</td>
      <td class="text-mono text-sm">${fmtDate(c.data)}</td>
      <td class="mono text-sm">${c.hora||'—'}</td>
      <td class="mono text-sm">${c.horaChegada ? `<span style="color:var(--blue)">${c.horaChegada}</span>` : '<span style="color:var(--text3)">—</span>'}</td>
      <td class="text-sm">${c.comp||'—'}</td>
      <td style="text-align:center">${ck(c.pmc)}</td>
      <td style="text-align:center">${ck(c.pag)}</td>
      <td style="text-align:center">${ck(c.ake)}</td>
      <td style="text-align:center">${ck(c.carr)}</td>
      <td data-espera-id="${c.id}">${tHtml}</td>
      <td data-sla-id="${c.id}">${buildSlaCell(c)}</td>
      <td>${statusPopHtml}</td>
      <td class="text-sm text-muted mono" style="max-width:200px;">${(c.awbs&&c.awbs.length)?c.awbs.map(a=>`<span style="display:inline-block;background:rgba(77,158,255,0.1);border:1px solid rgba(77,158,255,0.2);border-radius:4px;padding:1px 5px;margin:1px;font-size:11px;white-space:nowrap;">${a}</span>`).join(''):'—'}</td>
      <td class="text-sm text-muted" style="max-width:160px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${c.obs||''}">${c.obs||'—'}</td>
      <td style="white-space:nowrap;">
        <button class="btn btn-ghost btn-sm" onclick="editarCarga('${c.id}')" title="Editar" style="padding:4px 6px;">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
        </button>
        <button class="btn btn-danger btn-sm" onclick="excluirCarga('${c.id}')" title="Excluir" style="padding:4px 6px;">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/></svg>
        </button>
      </td>
    </tr>`;
  }).join('');
  updateAlertPill();
}

// Quick status change from table
function quickStatus(cargaId, novoStatus, popId) {
  const c = cargas.find(x => x.id === cargaId);
  if (c) { c.status = novoStatus; save(); renderAll(); toast(`${c.uld} → ${novoStatus}`); }
  document.getElementById(popId)?.classList.remove('open');
}
let _openStatusPop = null;
function toggleStatusPop(popId, e) {
  e.stopPropagation();
  const el = document.getElementById(popId);
  if (_openStatusPop && _openStatusPop !== el) _openStatusPop.classList.remove('open');
  el.classList.toggle('open');
  _openStatusPop = el.classList.contains('open') ? el : null;
}
document.addEventListener('click', () => { if (_openStatusPop) { _openStatusPop.classList.remove('open'); _openStatusPop = null; } });

function updateAlertPill() {
  const n = cargas.filter(c => c.status === 'Aguardando na Pista').length;
  const el = document.getElementById('alert-pill');
  if (n > 0) { el.style.display = 'inline'; el.textContent = n; }
  else el.style.display = 'none';
}

// ═══════════════════════ ALERTAS v9 ═══════════════════════
let _alertFilter = 'todos';

function setAlertFilter(f) {
  _alertFilter = f;
  ['todos','critico','atencao','ok'].forEach(k => {
    const btn = document.getElementById('af-' + k);
    if (!btn) return;
    btn.classList.toggle('active', k === f);
  });
  renderAlertas();
}

function _alertSev(c) {
  const t = tempoEspera(c);
  if (!t) return 'safe';
  if (t.total > 120) return 'critical';
  if (t.total > 60)  return 'warning';
  return 'safe';
}

function _alertSevIcon(sev) {
  if (sev === 'critical') return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>';
  if (sev === 'warning')  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>';
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>';
}

function _alertSevLabel(sev) {
  if (sev === 'critical') return '<span style="font-size:10px;font-weight:700;padding:2px 7px;border-radius:4px;background:var(--red-dim);color:var(--red);border:1px solid rgba(255,77,77,0.25);">CRÍTICO</span>';
  if (sev === 'warning')  return '<span style="font-size:10px;font-weight:700;padding:2px 7px;border-radius:4px;background:var(--amber-dim);color:var(--amber);border:1px solid rgba(245,166,35,0.25);">ATENÇÃO</span>';
  return '<span style="font-size:10px;font-weight:700;padding:2px 7px;border-radius:4px;background:var(--accent-dim);color:var(--accent);border:1px solid rgba(0,212,170,0.25);">NO PRAZO</span>';
}

function _alertBarColor(sev) {
  if (sev === 'critical') return 'var(--red)';
  if (sev === 'warning')  return 'var(--amber)';
  return 'var(--accent)';
}

function renderAlertas() {
  const aguard = cargas.filter(c => c.status === 'Aguardando na Pista');

  // Summary bar
  const nCrit = aguard.filter(c => _alertSev(c) === 'critical').length;
  const nWarn = aguard.filter(c => _alertSev(c) === 'warning').length;
  const nSafe = aguard.filter(c => _alertSev(c) === 'safe').length;
  const sumBar = document.getElementById('alertas-summary-bar');
  if (sumBar) {
    sumBar.innerHTML = `
      <div class="alertas-summary-chip chip-total">
        <span class="chip-count">${aguard.length}</span> aguardando
      </div>
      ${nCrit ? `<div class="alertas-summary-chip chip-crit"><span class="chip-count">${nCrit}</span> crítico${nCrit>1?'s':''}</div>` : ''}
      ${nWarn ? `<div class="alertas-summary-chip chip-warn"><span class="chip-count">${nWarn}</span> atenção</div>` : ''}
      ${nSafe ? `<div class="alertas-summary-chip chip-ok"><span class="chip-count">${nSafe}</span> no prazo</div>` : ''}
    `;
  }

  // Apply filter
  let list = aguard;
  if (_alertFilter === 'critico') list = aguard.filter(c => _alertSev(c) === 'critical');
  else if (_alertFilter === 'atencao') list = aguard.filter(c => _alertSev(c) === 'warning');
  else if (_alertFilter === 'ok') list = aguard.filter(c => _alertSev(c) === 'safe');

  // Apply sort
  const sortBy = document.getElementById('alertas-sort')?.value || 'espera';
  if (sortBy === 'espera') list.sort((a,b) => (tempoEspera(b)?.total||0) - (tempoEspera(a)?.total||0));
  else if (sortBy === 'comp') list.sort((a,b) => (a.comp||'').localeCompare(b.comp||''));
  else if (sortBy === 'uld') list.sort((a,b) => (a.uld||'').localeCompare(b.uld||''));

  const cont = document.getElementById('alertas-container');
  if (!aguard.length) {
    cont.innerHTML = `<div class="empty">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
      <p>Nenhuma carga aguardando na pista</p><small>Tudo liberado!</small>
    </div>`;
    return;
  }
  if (!list.length) {
    cont.innerHTML = `<div class="empty">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
      <p>Nenhuma carga neste filtro</p><small>Altere o filtro acima para ver outros itens</small>
    </div>`;
    return;
  }

  const SLA_MIN = 120;
  cont.innerHTML = list.map(c => {
    const t = tempoEspera(c);
    const sev = _alertSev(c);
    const refLabel = c.horaChegada ? `Chegada pista: ${c.horaChegada}` : `Descida: ${c.hora||'—'}`;
    const barPct = t ? Math.min(100, Math.round(t.total / SLA_MIN * 100)) : 0;
    const barColor = _alertBarColor(sev);
    const overPct = t && t.total > SLA_MIN ? Math.round((t.total - SLA_MIN) / SLA_MIN * 100) : 0;
    const slaLabel = t
      ? (sev === 'critical'
          ? `SLA excedido em ${t.total - SLA_MIN}min`
          : `${SLA_MIN - t.total}min restantes`)
      : '';

    return `<div class="alert-card ${sev}">
      <div class="alert-icon ${sev}">${_alertSevIcon(sev)}</div>
      <div class="alert-body">
        <div class="alert-uld-row">
          <span class="alert-uld">${c.uld||'—'}</span>
          ${_alertSevLabel(sev)}
        </div>
        <div class="alert-meta">
          <strong>${c.comp||'—'}</strong> · ${refLabel} · ${fmtDate(c.data)}
          ${t ? ` · <span class="alert-time ${sev}">⏱ ${t.str} de espera</span>` : ''}
        </div>
        ${c.obs ? `<div style="font-size:12px;color:var(--text3);margin-top:2px;font-family:var(--mono);">📝 ${c.obs}</div>` : ''}
        <div class="alert-sla-bar-wrap">
          <div class="alert-sla-bar-fill" style="width:${barPct}%;background:${barColor};"></div>
        </div>
        <div class="alert-sla-label">
          <span>${t ? t.str : '—'} / 2h00 SLA</span>
          <span style="color:${barColor};">${slaLabel}</span>
        </div>
      </div>
      <div class="alert-actions">
        <button class="btn btn-primary btn-sm" onclick="liberarCarga('${c.id}')">✓ Liberar</button>
        <div class="alert-status-wrap">
          <button class="btn btn-sm" style="border-color:rgba(77,158,255,0.3);color:var(--blue);width:100%;"
            onclick="toggleAlertStatusPop('${c.id}')">⇆ Status</button>
          <div class="alert-status-pop" id="asp-${c.id}">
            ${['Liberado','Não Localizado'].map(s =>
              `<button class="status-pop-item" onclick="mudarStatusAlerta('${c.id}','${s}')">
                <span class="dot" style="background:${s==='Liberado'?'var(--accent)':'var(--red)'}"></span>${s}
              </button>`).join('')}
          </div>
        </div>
        <button class="btn btn-ghost btn-sm" onclick="editarCarga('${c.id}');goPage('registro')">Editar</button>
      </div>
    </div>`;
  }).join('');
}

function toggleAlertStatusPop(id) {
  document.querySelectorAll('.alert-status-pop').forEach(p => {
    if (p.id !== 'asp-' + id) p.classList.remove('open');
  });
  const pop = document.getElementById('asp-' + id);
  if (pop) pop.classList.toggle('open');
}

function mudarStatusAlerta(id, novoStatus) {
  const c = cargas.find(x => x.id === id);
  if (!c) return;
  c.status = novoStatus;
  saveCargas();
  renderAll();
  renderAlertas();
  toast('Status atualizado: ' + novoStatus);
}

// Fecha popups de status ao clicar fora
document.addEventListener('click', e => {
  if (!e.target.closest('.alert-status-wrap')) {
    document.querySelectorAll('.alert-status-pop').forEach(p => p.classList.remove('open'));
  }
});

// ═══════════════════════ DASHBOARD ═══════════════════════
function renderDashboard() {
  const total = cargas.length;
  const lib = cargas.filter(c=>c.status==='Liberado').length;
  const ag  = cargas.filter(c=>c.status==='Aguardando na Pista').length;
  const nl  = cargas.filter(c=>c.status==='Não Localizado').length;

  // ── KPIs ──────────────────────────────────────────────────────────────
  document.getElementById('kpi-grid').innerHTML = `
    <div class="kpi k-total"><div class="kpi-label">Total ULDs</div><div class="kpi-value">${total}</div><div class="kpi-sub">registros hoje</div></div>
    <div class="kpi k-green"><div class="kpi-label">Liberados</div><div class="kpi-value">${lib}</div><div class="kpi-sub">${total?Math.round(lib/total*100):0}% do total</div></div>
    <div class="kpi k-amber"><div class="kpi-label">Aguardando</div><div class="kpi-value">${ag}</div><div class="kpi-sub">${total?Math.round(ag/total*100):0}% do total</div></div>
    <div class="kpi k-red"><div class="kpi-label">Não Localizados</div><div class="kpi-value">${nl}</div><div class="kpi-sub">${total?Math.round(nl/total*100):0}% do total</div></div>
  `;

  // ── Tabela por companhia ───────────────────────────────────────────────
  const byComp = {};
  cargas.forEach(c => {
    const k = c.comp || 'Não informado';
    if (!byComp[k]) byComp[k] = {ulds:0,pmc:0,pag:0,ake:0,carr:0};
    byComp[k].ulds++;
    if (c.pmc)  byComp[k].pmc++;
    if (c.pag)  byComp[k].pag++;
    if (c.ake)  byComp[k].ake++;
    if (c.carr) byComp[k].carr++;
  });
  const rows = Object.entries(byComp).sort((a,b)=>b[1].ulds-a[1].ulds);
  document.getElementById('tbody-dash-comp').innerHTML = rows.length
    ? rows.map(([n,v])=>`<tr>
        <td class="text-sm">${n}</td>
        <td class="mono" style="font-weight:600;">${v.ulds}</td>
        <td class="text-sm text-muted">${v.pmc||'—'}</td>
        <td class="text-sm text-muted">${v.pag||'—'}</td>
        <td class="text-sm text-muted">${v.ake||'—'}</td>
        <td class="text-sm text-muted">${v.carr||'—'}</td>
      </tr>`).join('')
    : `<tr><td colspan="6"><div class="empty" style="padding:20px;"><small>Sem dados ainda</small></div></td></tr>`;

  // ── Doughnut tipos de carga ────────────────────────────────────────────
  const pmc=cargas.filter(c=>c.pmc).length, pag=cargas.filter(c=>c.pag).length,
        ake=cargas.filter(c=>c.ake).length, carr=cargas.filter(c=>c.carr).length;
  if (chartTipos) chartTipos.destroy();
  const ctx = document.getElementById('chart-tipos');
  if (ctx) {
    chartTipos = new Chart(ctx, {
      type: 'doughnut',
      data: { labels:['PMC','PAG','AKE','Carretinha'], datasets:[{ data:[pmc,pag,ake,carr], backgroundColor:['#00d4aa','#f5a623','#4d9eff','#ff4d4d'], borderWidth:0, hoverOffset:6 }] },
      options: { responsive:true, maintainAspectRatio:false, plugins:{ legend:{ position:'right', labels:{ color:'#8a8f9e', font:{size:13,family:"'Syne',sans-serif"}, padding:16, usePointStyle:true, pointStyleWidth:10 } } }, cutout:'65%' }
    });
  }

  // ── Gráfico: tempo médio de espera por companhia ───────────────────────
  renderEsperaChart();
}

function renderEsperaChart() {
  const body = document.getElementById('dash-espera-body');
  if (!body) return;

  // Coleta apenas ULDs aguardando na pista com tempo calculável
  const aguardando = cargas.filter(c => c.status === 'Aguardando na Pista');
  const byComp = {};

  aguardando.forEach(c => {
    const t = tempoEspera(c);
    if (!t) return;
    const sigla = (c.comp || 'Não informado').split('—')[0].trim(); // pega só a sigla se "LA — LATAM"
    const nome  = c.comp || 'Não informado';
    if (!byComp[nome]) byComp[nome] = { sigla, nome, total: 0, count: 0, max: 0 };
    byComp[nome].total += t.total;
    byComp[nome].count++;
    if (t.total > byComp[nome].max) byComp[nome].max = t.total;
  });

  const entries = Object.values(byComp)
    .map(v => ({ ...v, media: Math.round(v.total / v.count) }))
    .sort((a, b) => b.media - a.media);

  if (!entries.length) {
    body.innerHTML = `<div class="empty" style="padding:32px 24px;">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="width:36px;height:36px;margin:0 auto 10px;display:block;opacity:.3"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
      <p>Sem cargas aguardando na pista</p>
      <small>O gráfico aparece quando há ULDs com status "Aguardando na Pista"</small>
    </div>`;
    return;
  }

  const maxMedia = entries[0].media; // já ordenado desc

  function barColor(min) {
    if (min > 120) return 'var(--red)';
    if (min > 60)  return 'var(--amber)';
    return 'var(--accent)';
  }
  function fmtMin(min) {
    const h = Math.floor(min / 60), m = min % 60;
    return h > 0 ? `${h}h ${String(m).padStart(2,'0')}m` : `${m}m`;
  }

  body.innerHTML = `<div class="dash-espera-rows">
    ${entries.map(e => {
      const pct   = maxMedia > 0 ? Math.round((e.media / maxMedia) * 100) : 0;
      const color = barColor(e.media);
      const label = fmtMin(e.media);
      const showInBar = pct >= 18; // só mostra label dentro da barra se tiver espaço
      return `<div class="dash-espera-row" title="${e.nome} · Média: ${label} · Máx: ${fmtMin(e.max)} · ${e.count} ULD(s)">
        <div class="dash-espera-comp" title="${e.nome}">${e.nome}</div>
        <div class="dash-espera-bar-wrap">
          <div class="dash-espera-bar" style="width:${pct}%;background:${color};">
            ${showInBar ? `<span>${label}</span>` : ''}
          </div>
        </div>
        <div class="dash-espera-val" style="color:${color};">${label}</div>
        <div class="dash-espera-ulds">${e.count} ULD${e.count>1?'s':''}</div>
      </div>`;
    }).join('')}
  </div>`;
}

// ═══════════════════════ HISTÓRICO ═══════════════════════
// Define datas de início e fim para os atalhos rápidos
function setHistPeriodo(dias) {
  const ini = document.getElementById('hist-data-ini');
  const fim = document.getElementById('hist-data-fim');
  // Marca botão ativo
  document.querySelectorAll('.hist-quick-btn').forEach(b => b.classList.remove('active'));
  event.target.classList.add('active');
  if (dias < 0) {
    // "Tudo" — limpa as datas
    ini.value = '';
    fim.value = '';
  } else {
    const now = new Date();
    const start = new Date(now);
    start.setDate(now.getDate() - dias);
    ini.value = start.toISOString().slice(0, 10);
    fim.value = now.toISOString().slice(0, 10);
  }
  renderHistorico();
}

// estado de pastas abertas
let _histOpenFolders = new Set();

function renderHistorico() {
  const busca  = (document.getElementById('filtro-hist')?.value || '').toLowerCase();
  const iniVal = document.getElementById('hist-data-ini')?.value || '';
  const fimVal = document.getElementById('hist-data-fim')?.value || '';
  const total  = historico.length;

  // Filtrar
  const filtered = [...historico].reverse().filter(c => {
    if (busca && !(c.uld||'').toLowerCase().includes(busca) && !(c.comp||'').toLowerCase().includes(busca)) return false;
    const ref = c.dataReg || c.data || '';
    if (iniVal && ref < iniVal) return false;
    if (fimVal && ref > fimVal) return false;
    return true;
  });

  // Contador
  const countEl = document.getElementById('hist-result-count');
  if (countEl) {
    const temFiltro = busca || iniVal || fimVal;
    countEl.innerHTML = temFiltro
      ? `<strong>${filtered.length}</strong> de ${total} registro${total!==1?'s':''}`
      : `<strong>${total}</strong> registro${total!==1?'s':''} · ${Object.keys(_histGroupByDate(filtered)).length} dia(s)`;
  }

  const container = document.getElementById('hist-folders-container');
  if (!container) return;

  if (!filtered.length) {
    const msgVazio = total === 0
      ? '<p>Histórico vazio</p><small>Use "Arquivar Dia Atual" para salvar os registros</small>'
      : '<p>Nenhum resultado para este filtro</p><small>Tente ampliar o período ou limpar a busca</small>';
    container.innerHTML = `<div class="empty" style="padding:48px 24px;">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
      ${msgVazio}
    </div>`;
    return;
  }

  // Agrupar por data de registro
  const grupos = _histGroupByDate(filtered);
  const datas  = Object.keys(grupos).sort((a,b) => b.localeCompare(a)); // mais recente primeiro

  // Se há busca ativa, abrir todas as pastas automaticamente
  if (busca) datas.forEach(d => _histOpenFolders.add(d));

  container.innerHTML = datas.map(dataKey => {
    const items = grupos[dataKey];
    const lib = items.filter(c=>c.status==='Liberado').length;
    const ag  = items.filter(c=>c.status==='Aguardando na Pista').length;
    const nl  = items.filter(c=>c.status==='Não Localizado').length;
    const isOpen = _histOpenFolders.has(dataKey);
    const dataExibicao = _histFmtDataPasta(dataKey);

    const chips = [
      `<span class="hist-folder-chip hfc-total">${items.length} ULD${items.length!==1?'s':''}</span>`,
      lib ? `<span class="hist-folder-chip hfc-lib">${lib} lib.</span>` : '',
      ag  ? `<span class="hist-folder-chip hfc-ag">${ag} ag.</span>`  : '',
      nl  ? `<span class="hist-folder-chip hfc-nl">${nl} n.loc.</span>` : '',
    ].filter(Boolean).join('');

    const rowsHTML = items.map((c,i) => {
      const awbHtml = (c.awbs && c.awbs.length)
        ? c.awbs.map(a=>`<span style="display:inline-block;background:rgba(77,158,255,0.1);border:1px solid rgba(77,158,255,0.2);border-radius:3px;padding:1px 4px;font-size:10px;margin:1px;">${a}</span>`).join('')
        : '—';
      return `<tr>
        <td class="mono" style="font-weight:600;font-size:12px;">${c.uld||'—'}</td>
        <td class="text-sm">${c.comp||'—'}</td>
        <td class="mono text-sm">${fmtDate(c.data)}</td>
        <td class="mono text-sm">${c.hora||'—'}</td>
        <td class="mono text-sm" style="color:var(--blue);">${c.horaChegada||'—'}</td>
        <td style="text-align:center">${ck(c.pmc)}</td>
        <td style="text-align:center">${ck(c.pag)}</td>
        <td style="text-align:center">${ck(c.ake)}</td>
        <td style="text-align:center">${ck(c.carr)}</td>
        <td>${statusBadge(c.status)}</td>
        <td style="max-width:160px;">${awbHtml}</td>
        <td class="text-sm text-muted" style="max-width:130px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${c.obs||''}">${c.obs||'—'}</td>
        <td style="white-space:nowrap;">
          <button class="btn btn-danger btn-sm" onclick="excluirHistorico('${c.id}')" style="padding:4px 6px;" title="Excluir">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:12px;height:12px"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/></svg>
          </button>
        </td>
      </tr>`;
    }).join('');

    return `<div class="hist-folder" id="folder-${dataKey}">
      <div class="hist-folder-header ${isOpen?'open':''}" onclick="toggleHistFolder('${dataKey}')">
        <div class="hist-folder-icon ${isOpen?'open':''}">
          ${isOpen
            ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:16px;height:16px"><path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z"/></svg>'
            : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:16px;height:16px"><path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z"/></svg>'
          }
        </div>
        <div class="hist-folder-date">${dataExibicao}</div>
        <div class="hist-folder-meta">${chips}</div>
        <div class="hist-folder-btns">
          <button class="btn btn-sm" onclick="abrirHistRelModal('${dataKey}',event)"
            style="font-size:11px;padding:4px 10px;border-color:rgba(0,212,170,0.3);color:var(--accent);"
            title="Gerar Relatório Diário">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:12px;height:12px"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
            Relatório
          </button>
          <button class="btn btn-sm btn-ghost" onclick="exportarHistCSV('${dataKey}',event)"
            style="font-size:11px;padding:4px 10px;" title="Exportar CSV do dia">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:12px;height:12px"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            CSV
          </button>
          <button class="btn btn-sm btn-danger" onclick="excluirDiaPasta('${dataKey}',event)"
            style="font-size:11px;padding:4px 8px;" title="Excluir todos os registros deste dia">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:12px;height:12px"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/></svg>
          </button>
        </div>
        <svg class="hist-folder-chevron ${isOpen?'open':''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
      </div>
      <div class="hist-folder-body ${isOpen?'open':''}">
        <div class="table-wrap" style="margin-top:12px;">
          <table class="tbl">
            <thead>
              <tr>
                <th>Nº ULD</th><th>Companhia</th><th>Data</th>
                <th>Hr. Desc.</th><th>Hr. Pista</th>
                <th>PMC</th><th>PAG</th><th>AKE</th><th>Carr.</th>
                <th>Status</th><th>AWBs</th><th>Obs.</th><th style="width:36px;"></th>
              </tr>
            </thead>
            <tbody>${rowsHTML}</tbody>
          </table>
        </div>
      </div>
    </div>`;
  }).join('');
}

function _histGroupByDate(items) {
  const g = {};
  items.forEach(c => {
    // dataReg pode ser DD/MM/YYYY (brasileiro) ou YYYY-MM-DD
    let key = c.dataReg || c.data || 'sem-data';
    // Normalizar: se vier como DD/MM/YYYY, converter para YYYY-MM-DD para ordenação
    const m = key.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (m) key = `${m[3]}-${m[2]}-${m[1]}`;
    if (!g[key]) g[key] = [];
    g[key].push(c);
  });
  return g;
}

function _histFmtDataPasta(dataKey) {
  // dataKey em YYYY-MM-DD ou string livre
  const m = dataKey.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return dataKey;
  const d = new Date(dataKey + 'T12:00:00');
  if (isNaN(d)) return dataKey;
  const hoje = new Date(); hoje.setHours(0,0,0,0);
  const ontem = new Date(hoje); ontem.setDate(ontem.getDate()-1);
  const dOnly = new Date(dataKey + 'T00:00:00');
  const sufixo = dOnly.getTime() === hoje.getTime() ? ' · Hoje'
    : dOnly.getTime() === ontem.getTime() ? ' · Ontem' : '';
  return d.toLocaleDateString('pt-BR', { weekday:'long', day:'numeric', month:'long', year:'numeric' }) + sufixo;
}

function toggleHistFolder(dataKey) {
  if (_histOpenFolders.has(dataKey)) {
    _histOpenFolders.delete(dataKey);
  } else {
    _histOpenFolders.add(dataKey);
  }
  renderHistorico();
}

function expandirTodasPastas() {
  const grupos = _histGroupByDate(historico);
  Object.keys(grupos).forEach(k => _histOpenFolders.add(k));
  renderHistorico();
}

function recolherTodasPastas() {
  _histOpenFolders.clear();
  renderHistorico();
}

function excluirDiaPasta(dataKey, e) {
  e.stopPropagation();
  const grupo = _histGroupByDate(historico)[dataKey] || [];
  if (!grupo.length) return;
  const label = _histFmtDataPasta(dataKey);
  if (!confirm(`Excluir todos os ${grupo.length} registros de "${label}"?\nEsta ação não pode ser desfeita.`)) return;
  const ids = new Set(grupo.map(c => c.id));
  historico = historico.filter(c => !ids.has(c.id));
  _histOpenFolders.delete(dataKey);
  save(); renderHistorico();
  toast(`🗑 ${grupo.length} registro(s) excluídos`);
}

function exportarHistCSV(dataKey, e) {
  e.stopPropagation();
  const grupo = (_histGroupByDate(historico)[dataKey] || []);
  if (!grupo.length) { toast('Nenhum dado para exportar'); return; }
  const rows = ['#,ULD,Data Chegada,Hr. Descida,Hr. Chegada Pista,Companhia,PMC,PAG,AKE,Carretinha,Status,AWBs,Observações'];
  grupo.forEach((c,i) => rows.push([
    i+1, c.uld, fmtDate(c.data), c.hora||'', c.horaChegada||'', c.comp||'',
    c.pmc?'X':'', c.pag?'X':'', c.ake?'X':'', c.carr?'X':'',
    c.status||'',
    `"${(c.awbs||[]).join(';')}"`,
    `"${(c.obs||'').replace(/"/g,'""')}"`
  ].join(',')));
  const blob = new Blob([rows.join('\n')], { type:'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `Hist_${dataKey}.csv`;
  a.click();
  toast('CSV exportado');
}

// ── Modal Relatório Histórico ────────────────────────────────────
let _histRelDataKey = null;

function abrirHistRelModal(dataKey, e) {
  e.stopPropagation();
  _histRelDataKey = dataKey;
  const label = _histFmtDataPasta(dataKey);
  document.getElementById('hist-rel-modal-title').textContent = `Relatório · ${label.split('·')[0].trim()}`;
  previewHistRel();
  document.getElementById('modal-hist-rel-overlay').classList.add('open');
}

function closeHistRelModal() {
  document.getElementById('modal-hist-rel-overlay').classList.remove('open');
  _histRelDataKey = null;
}

function closeHistRelModalOutside(e) {
  if (e.target === document.getElementById('modal-hist-rel-overlay')) closeHistRelModal();
}

function _getHistRelData() {
  if (!_histRelDataKey) return [];
  const grupo = _histGroupByDate(historico)[_histRelDataKey] || [];
  const order = document.querySelector('input[name="hrel-order"]:checked')?.value || 'status';
  const sorted = [...grupo];
  if (order === 'status') sorted.sort((a,b) => (a.status||'').localeCompare(b.status||''));
  else if (order === 'comp') sorted.sort((a,b) => (a.comp||'').localeCompare(b.comp||''));
  else if (order === 'hora') sorted.sort((a,b) => (a.hora||'').localeCompare(b.hora||''));
  else if (order === 'uld')  sorted.sort((a,b) => (a.uld||'').localeCompare(b.uld||''));
  return sorted;
}

function previewHistRel() {
  const data = _getHistRelData();
  const opts = _getHistRelOpts();
  const html = buildRelatorioHistHTML(data, opts);
  const box  = document.getElementById('hrel-preview-box');
  box.innerHTML = '';
  const iframe = document.createElement('iframe');
  iframe.style.cssText = 'width:100%;height:218px;border:none;';
  box.appendChild(iframe);
  iframe.contentDocument.open();
  iframe.contentDocument.write(html);
  iframe.contentDocument.close();
}

function imprimirHistRel() {
  const data = _getHistRelData();
  const opts = _getHistRelOpts();
  const html = buildRelatorioHistHTML(data, opts);
  const win  = window.open('', '_blank', 'width=1200,height=800');
  if (!win) { toast('Pop-up bloqueado! Permita pop-ups para este site.'); return; }
  win.document.open(); win.document.write(html); win.document.close();
  win.addEventListener('load', () => setTimeout(() => { win.focus(); win.print(); }, 400));
  closeHistRelModal();
}

function _getHistRelOpts() {
  return {
    showKpi:   document.getElementById('hrel-kpi')?.checked   !== false,
    showObs:   document.getElementById('hrel-obs')?.checked   !== false,
    showAwb:   document.getElementById('hrel-awb')?.checked   !== false,
    showAssin: document.getElementById('hrel-assin')?.checked !== false,
    showComp:  document.getElementById('hrel-comp')?.checked  || false,
    showSla:   document.getElementById('hrel-sla')?.checked   || false,
    dataKey:   _histRelDataKey,
  };
}

function buildRelatorioHistHTML(data, opts = {}) {
  const now = new Date();
  const dataHora = now.toLocaleDateString('pt-BR', { weekday:'long', day:'numeric', month:'long', year:'numeric' })
                 + ' · ' + now.toLocaleTimeString('pt-BR', { hour:'2-digit', minute:'2-digit' });
  const tituloData = opts.dataKey ? _histFmtDataPasta(opts.dataKey) : dataHora;

  const total = data.length;
  const lib   = data.filter(c => c.status === 'Liberado').length;
  const ag    = data.filter(c => c.status === 'Aguardando na Pista').length;
  const nl    = data.filter(c => c.status === 'Não Localizado').length;
  const comAwb= data.filter(c => c.awbs && c.awbs.length > 0).length;

  // Cálculos de SLA
  const slaData = data.map(c => tempoEspera(c)).filter(Boolean);
  const slaOk   = slaData.filter(t => t.total <= 120).length;
  const slaViol = slaData.filter(t => t.total > 120).length;
  const mediaSLA = slaData.length ? Math.round(slaData.reduce((a,t) => a+t.total, 0)/slaData.length) : null;

  function statusColor(s) {
    if (s === 'Liberado')           return '#00a87f';
    if (s === 'Aguardando na Pista') return '#c47d00';
    if (s === 'Não Localizado')     return '#cc3333';
    return '#666';
  }
  function ckP(v) { return v ? '✓' : ''; }
  function fmtMin(m) {
    const h = Math.floor(m/60), mm = m%60;
    return h ? `${h}h${String(mm).padStart(2,'0')}m` : `${mm}m`;
  }

  // ── KPI Block
  const kpiBlock = opts.showKpi ? `
  <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin-bottom:18px;">
    ${[
      {l:'Total ULDs',  v:total,   c:'#111',    b:'#f0f2f5', bc:'#d0d3da'},
      {l:'Liberados',   v:lib,     c:'#00a87f', b:'#f0faf7', bc:'#b8e8d8'},
      {l:'Aguardando',  v:ag,      c:'#c47d00', b:'#fdf8ee', bc:'#f0dba0'},
      {l:'Não Loc.',    v:nl,      c:'#cc3333', b:'#fff5f5', bc:'#f0b8b8'},
      {l:'Com AWB',     v:comAwb,  c:'#1a6dd4', b:'#f0f5ff', bc:'#b8d0f0'},
    ].map(k => `<div style="background:${k.b};border:1px solid ${k.bc};border-radius:8px;padding:10px 12px;">
      <div style="font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:.07em;color:#777;margin-bottom:3px;">${k.l}</div>
      <div style="font-size:26px;font-weight:800;font-family:monospace;color:${k.c};line-height:1;">${k.v}</div>
    </div>`).join('')}
  </div>` : '';

  // ── SLA Block
  const slaBlock = opts.showSla && slaData.length ? `
  <div style="background:#f8f8ff;border:1px solid #d8d8f0;border-radius:8px;padding:12px 16px;margin-bottom:18px;">
    <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.07em;color:#555;margin-bottom:8px;">Análise de SLA (limite: 2h)</div>
    <div style="display:flex;gap:16px;font-size:12px;">
      <span>✅ Dentro do SLA: <strong style="color:#00a87f;">${slaOk}</strong></span>
      <span>⚠ Violações: <strong style="color:#cc3333;">${slaViol}</strong></span>
      ${mediaSLA !== null ? `<span>⏱ Tempo médio: <strong>${fmtMin(mediaSLA)}</strong></span>` : ''}
      ${total ? `<span>📊 % OK: <strong>${Math.round(slaOk/Math.max(total,1)*100)}%</strong></span>` : ''}
    </div>
  </div>` : '';

  // ── Resumo por Companhia
  let compBlock = '';
  if (opts.showComp) {
    const byComp = {};
    data.forEach(c => {
      const k = (c.comp||'N/I').split('—')[0].trim() || 'N/I';
      if (!byComp[k]) byComp[k] = {total:0,lib:0,ag:0,nl:0};
      byComp[k].total++;
      if (c.status==='Liberado') byComp[k].lib++;
      else if (c.status==='Aguardando na Pista') byComp[k].ag++;
      else if (c.status==='Não Localizado') byComp[k].nl++;
    });
    const compRows = Object.entries(byComp).sort((a,b)=>b[1].total-a[1].total)
      .map(([n,v],i)=>`<tr style="background:${i%2?'#f9fafb':'#fff'};">
        <td style="padding:5px 8px;font-size:11px;">${n}</td>
        <td style="padding:5px 8px;font-weight:700;text-align:center;font-family:monospace;">${v.total}</td>
        <td style="padding:5px 8px;text-align:center;color:#00a87f;font-weight:700;">${v.lib||'—'}</td>
        <td style="padding:5px 8px;text-align:center;color:#c47d00;font-weight:700;">${v.ag||'—'}</td>
        <td style="padding:5px 8px;text-align:center;color:#cc3333;font-weight:700;">${v.nl||'—'}</td>
      </tr>`).join('');
    compBlock = `
  <div style="margin-bottom:18px;">
    <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.07em;color:#555;margin-bottom:8px;padding-bottom:5px;border-bottom:1px solid #e0e0e0;">Resumo por Companhia</div>
    <table style="width:100%;border-collapse:collapse;font-size:11px;">
      <thead><tr style="background:#111;color:#fff;">
        <th style="padding:5px 8px;text-align:left;">Companhia</th>
        <th style="padding:5px 8px;text-align:center;">Total</th>
        <th style="padding:5px 8px;text-align:center;">Lib.</th>
        <th style="padding:5px 8px;text-align:center;">Ag.</th>
        <th style="padding:5px 8px;text-align:center;">Não Loc.</th>
      </tr></thead>
      <tbody>${compRows}</tbody>
    </table>
  </div>`;
  }

  // ── Linhas da tabela principal
  const obsCol  = opts.showObs  ? '<th style="min-width:110px;">Obs.</th>' : '';
  const awbCol  = opts.showAwb  ? '<th style="min-width:110px;">AWBs</th>' : '';
  const rows = data.map((c,i) => {
    const t = tempoEspera(c);
    const espera = t ? t.str : '—';
    const slaS = t ? (t.total>120?'VIOLADO':t.total>90?'RISCO':'OK') : '—';
    const slaColor = t ? (t.total>120?'#cc3333':t.total>90?'#c47d00':'#00a87f') : '#aaa';
    const obsCell  = opts.showObs ? `<td style="font-size:10px;color:#555;max-width:120px;word-break:break-word;">${c.obs||'—'}</td>` : '';
    const awbCell  = opts.showAwb
      ? `<td style="font-size:10px;">${(c.awbs&&c.awbs.length) ? c.awbs.map(a=>`<span style="display:inline-block;background:#eef4ff;border:1px solid #c0d4f0;border-radius:3px;padding:1px 4px;margin:1px;font-size:9px;font-family:monospace;">${a}</span>`).join('') : '—'}</td>`
      : '';
    return `<tr style="background:${i%2===0?'#fff':'#f9fafb'};">
      <td style="text-align:center;color:#999;font-size:10px;padding:5px 6px;">${i+1}</td>
      <td style="font-weight:700;font-family:monospace;letter-spacing:.03em;padding:5px 6px;">${c.uld||'—'}</td>
      <td style="font-size:10px;padding:5px 6px;">${fmtDate(c.data)}</td>
      <td style="font-family:monospace;font-size:10px;padding:5px 6px;">${c.hora||'—'}</td>
      <td style="font-family:monospace;font-size:10px;color:#2a6dd4;padding:5px 6px;">${c.horaChegada||'—'}</td>
      <td style="font-size:10px;padding:5px 6px;">${(c.comp||'—').split('—')[0].trim()}</td>
      <td style="text-align:center;color:#00a87f;font-weight:700;padding:5px 4px;">${ckP(c.pmc)}</td>
      <td style="text-align:center;color:#00a87f;font-weight:700;padding:5px 4px;">${ckP(c.pag)}</td>
      <td style="text-align:center;color:#00a87f;font-weight:700;padding:5px 4px;">${ckP(c.ake)}</td>
      <td style="text-align:center;color:#00a87f;font-weight:700;padding:5px 4px;">${ckP(c.carr)}</td>
      <td style="font-family:monospace;font-size:10px;padding:5px 6px;">${espera}</td>
      <td style="padding:5px 6px;"><span style="font-size:9px;font-weight:800;color:${slaColor};letter-spacing:.04em;">${slaS}</span></td>
      <td style="padding:5px 6px;"><span style="font-size:10px;font-weight:700;color:${statusColor(c.status)};white-space:nowrap;">${c.status||'—'}</span></td>
      ${awbCell}${obsCell}
    </tr>`;
  }).join('');

  // ── Assinaturas
  const assinBlock = opts.showAssin ? `
  <div style="margin-top:40px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:32px;">
    <div style="border-top:1px solid #aaa;padding-top:8px;text-align:center;font-size:10px;color:#666;">Responsável pelo Turno</div>
    <div style="border-top:1px solid #aaa;padding-top:8px;text-align:center;font-size:10px;color:#666;">Supervisor de Pista</div>
    <div style="border-top:1px solid #aaa;padding-top:8px;text-align:center;font-size:10px;color:#666;">Controle Integração Cargas Shein</div>
  </div>` : '';

  return `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="UTF-8">
<title>Relatório Diário · ${tituloData}</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0;}
  body{font-family:'Segoe UI',Arial,sans-serif;color:#111;background:#fff;padding:26px 30px;font-size:12px;}
  @page{size:A4 landscape;margin:14mm 12mm;}
  @media print{body{padding:0;}.no-print{display:none!important;}}
  table{width:100%;border-collapse:collapse;}
  thead th{background:#111;color:#fff;padding:6px 7px;text-align:left;font-size:9px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;white-space:nowrap;}
  tbody td{padding:5px 7px;border-bottom:1px solid #ebebeb;vertical-align:middle;}
  tbody tr:last-child td{border-bottom:none;}
</style></head><body>
<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:18px;padding-bottom:14px;border-bottom:3px solid #111;">
  <div>
    <div style="font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:.1em;color:#7c3aed;margin-bottom:3px;">INTEGRAÇÃO CARGAS SHEIN · PISTA → ARMAZÉM</div>
    <div style="font-size:20px;font-weight:800;letter-spacing:-.03em;">Relatório Diário Detalhado</div>
    <div style="font-size:12px;color:#555;margin-top:3px;">${tituloData}</div>
  </div>
  <div style="text-align:right;">
    <div style="font-size:11px;color:#666;">Emitido em: ${dataHora}</div>
    <div style="font-size:10px;color:#999;margin-top:2px;">Por: ${currentUser ? currentUser.nome : '—'}</div>
  </div>
</div>
${kpiBlock}${slaBlock}${compBlock}
<table>
  <thead>
    <tr>
      <th style="width:24px;">#</th>
      <th style="min-width:100px;">Nº ULD</th>
      <th style="min-width:76px;">Data</th>
      <th style="min-width:64px;">Hr. Desc.</th>
      <th style="min-width:64px;">Hr. Pista</th>
      <th style="min-width:120px;">Companhia</th>
      <th style="width:32px;text-align:center;">PMC</th>
      <th style="width:32px;text-align:center;">PAG</th>
      <th style="width:32px;text-align:center;">AKE</th>
      <th style="width:36px;text-align:center;">Carr.</th>
      <th style="min-width:56px;">Espera</th>
      <th style="min-width:52px;">SLA</th>
      <th style="min-width:100px;">Status</th>
      ${awbCol}${obsCol}
    </tr>
  </thead>
  <tbody>
    ${rows || '<tr><td colspan="15" style="text-align:center;color:#999;padding:20px;">Nenhum registro</td></tr>'}
  </tbody>
</table>
<div style="margin-top:16px;display:flex;justify-content:space-between;font-size:10px;color:#999;border-top:1px solid #ddd;padding-top:8px;">
  <span>Integração Cargas Shein / Pista → Armazém</span>
  <span>Total: ${total} · Liberados: ${lib} · Aguardando: ${ag} · Não Loc.: ${nl}</span>
  <span>Emitido em ${dataHora}</span>
</div>
${assinBlock}
</body></html>`;
}

// ═══════════════════════ COMPANHIAS ═══════════════════════
function renderCompanhias() {
  const groups = [
    { label: '🇧🇷 Brasil', siglas: ['LA','G3','AD'] },
    { label: '🌎 América do Norte', siglas: ['AA','DL','UA','5Y','FX','UPS'] },
    { label: '🌎 América Latina', siglas: ['4M','CM','AV'] },
    { label: '🌍 Europa', siglas: ['BA','LH','AF','IB','TP','AZ','SK','CV'] },
    { label: '🌍 Oriente Médio', siglas: ['EK','QR','EY','SV','TK'] },
    { label: '🌍 África', siglas: ['ET','KQ','MS'] },
    { label: '🌏 Ásia / Pacífico', siglas: ['CX','CA','MU','CZ','CI','KE','JL','NH','SQ','TG'] },
  ];
  const byS = Object.fromEntries(COMPANIES.map(c => [c.s, c]));
  document.getElementById('comp-grid').innerHTML = groups.map(g => `
    <div style="grid-column:1/-1;font-size:11px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:var(--text3);margin-top:16px;margin-bottom:4px;padding-bottom:6px;border-bottom:1px solid var(--border);">${g.label}</div>
    ${g.siglas.map(s => {
      const c = byS[s]; if (!c) return '';
      return `<div class="comp-card">
        <div class="comp-sigla">${c.s}</div>
        <div class="comp-name">${c.n}</div>
        <div class="comp-pais">📍 ${c.p}</div>
      </div>`;
    }).join('')}
  `).join('');
}

// ═══════════════════════ MODAL CARGA ═══════════════════════
function openModal(id) {
  document.getElementById('edit-id').value='';
  document.getElementById('modal-title-text').textContent='Nova Carga';
  ['f-uld','f-obs'].forEach(f=>document.getElementById(f).value='');
  initAwbFields([]);
  document.getElementById('f-data').value=hoje();
  document.getElementById('f-hora').value='';
  document.getElementById('f-hora-chegada').value='';
  document.getElementById('f-comp').value='';
  document.getElementById('f-status').value='';
  ['pmc','pag','ake','carr'].forEach(t=>{
    document.getElementById('f-'+t).checked=false;
    document.getElementById('lbl-'+t).classList.remove('checked');
  });
  if (id) {
    const c=cargas.find(x=>x.id===id);
    if (c) {
      document.getElementById('modal-title-text').textContent='Editar Carga';
      document.getElementById('edit-id').value=c.id;
      document.getElementById('f-uld').value=c.uld||'';
      document.getElementById('f-data').value=c.data||'';
      document.getElementById('f-hora').value=c.hora||'';
      document.getElementById('f-hora-chegada').value=c.horaChegada||'';
      document.getElementById('f-comp').value=c.comp||'';
      document.getElementById('f-status').value=c.status||'';
      document.getElementById('f-obs').value=c.obs||'';
      initAwbFields(c.awbs||[]);
      ['pmc','pag','ake','carr'].forEach(t=>{
        document.getElementById('f-'+t).checked=!!c[t];
        document.getElementById('lbl-'+t).classList.toggle('checked',!!c[t]);
      });
    }
  }
  document.getElementById('modal-overlay').classList.add('open');
  setTimeout(()=>document.getElementById('f-uld').focus(),50);
}

function editarCarga(id) { openModal(id); }
function closeModal() { document.getElementById('modal-overlay').classList.remove('open'); }
function closeModalOutside(e) { if(e.target===document.getElementById('modal-overlay')) closeModal(); }

function salvarCarga() {
  const uld=document.getElementById('f-uld').value.trim().toUpperCase();
  if (!uld) { document.getElementById('f-uld').focus(); return; }
  const id=document.getElementById('edit-id').value;
  const carga={
    id: id||uid(), uld,
    data:document.getElementById('f-data').value,
    hora:document.getElementById('f-hora').value,
    horaChegada:document.getElementById('f-hora-chegada').value,
    comp:document.getElementById('f-comp').value,
    pmc:document.getElementById('f-pmc').checked,
    pag:document.getElementById('f-pag').checked,
    ake:document.getElementById('f-ake').checked,
    carr:document.getElementById('f-carr').checked,
    status:document.getElementById('f-status').value,
    obs:document.getElementById('f-obs').value.trim(),
    awbs: getAwbValues(),
    registradoPor: currentUser ? currentUser.nome : '—',
  };
  if (id) { const i=cargas.findIndex(c=>c.id===id); if(i>=0)cargas[i]=carga; }
  else cargas.push(carga);
  save(); closeModal(); renderAll();
  toast(id?`${uld} atualizado`:`${uld} registrado`);
}

function excluirCarga(id) {
  const c=cargas.find(x=>x.id===id);
  if (!c||!confirm(`Excluir carga ${c.uld}?`)) return;
  cargas=cargas.filter(x=>x.id!==id);
  save(); renderAll(); toast('Carga removida');
}

function liberarCarga(id) {
  const c=cargas.find(x=>x.id===id);
  if (c) { c.status='Liberado'; save(); renderAll(); toast(`${c.uld} — Liberado ✓`); }
}

function excluirHistorico(id) {
  if (!confirm('Excluir este registro do histórico?')) return;
  historico=historico.filter(c=>c.id!==id);
  save(); renderHistorico();
}

function arquivarDia() {
  const preench=cargas.filter(c=>c.uld);
  if (!preench.length) { alert('Nenhuma carga para arquivar.'); return; }
  if (!confirm(`Arquivar ${preench.length} carga(s) de hoje no histórico e limpar o registro do dia?`)) return;
  const dataReg=new Date().toLocaleDateString('pt-BR');
  preench.forEach(c=>historico.push({...c,id:uid(),dataReg}));
  // Remove as cargas arquivadas do registro diário
  cargas = cargas.filter(c => !c.uld);
  save(); renderAll(); renderHistorico(); goPage('historico');
  toast(`${preench.length} cargas arquivadas`);
}

function exportarCSV() {
  if (!cargas.length) { alert('Nenhum dado para exportar.'); return; }
  const rows=['#,ULD,Data Chegada,Hora Descida,Hora Chegada Pista,Companhia,PMC,PAG,AKE,Carretinha,Status,AWBs,Observações'];
  cargas.forEach((c,i)=>rows.push([i+1,c.uld,fmtDate(c.data),c.hora,c.horaChegada||'',c.comp,c.pmc?'X':'',c.pag?'X':'',c.ake?'X':'',c.carr?'X':'',c.status,`"${(c.awbs||[]).join(';')}"`  ,`"${(c.obs||'').replace(/"/g,'""')}"`].join(',')));
  const blob=new Blob([rows.join('\n')],{type:'text/csv;charset=utf-8'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob);
  a.download=`GRU_Shein_${hoje()}.csv`; a.click();
  toast('CSV exportado');
}

// ═══════════════════════ RENDER ALL ═══════════════════════
function renderAll() {
  renderTable(); updateAlertPill();
  if (document.getElementById('page-alertas').classList.contains('active')) renderAlertas();
  if (document.getElementById('page-dashboard').classList.contains('active')) renderDashboard();
  if (document.getElementById('page-historico').classList.contains('active')) renderHistorico();
}


// ══════════════════════════ AWB DINÂMICO ══════════════════════════
function initAwbFields(awbs) {
  const wrap = document.getElementById('awb-fields-wrap');
  if (!wrap) return;
  wrap.innerHTML = '';
  const list = (awbs && awbs.length) ? awbs : [''];
  list.forEach(v => _addAwbRow(v));
}

function addAwbField() {
  _addAwbRow('');
  // foca o novo campo
  const wrap = document.getElementById('awb-fields-wrap');
  const inputs = wrap.querySelectorAll('input');
  if (inputs.length) inputs[inputs.length - 1].focus();
}

function _addAwbRow(val) {
  const wrap = document.getElementById('awb-fields-wrap');
  const row = document.createElement('div');
  row.style.cssText = 'display:flex;gap:6px;align-items:center;';
  const inp = document.createElement('input');
  inp.type = 'text';
  inp.className = 'login-input';
  inp.style.cssText = 'flex:1;padding:8px 12px;font-family:var(--mono);font-size:13px;letter-spacing:0.04em;';
  inp.placeholder = 'Ex: 057-12345678';
  inp.value = val || '';
  inp.setAttribute('data-awb', '1');
  // formata automaticamente ao sair
  inp.addEventListener('blur', () => {
    const v = inp.value.replace(/\s/g,'').toUpperCase();
    inp.value = v;
  });
  const rmBtn = document.createElement('button');
  rmBtn.type = 'button';
  rmBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/></svg>';
  rmBtn.style.cssText = 'background:none;border:1px solid var(--border2);border-radius:6px;padding:7px;cursor:pointer;color:var(--red);display:flex;align-items:center;justify-content:center;flex-shrink:0;';
  rmBtn.title = 'Remover AWB';
  rmBtn.onclick = () => { row.remove(); };
  row.appendChild(inp);
  row.appendChild(rmBtn);
  wrap.appendChild(row);
}

function getAwbValues() {
  const wrap = document.getElementById('awb-fields-wrap');
  if (!wrap) return [];
  return Array.from(wrap.querySelectorAll('[data-awb]'))
    .map(i => i.value.replace(/\s/g,'').toUpperCase())
    .filter(Boolean);
}
// ═══════════════════════════════════════════════════════════════════
// ═══════════════════════ EXCEL IMPORT ═══════════════════════
let importRows = [];
let importHeaders = [];

function openImportModal() {
  importRows = []; importHeaders = [];
  document.getElementById('import-mapping-area').style.display = 'none';
  document.getElementById('import-confirm-btn').style.display = 'none';
  document.getElementById('import-clear-btn').style.display = 'none';
  document.getElementById('import-summary').classList.remove('show');
  document.getElementById('import-file-input').value = '';
  resetDropZone();
  document.getElementById('pdf-ai-status').style.display = 'none';
  document.getElementById('modal-import-overlay').classList.add('open');
}
function closeImportModal() { document.getElementById('modal-import-overlay').classList.remove('open'); }
function closeImportModalOutside(e) { if(e.target===document.getElementById('modal-import-overlay')) closeImportModal(); }

// ── Drop zone helpers ──────────────────────────────────────────────────────
const DROP_ZONE_DEFAULT_HTML = `
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
  <p>Arraste o arquivo aqui ou clique para selecionar</p>
  <small>.xlsx · .xls · .xlsm · .xlsb · .ods · .csv · .tsv · .txt · .pdf · .jpg · .png</small>`;

function resetDropZone() {
  const dz = document.getElementById('import-drop-zone');
  dz.style.display = '';
  dz.innerHTML = DROP_ZONE_DEFAULT_HTML;
  dz.onclick = () => document.getElementById('import-file-input').click();
}

// Use event delegation on the modal overlay so listeners survive innerHTML resets
document.getElementById('modal-import-overlay').addEventListener('dragover',  e => { if (e.target.closest('#import-drop-zone')) { e.preventDefault(); document.getElementById('import-drop-zone').classList.add('drag-over'); } });
document.getElementById('modal-import-overlay').addEventListener('dragenter', e => { if (e.target.closest('#import-drop-zone')) { e.preventDefault(); document.getElementById('import-drop-zone').classList.add('drag-over'); } });
document.getElementById('modal-import-overlay').addEventListener('dragleave', e => { if (e.target.closest('#import-drop-zone')) { document.getElementById('import-drop-zone').classList.remove('drag-over'); } });
document.getElementById('modal-import-overlay').addEventListener('drop', e => {
  const dz = document.getElementById('import-drop-zone');
  if (e.target.closest('#import-drop-zone')) {
    e.preventDefault();
    dz.classList.remove('drag-over');
    const f = e.dataTransfer.files[0];
    if (f) processImportFile(f);
  }
});

function handleImportFile(input) { if (input.files[0]) processImportFile(input.files[0]); }

function processImportFile(file) {
  const ext = file.name.split('.').pop().toLowerCase();
  const imageExts = ['jpg','jpeg','png','gif','webp','bmp'];

  // PDF → AI extraction
  if (ext === 'pdf') { processPdfWithAI(file); return; }

  // Image → AI extraction
  if (imageExts.includes(ext)) { processImageWithAI(file); return; }

  const reader = new FileReader();
  reader.onload = e => {
    try {
      let rows = [];

      if (ext === 'csv' || ext === 'tsv' || ext === 'txt') {
        // Text-based formats — handle BOM, detect separator
        let text = new TextDecoder('utf-8').decode(new Uint8Array(e.target.result));
        if (text.charCodeAt(0) === 0xFEFF) text = text.slice(1); // strip BOM
        const lines = text.split(/\r?\n/).filter(l => l.trim());
        if (!lines.length) { toast('Arquivo vazio ou sem dados reconhecíveis'); return; }
        const sep = ext === 'tsv' ? '\t'
          : lines[0].includes('\t') ? '\t'
          : lines[0].includes(';') ? ';'
          : ',';
        rows = lines.map(l => parseCSVLine(l, sep));

      } else {
        // All Excel-family formats: xlsx, xls, xlsm, xlsb, xlt, xltx, xlam, ods
        const wb = XLSX.read(e.target.result, {
          type: 'array',
          cellDates: true,
          cellNF: true,
          raw: false,
        });
        if (!wb.SheetNames.length) { toast('Planilha sem abas encontradas'); return; }
        const ws = wb.Sheets[wb.SheetNames[0]];
        rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '', blankrows: false })
          .map(r => r.map(v => (v === null || v === undefined) ? '' : String(v).trim()));
      }

      if (rows.length < 2) { toast('Planilha vazia ou sem dados reconhecíveis'); return; }
      importHeaders = rows[0].map(h => String(h).trim());
      importRows = rows.slice(1).filter(r => r.some(v => String(v).trim()));
      if (!importRows.length) { toast('Nenhuma linha de dados encontrada após o cabeçalho'); return; }
      setupMapping();
      showImportPreview();
      showImportMappingArea(file.name, importRows.length);
    } catch(err) {
      toast('Erro ao ler o arquivo: ' + err.message);
      console.error(err);
    }
  };
  reader.onerror = () => toast('Falha ao ler o arquivo. Tente novamente.');
  reader.readAsArrayBuffer(file);
}

// Proper CSV line parser (handles quoted fields with commas inside)
function parseCSVLine(line, sep) {
  const result = [];
  let cur = '', inQ = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQ && line[i+1] === '"') { cur += '"'; i++; }
      else inQ = !inQ;
    } else if (ch === sep && !inQ) {
      result.push(cur.trim()); cur = '';
    } else {
      cur += ch;
    }
  }
  result.push(cur.trim());
  return result;
}

// ─── Image via Anthropic API ─────────────────────────────────────────────────
async function processImageWithAI(file) {
  const pdfStatus = document.getElementById('pdf-ai-status');
  const pdfTitle  = document.getElementById('pdf-status-title');
  const pdfSub    = document.getElementById('pdf-status-sub');

  document.getElementById('import-drop-zone').style.display = 'none';
  pdfStatus.style.display = '';
  pdfTitle.textContent = 'Lendo imagem…';
  pdfSub.textContent   = 'Convertendo arquivo para análise';

  try {
    const base64 = await new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => res(r.result.split(',')[1]);
      r.onerror = () => rej(new Error('Falha ao ler imagem'));
      r.readAsDataURL(file);
    });

    const ext = file.name.split('.').pop().toLowerCase();
    const mediaTypeMap = { jpg:'image/jpeg', jpeg:'image/jpeg', png:'image/png', gif:'image/gif', webp:'image/webp', bmp:'image/png' };
    const mediaType = mediaTypeMap[ext] || 'image/jpeg';

    pdfTitle.textContent = 'Analisando com IA…';
    pdfSub.textContent   = 'Extraindo dados de cargas da imagem';

    const systemPrompt = `Você é um assistente especializado em extração de dados de documentos de carga aérea do aeroporto GRU (Guarulhos) para a Shein.

Analise a imagem fornecida e extraia TODOS os registros de ULD (Unit Load Device) presentes.

Retorne SOMENTE um JSON válido (sem texto extra, sem markdown, sem blocos de código) com esta estrutura:
{
  "cargas": [
    {
      "uld": "código ULD (ex: AKE12345LA)",
      "data": "data de chegada no formato YYYY-MM-DD (ou vazio se não encontrado)",
      "hora": "hora de descida no formato HH:MM (ou vazio)",
      "horaChegada": "hora de chegada na pista no formato HH:MM (ou vazio)",
      "comp": "sigla ou nome da companhia aérea (ou vazio)",
      "pmc": true/false,
      "pag": true/false,
      "ake": true/false,
      "carr": true/false,
      "status": "Liberado|Aguardando na Pista|Não Localizado (ou vazio)",
      "awbs": ["lista de AWBs encontrados associados a este ULD, ex: 057-12345678"],
      "obs": "observações relevantes (ou vazio)"
    }
  ],
  "aviso": "mensagem opcional se a imagem não contiver dados de cargas claros"
}

Se não encontrar dados estruturados de cargas, retorne {"cargas":[],"aviso":"descrição do problema"}.`;

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'anthropic-dangerous-direct-browser-access': 'true' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 4000,
        system: systemPrompt,
        messages: [{
          role: 'user',
          content: [
            { type: 'image', source: { type: 'base64', media_type: mediaType, data: base64 } },
            { type: 'text', text: 'Extraia todos os registros de carga ULD desta imagem e retorne SOMENTE o JSON solicitado.' }
          ]
        }]
      })
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.error?.message || `Erro API: ${response.status}`);
    }

    pdfTitle.textContent = 'Processando resultados…';
    pdfSub.textContent   = 'Organizando dados extraídos';

    const data = await response.json();
    const raw  = data.content.map(b => b.text || '').join('').trim();
    const jsonStr = raw.replace(/^```json\s*/,'').replace(/^```\s*/,'').replace(/\s*```$/,'').trim();
    const parsed  = JSON.parse(jsonStr);

    pdfStatus.style.display = 'none';

    if (!parsed.cargas || parsed.cargas.length === 0) {
      showPdfNoData(parsed.aviso || 'Nenhum dado de carga encontrado na imagem.');
      return;
    }

    importHeaders = ['ULD','Data','Hora Descida','Hora Chegada','Companhia','PMC','PAG','AKE','Carretinha','Status','AWB','Observações'];
    importRows = parsed.cargas.map(c => [
      c.uld || '', c.data || '', c.hora || '', c.horaChegada || '', c.comp || '',
      c.pmc ? 'X' : '', c.pag ? 'X' : '', c.ake ? 'X' : '', c.carr ? 'X' : '',
      c.status || '', (c.awbs||[]).join(';') || '', c.obs || '',
    ]);

    setupMapping();
    showImportPreview();
    showImportMappingArea(file.name, importRows.length, true);

  } catch(err) {
    document.getElementById('pdf-ai-status').style.display = 'none';
    resetDropZone();
    toast('Erro ao processar imagem: ' + err.message);
    console.error(err);
  }
}

// ─── PDF via Anthropic API ───────────────────────────────────────────────────
async function processPdfWithAI(file) {
  const pdfStatus = document.getElementById('pdf-ai-status');
  const pdfTitle  = document.getElementById('pdf-status-title');
  const pdfSub    = document.getElementById('pdf-status-sub');

  // Show spinner
  document.getElementById('import-drop-zone').style.display = 'none';
  pdfStatus.style.display = '';
  pdfTitle.textContent = 'Lendo PDF…';
  pdfSub.textContent   = 'Convertendo arquivo para análise';

  try {
    // Read as base64
    const base64 = await new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => res(r.result.split(',')[1]);
      r.onerror = () => rej(new Error('Falha ao ler PDF'));
      r.readAsDataURL(file);
    });

    pdfTitle.textContent = 'Analisando com IA…';
    pdfSub.textContent   = 'Extraindo dados de cargas do documento';

    const systemPrompt = `Você é um assistente especializado em extração de dados de documentos de carga aérea do aeroporto GRU (Guarulhos) para a Shein.

Analise o PDF fornecido e extraia TODOS os registros de ULD (Unit Load Device) presentes.

Retorne SOMENTE um JSON válido (sem texto extra, sem markdown, sem blocos de código) com esta estrutura:
{
  "cargas": [
    {
      "uld": "código ULD (ex: AKE12345LA)",
      "data": "data de chegada no formato YYYY-MM-DD (ou vazio se não encontrado)",
      "hora": "hora de descida no formato HH:MM (ou vazio)",
      "horaChegada": "hora de chegada na pista no formato HH:MM (ou vazio)",
      "comp": "sigla ou nome da companhia aérea (ou vazio)",
      "pmc": true/false,
      "pag": true/false,
      "ake": true/false,
      "carr": true/false,
      "status": "Liberado|Aguardando na Pista|Não Localizado (ou vazio)",
      "awbs": ["lista de AWBs encontrados associados a este ULD, ex: 057-12345678"],
      "obs": "observações relevantes (ou vazio)"
    }
  ],
  "aviso": "mensagem opcional se o documento não contiver dados de cargas claros"
}

Se não encontrar dados estruturados de cargas, retorne {"cargas":[],"aviso":"descrição do problema"}.`;

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'anthropic-dangerous-direct-browser-access': 'true' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 4000,
        system: systemPrompt,
        messages: [{
          role: 'user',
          content: [
            {
              type: 'document',
              source: { type: 'base64', media_type: 'application/pdf', data: base64 }
            },
            {
              type: 'text',
              text: 'Extraia todos os registros de carga ULD deste documento e retorne SOMENTE o JSON solicitado.'
            }
          ]
        }]
      })
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.error?.message || `Erro API: ${response.status}`);
    }

    pdfTitle.textContent = 'Processando resultados…';
    pdfSub.textContent   = 'Organizando dados extraídos';

    const data = await response.json();
    const raw  = data.content.map(b => b.text || '').join('').trim();

    // Strip possible markdown fences
    const jsonStr = raw.replace(/^```json\s*/,'').replace(/^```\s*/,'').replace(/\s*```$/,'').trim();
    const parsed  = JSON.parse(jsonStr);

    pdfStatus.style.display = 'none';

    if (!parsed.cargas || parsed.cargas.length === 0) {
      const aviso = parsed.aviso || 'Nenhum dado de carga encontrado no PDF.';
      showPdfNoData(aviso);
      return;
    }

    // Convert AI result → importRows / importHeaders format
    importHeaders = ['ULD','Data','Hora Descida','Hora Chegada','Companhia','PMC','PAG','AKE','Carretinha','Status','AWB','Observações'];
    importRows = parsed.cargas.map(c => [
      c.uld || '',
      c.data || '',
      c.hora || '',
      c.horaChegada || '',
      c.comp || '',
      c.pmc ? 'X' : '',
      c.pag ? 'X' : '',
      c.ake ? 'X' : '',
      c.carr ? 'X' : '',
      c.status || '',
      (c.awbs||[]).join(';') || '',
      c.obs || '',
    ]);

    setupMapping();
    showImportPreview();
    showImportMappingArea(file.name, importRows.length, true);

  } catch(err) {
    pdfStatus.style.display = 'none';
    resetDropZone();
    toast('Erro ao processar PDF: ' + err.message);
    console.error(err);
  }
}

function showPdfNoData(msg) {
  const dz = document.getElementById('import-drop-zone');
  dz.style.display = '';
  dz.innerHTML = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="color:var(--amber)"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
    <p style="color:var(--amber);">Arquivo sem dados reconhecíveis</p>
    <small>${msg}</small>
    <div style="margin-top:10px;font-size:12px;color:var(--text3);">Clique para tentar outro arquivo</div>`;
  dz.onclick = () => {
    clearImportFile();
    document.getElementById('import-file-input').click();
  };
}

function showImportMappingArea(fileName, count, isAI = false) {
  document.getElementById('import-mapping-area').style.display = '';
  document.getElementById('import-confirm-btn').style.display = '';
  document.getElementById('import-clear-btn').style.display = '';
  document.getElementById('import-summary').classList.add('show');
  const tag = isAI ? '🤖 IA · ' : '';
  document.getElementById('import-summary-text').textContent = `${tag}${count} linha(s) encontradas em "${fileName}"`;
}

function setupMapping() {
  const maps = { uld:'uld', data:'data', hora:'hora', 'hora-chegada':'horaChegada', comp:'comp', status:'status', pmc:'pmc', pag:'pag', ake:'ake', carr:'carr', awb:'awb', obs:'obs' };
  const keywords = {
    uld: ['uld','numero uld','nº uld','no uld','unit load','container'],
    data: ['data','date','data chegada','arrival date','dt chegada','dt.chegada'],
    hora: ['hora descida','descida','hora baixa','baixa','time','horario descida'],
    'hora-chegada': ['hora chegada pista','chegada pista','hr chegada','arrival time','hr pista','hora pista'],
    comp: ['comp','companhia','cia','airline','transportadora','carrier','voo','voo cia'],
    status: ['status','situação','situacao','situaçao'],
    pmc: ['pmc'], pag: ['pag'], ake: ['ake'],
    carr: ['carr','carretinha','carrinho'],
    awb: ['awb','airway','house','hawb','mawb','conhecimento','numero aereo'],
    obs: ['obs','observ','note','remark'],
  };
  Object.keys(maps).forEach(field => {
    const sel = document.getElementById('map-' + field);
    sel.innerHTML = '<option value="">— ignorar —</option>' +
      importHeaders.map((h, i) => `<option value="${i}">${h}</option>`).join('');
    // Auto-detect (normaliza acentos para comparação)
    const _norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    const kws = keywords[field] || [];
    const autoIdx = importHeaders.findIndex(h => kws.some(k => _norm(h).includes(_norm(k))));
    if (autoIdx >= 0) sel.value = String(autoIdx);
  });
}

function showImportPreview() {
  const preview = importRows.slice(0, 5);
  const wrap = document.getElementById('import-preview-wrap');
  wrap.innerHTML = `<table class="tbl"><thead><tr>${importHeaders.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>
    ${preview.map(r=>`<tr>${r.map(v=>`<td class="text-sm">${v||'—'}</td>`).join('')}</tr>`).join('')}
  </tbody></table>`;
}

function clearImportFile() {
  importRows = []; importHeaders = [];
  document.getElementById('import-file-input').value = '';
  document.getElementById('import-mapping-area').style.display = 'none';
  document.getElementById('import-confirm-btn').style.display = 'none';
  document.getElementById('import-clear-btn').style.display = 'none';
  document.getElementById('import-summary').classList.remove('show');
  document.getElementById('pdf-ai-status').style.display = 'none';
  resetDropZone();
}

function getMapVal(field, row) {
  const sel = document.getElementById('map-' + field);
  const idx = sel ? parseInt(sel.value) : NaN;
  if (isNaN(idx) || sel.value === '') return '';
  return String(row[idx] || '').trim();
}

function parseExcelDate(val) {
  if (!val) return '';
  // Already ISO-like
  if (/^\d{4}-\d{2}-\d{2}/.test(val)) return val.slice(0, 10);
  // DD/MM/YYYY
  const pt = val.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (pt) return `${pt[3]}-${pt[2].padStart(2,'0')}-${pt[1].padStart(2,'0')}`;
  // Excel serial number
  const n = parseFloat(val);
  if (!isNaN(n) && n > 40000) {
    const d = new Date(Math.round((n - 25569) * 86400 * 1000));
    return d.toISOString().slice(0, 10);
  }
  return '';
}

function parseExcelTime(val) {
  if (!val) return '';
  // HH:MM or HH:MM:SS
  const t = val.match(/^(\d{1,2}):(\d{2})/);
  if (t) return `${t[1].padStart(2,'0')}:${t[2]}`;
  // Decimal fraction of day from Excel
  const n = parseFloat(val);
  if (!isNaN(n) && n < 1) {
    const totalMin = Math.round(n * 1440);
    return `${String(Math.floor(totalMin/60)).padStart(2,'0')}:${String(totalMin%60).padStart(2,'0')}`;
  }
  return val;
}

function normalizeBool(val) {
  if (!val) return false;
  const v = String(val).toLowerCase().trim();
  return ['x','sim','yes','1','true','s','✓','v'].includes(v);
}

function normalizeStatus(val) {
  if (!val) return '';
  const v = val.toLowerCase();
  if (v.includes('liber')) return 'Liberado';
  if (v.includes('aguard') || v.includes('pista') || v.includes('espera')) return 'Aguardando na Pista';
  if (v.includes('localiz') || v.includes('n/l') || v.includes('nl')) return 'Não Localizado';
  return '';
}

function confirmarImport() {
  if (!importRows.length) { toast('Nenhum dado para importar'); return; }
  let added = 0, skipped = 0;
  importRows.forEach(row => {
    const uld = getMapVal('uld', row).toUpperCase();
    if (!uld) { skipped++; return; }
    const dataRaw = getMapVal('data', row);
    const horaRaw = getMapVal('hora', row);
    const horaChegRaw = getMapVal('hora-chegada', row);
    const statusRaw = getMapVal('status', row);
    cargas.push({
      id: uid(),
      uld,
      data: parseExcelDate(dataRaw) || hoje(),
      hora: parseExcelTime(horaRaw),
      horaChegada: parseExcelTime(horaChegRaw),
      comp: getMapVal('comp', row),
      pmc: normalizeBool(getMapVal('pmc', row)),
      pag: normalizeBool(getMapVal('pag', row)),
      ake: normalizeBool(getMapVal('ake', row)),
      carr: normalizeBool(getMapVal('carr', row)),
      status: normalizeStatus(statusRaw) || 'Aguardando na Pista',
      obs: getMapVal('obs', row),
      awbs: getMapVal('awb', row) ? getMapVal('awb', row).split(/[,;|\n]+/).map(s=>s.trim().replace(/\s/g,'').toUpperCase()).filter(Boolean) : [],
      registradoPor: currentUser ? currentUser.nome : '—',
      importado: true,
    });
    added++;
  });
  save(); renderAll(); closeImportModal();
  toast(`✅ ${added} carga(s) importadas${skipped ? ` · ${skipped} ignoradas (sem ULD)` : ''}`);
}

// ═══════════════════════ IMPRIMIR PDF ═══════════════════════
function openPrintModal() {
  atualizarPreviewImpressao();
  document.getElementById('modal-print-overlay').classList.add('open');
}
function closePrintModal() { document.getElementById('modal-print-overlay').classList.remove('open'); }
function closePrintModalOutside(e) { if (e.target === document.getElementById('modal-print-overlay')) closePrintModal(); }

function getPrintData() {
  const statusF = document.getElementById('print-filtro-status').value;
  const ordem   = document.getElementById('print-ordem').value;
  let data = [...cargas];
  if (statusF) data = data.filter(c => c.status === statusF);
  if (ordem === 'uld')    data.sort((a,b) => (a.uld||'').localeCompare(b.uld||''));
  if (ordem === 'comp')   data.sort((a,b) => (a.comp||'').localeCompare(b.comp||''));
  if (ordem === 'status') data.sort((a,b) => (a.status||'').localeCompare(b.status||''));
  if (ordem === 'hora')   data.sort((a,b) => (a.hora||'').localeCompare(b.hora||''));
  return data;
}

function buildRelatorioHTML(data, opts = {}) {
  const showKpi       = opts.showKpi       !== false;
  const showObs       = opts.showObs       !== false;
  const showAssinatura = opts.showAssinatura !== false;
  const now = new Date();
  const dataHora = now.toLocaleDateString('pt-BR', { weekday:'long', day:'numeric', month:'long', year:'numeric' }) +
                   ' · ' + now.toLocaleTimeString('pt-BR', { hour:'2-digit', minute:'2-digit' });

  const total = data.length;
  const lib   = data.filter(c => c.status === 'Liberado').length;
  const ag    = data.filter(c => c.status === 'Aguardando na Pista').length;
  const nl    = data.filter(c => c.status === 'Não Localizado').length;
  function statusColor(s) {
    if (s === 'Liberado')           return '#00a87f';
    if (s === 'Aguardando na Pista') return '#c47d00';
    if (s === 'Não Localizado')     return '#cc3333';
    return '#666';
  }
  function ckPrint(v) { return v ? '✓' : ''; }

  const rows = data.map((c, i) => {
    const t = c.status === 'Aguardando na Pista' ? tempoEspera(c) : null;
    const espera = t ? t.str : '—';
    const obsCol = showObs ? `<td style="font-size:10px;color:#555;max-width:140px;word-break:break-word;">${c.obs || '—'}</td>` : '';
    return `<tr style="background:${i%2===0?'#fff':'#f9fafb'};">
      <td style="text-align:center;color:#999;font-size:10px;">${i+1}</td>
      <td style="font-weight:700;font-family:monospace;letter-spacing:0.04em;">${c.uld||'—'}</td>
      <td style="font-size:10px;">${fmtDate(c.data)}</td>
      <td style="font-family:monospace;font-size:10px;">${c.hora||'—'}</td>
      <td style="font-family:monospace;font-size:10px;color:#2a6dd4;">${c.horaChegada||'—'}</td>
      <td style="font-size:10px;">${c.comp||'—'}</td>
      <td style="text-align:center;color:#00a87f;font-weight:700;">${ckPrint(c.pmc)}</td>
      <td style="text-align:center;color:#00a87f;font-weight:700;">${ckPrint(c.pag)}</td>
      <td style="text-align:center;color:#00a87f;font-weight:700;">${ckPrint(c.ake)}</td>
      <td style="text-align:center;color:#00a87f;font-weight:700;">${ckPrint(c.carr)}</td>
      <td style="font-family:monospace;font-size:10px;">${espera}</td>
      <td><span style="font-size:10px;font-weight:700;color:${statusColor(c.status)};white-space:nowrap;">${c.status||'—'}</span></td>
      ${obsCol}
    </tr>`;
  }).join('');

  const obsHeader = showObs ? '<th style="min-width:120px;">Observações</th>' : '';

  const kpiBlock = showKpi ? `
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:20px;">
      <div style="background:#f4faf8;border:1px solid #c8eae0;border-radius:8px;padding:12px 14px;">
        <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.07em;color:#666;margin-bottom:4px;">Total ULDs</div>
        <div style="font-size:28px;font-weight:800;font-family:monospace;color:#111;">${total}</div>
      </div>
      <div style="background:#f4faf8;border:1px solid #c8eae0;border-radius:8px;padding:12px 14px;">
        <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.07em;color:#666;margin-bottom:4px;">Liberados</div>
        <div style="font-size:28px;font-weight:800;font-family:monospace;color:#00a87f;">${lib}</div>
      </div>
      <div style="background:#fdf8ee;border:1px solid #f0dba0;border-radius:8px;padding:12px 14px;">
        <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.07em;color:#666;margin-bottom:4px;">Aguardando</div>
        <div style="font-size:28px;font-weight:800;font-family:monospace;color:#c47d00;">${ag}</div>
      </div>
      <div style="background:#fff5f5;border:1px solid #f0b8b8;border-radius:8px;padding:12px 14px;">
        <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.07em;color:#666;margin-bottom:4px;">Não Localizados</div>
        <div style="font-size:28px;font-weight:800;font-family:monospace;color:#cc3333;">${nl}</div>
      </div>
    </div>` : '';

  const assinaturaBlock = showAssinatura ? `
    <div style="margin-top:40px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:30px;">
      <div style="border-top:1px solid #aaa;padding-top:8px;text-align:center;font-size:10px;color:#666;">
        Responsável pelo Turno
      </div>
      <div style="border-top:1px solid #aaa;padding-top:8px;text-align:center;font-size:10px;color:#666;">
        Supervisor de Pista
      </div>
      <div style="border-top:1px solid #aaa;padding-top:8px;text-align:center;font-size:10px;color:#666;">
        Controle Integração Cargas Shein
      </div>
    </div>` : '';

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<title>Relatório Diário Integração Cargas Shein / Pista --> Armazem · ${new Date().toLocaleDateString('pt-BR')}</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Segoe UI', Arial, sans-serif; color: #111; background: #fff; padding: 28px 32px; font-size: 12px; }
  @page { size: A4 landscape; margin: 16mm 14mm; }
  @media print {
    body { padding: 0; }
    .no-print { display: none !important; }
  }
  table { width: 100%; border-collapse: collapse; font-size: 11px; }
  thead th {
    background: #111; color: #fff; padding: 7px 8px;
    text-align: left; font-size: 10px; font-weight: 700;
    letter-spacing: 0.06em; text-transform: uppercase; white-space: nowrap;
  }
  tbody td { padding: 6px 8px; border-bottom: 1px solid #e8e8e8; vertical-align: middle; }
  tbody tr:last-child td { border-bottom: none; }

/* Row coloring by status */
.tbl tbody tr.row-lib  td { background: rgba(0,168,127,0.04); }
.tbl tbody tr.row-aw   td { background: rgba(245,166,35,0.05); }
.tbl tbody tr.row-nl   td { background: rgba(255,77,77,0.05); }
.tbl tbody tr.row-ep   td { background: rgba(77,158,255,0.05); }
.tbl tbody tr.row-lib  td:first-child { box-shadow: inset 3px 0 0 var(--accent); }
.tbl tbody tr.row-aw   td:first-child { box-shadow: inset 3px 0 0 var(--amber); }
.tbl tbody tr.row-nl   td:first-child { box-shadow: inset 3px 0 0 var(--red); }
.tbl tbody tr.row-ep   td:first-child { box-shadow: inset 3px 0 0 var(--blue); }
</style>
</head>
<body>

<!-- CABEÇALHO -->
<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px;padding-bottom:16px;border-bottom:2px solid #111;">
  <div style="display:flex;align-items:center;gap:14px;">
    <div style="width:42px;height:42px;background:#111;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:22px;">✈</div>
    <div>
      <div style="font-size:20px;font-weight:800;letter-spacing:-0.03em;">Integração Cargas Shein</div>
      <div style="font-size:11px;color:#666;font-family:monospace;margin-top:2px;letter-spacing:0.06em;">SHEIN · CONTROLE DE PISTA</div>
    </div>
  </div>
  <div style="text-align:right;">
    <div style="font-size:13px;font-weight:700;">Relatório Diário</div>
    <div style="font-size:11px;color:#666;margin-top:3px;">${dataHora}</div>
    <div style="font-size:10px;color:#999;margin-top:2px;">Emitido por: ${currentUser ? currentUser.nome : '—'}</div>
  </div>
</div>

${kpiBlock}

<!-- TABELA -->
<table>
  <thead>
    <tr>
      <th style="width:28px;">#</th>
      <th style="min-width:110px;">Nº ULD</th>
      <th style="min-width:82px;">Data</th>
      <th style="min-width:68px;">Hr. Descida</th>
      <th style="min-width:68px;">Hr. Chegada</th>
      <th style="min-width:130px;">Companhia</th>
      <th style="width:36px;text-align:center;">PMC</th>
      <th style="width:36px;text-align:center;">PAG</th>
      <th style="width:36px;text-align:center;">AKE</th>
      <th style="width:40px;text-align:center;">Carr.</th>
      <th style="min-width:62px;">Espera</th>
      <th style="min-width:110px;">Status</th>
      ${obsHeader}
    </tr>
  </thead>
  <tbody>
    ${rows || '<tr><td colspan="13" style="text-align:center;color:#999;padding:20px;">Nenhum registro encontrado</td></tr>'}
  </tbody>
</table>

<!-- RODAPÉ -->
<div style="margin-top:20px;display:flex;justify-content:space-between;align-items:center;font-size:10px;color:#999;border-top:1px solid #ddd;padding-top:10px;">
  <span>Integração Cargas Shein / Pista --> Armazem</span>
  <span>Total: ${total} ULD(s) · Liberados: ${lib} · Aguardando: ${ag} · Não Localizados: ${nl}</span>
  <span>Página 1</span>
</div>

${assinaturaBlock}

</body>
</html>`;
}

function atualizarPreviewImpressao() {
  const data = getPrintData();
  const showKpi        = document.getElementById('print-show-kpi').checked;
  const showObs        = document.getElementById('print-show-obs').checked;
  const showAssinatura = document.getElementById('print-show-assinatura').checked;
  const html = buildRelatorioHTML(data, { showKpi, showObs, showAssinatura });
  // Render a scaled preview inside the modal
  const box = document.getElementById('print-preview-box');
  box.innerHTML = '';
  const iframe = document.createElement('iframe');
  iframe.style.cssText = 'width:100%;height:300px;border:none;border-radius:4px;';
  box.appendChild(iframe);
  iframe.contentDocument.open();
  iframe.contentDocument.write(html);
  iframe.contentDocument.close();
}

function executarImpressao() {
  const data = getPrintData();
  const showKpi        = document.getElementById('print-show-kpi').checked;
  const showObs        = document.getElementById('print-show-obs').checked;
  const showAssinatura = document.getElementById('print-show-assinatura').checked;
  const html = buildRelatorioHTML(data, { showKpi, showObs, showAssinatura });
  const win = window.open('', '_blank', 'width=1100,height=750');
  if (!win) { toast('Pop-up bloqueado! Permita pop-ups para este site.'); return; }
  win.document.open();
  win.document.write(html);
  win.document.close();
  win.addEventListener('load', () => {
    setTimeout(() => { win.focus(); win.print(); }, 300);
  });
  closePrintModal();
}


// ══════════════════════════════════════════════════════════════════════
//  V8 — THEME TOGGLE
// ══════════════════════════════════════════════════════════════════════
let _currentTheme = localStorage.getItem('gru_theme') || 'dark';

function applyTheme(t) {
  _currentTheme = t;
  document.documentElement.setAttribute('data-theme', t === 'light' ? 'light' : '');
  const track = document.getElementById('theme-track');
  const label = document.getElementById('theme-label');
  if (track) track.classList.toggle('on', t === 'light');
  if (label) label.textContent = t === 'light' ? '☀️ Modo Claro' : '🌙 Modo Escuro';
  localStorage.setItem('gru_theme', t);
}

function toggleTheme() {
  applyTheme(_currentTheme === 'dark' ? 'light' : 'dark');
}

// Apply on load immediately
applyTheme(_currentTheme);

// ══════════════════════════════════════════════════════════════════════
//  V8 — SLA COUNTER (2h = 120 min)
// ══════════════════════════════════════════════════════════════════════
const SLA_MIN = 120;

function buildSlaCell(c) {
  if (c.status !== 'Aguardando na Pista') return '<span style="color:var(--text3);font-family:var(--mono);font-size:12px;">—</span>';
  const t = tempoEspera(c);
  if (!t) return '<span style="color:var(--text3);font-family:var(--mono);font-size:12px;">—</span>';
  const rem = SLA_MIN - t.total;
  if (rem <= 0) {
    const over = -rem;
    const h = Math.floor(over/60), m = over%60;
    const s = h > 0 ? `+${h}h${String(m).padStart(2,'0')}m` : `+${m}m`;
    return `<span class="sla-badge sla-crit" title="SLA excedido em ${s}">⚠ ${s}</span>`;
  } else if (rem <= 30) {
    const h = Math.floor(rem/60), m = rem%60;
    const s = h > 0 ? `${h}h${String(m).padStart(2,'0')}m` : `${m}m`;
    return `<span class="sla-badge sla-warn" title="${s} para exceder SLA">⚡ ${s}</span>`;
  } else {
    const h = Math.floor(rem/60), m = rem%60;
    const s = h > 0 ? `${h}h${String(m).padStart(2,'0')}m` : `${m}m`;
    return `<span class="sla-badge sla-ok" title="Dentro do SLA — ${s} restantes">✓ ${s}</span>`;
  }
}

function tickSla() {
  document.querySelectorAll('[data-sla-id]').forEach(cell => {
    const c = cargas.find(x => x.id === cell.dataset.slaId);
    if (c) cell.innerHTML = buildSlaCell(c);
  });
}

// ══════════════════════════════════════════════════════════════════════
//  V8 — SOUND ALERT
// ══════════════════════════════════════════════════════════════════════
let _soundOn = false;
let _slaViolated = new Set();

function toggleSound() {
  _soundOn = !_soundOn;
  const btn  = document.getElementById('sound-btn');
  const lbl  = document.getElementById('sound-label-el');
  const icon = document.getElementById('sound-icon');
  if (btn)  btn.classList.toggle('on', _soundOn);
  if (lbl)  lbl.textContent = _soundOn ? 'Som SLA: ON' : 'Som SLA: OFF';
  if (icon) {
    icon.innerHTML = _soundOn
      ? '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 010 14.14M15.54 8.46a5 5 0 010 7.07"/>'
      : '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>';
  }
  toast(_soundOn ? '🔔 Alerta sonoro ativado (SLA > 2h)' : '🔇 Alerta sonoro desativado');
}

function _beep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [[880, 0], [660, 0.18], [880, 0.36]].forEach(([freq, t]) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.connect(g); g.connect(ctx.destination);
      o.type = 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(0.25, ctx.currentTime + t);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.35);
      o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.4);
    });
  } catch(e) {}
}

function checkSlaSound() {
  if (!_soundOn) return;
  const nowViolated = new Set(
    cargas.filter(c => {
      if (c.status !== 'Aguardando na Pista') return false;
      const t = tempoEspera(c);
      return t && t.total >= SLA_MIN;
    }).map(c => c.id)
  );
  const newOnes = [...nowViolated].filter(id => !_slaViolated.has(id));
  if (newOnes.length) {
    _beep();
    toast(`⚠ ${newOnes.length} ULD(s) ultrapassaram o SLA de 2h!`);
  }
  _slaViolated = nowViolated;
}

// ── Patch tickEspera to also update SLA cells + check sound ──────────────
const _origTick = tickEspera;
tickEspera = function() {
  _origTick();
  tickSla();
  checkSlaSound();
};

// ══════════════════════════════════════════════════════════════════════
//  V8 — SIDEBAR DATE
// ══════════════════════════════════════════════════════════════════════
function updateSidebarDate() {
  const el = document.getElementById('sidebar-date-el');
  if (el) el.textContent = new Date().toLocaleDateString('pt-BR', {weekday:'short', day:'numeric', month:'short'});
}

// ══════════════════════════════════════════════════════════════════════
//  V8 — PATCH buildRelatorioHTML FOR TURNO/SUPERVISOR FOOTER
// ══════════════════════════════════════════════════════════════════════
const _origBuildRel = buildRelatorioHTML;
buildRelatorioHTML = function(data, opts = {}) {
  const base = _origBuildRel(data, opts);
  const showRodape = opts.showRodape !== false;
  const turno      = opts.turno || '';
  const supervisor = opts.supervisor || '';
  if (!showRodape || (!turno && !supervisor)) return base;

  const rodapeBlock = `
    <div style="margin-top:18px;padding:12px 16px;background:#f9fafb;border:1px solid #e0e0e0;border-radius:8px;display:flex;align-items:center;justify-content:space-between;">
      <div>
        <span style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.07em;color:#666;">Turno: </span>
        <span style="font-size:12px;font-weight:600;color:#111;">${turno || '—'}</span>
      </div>
      <div>
        <span style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.07em;color:#666;">Supervisor: </span>
        <span style="font-size:12px;font-weight:600;color:#111;">${supervisor || '—'}</span>
      </div>
      <div style="font-size:10px;color:#999;">Emitido em: ${new Date().toLocaleString('pt-BR')}</div>
    </div>`;

  // Insert before </body>
  return base.replace('</body>\n</html>', rodapeBlock + '\n</body>\n</html>');
};

// ── Patch getPrintData and executarImpressao to pass turno/supervisor ────────
const _origGetPrintData = getPrintData;
getPrintData = function() { return _origGetPrintData(); };

const _origExecImpressao = executarImpressao;
executarImpressao = function() {
  const data        = getPrintData();
  const showKpi     = document.getElementById('print-show-kpi').checked;
  const showObs     = document.getElementById('print-show-obs').checked;
  const showAss     = document.getElementById('print-show-assinatura').checked;
  const showRodape  = document.getElementById('print-show-rodape')?.checked !== false;
  const turno       = document.getElementById('print-turno')?.value || '';
  const supervisor  = document.getElementById('print-supervisor')?.value || '';
  const html = buildRelatorioHTML(data, { showKpi, showObs, showAssinatura: showAss, showRodape, turno, supervisor });
  const win = window.open('', '_blank', 'width=1100,height=750');
  if (!win) { toast('Pop-up bloqueado! Permita pop-ups para este site.'); return; }
  win.document.open(); win.document.write(html); win.document.close();
  win.addEventListener('load', () => { setTimeout(() => { win.focus(); win.print(); }, 300); });
  closePrintModal();
};

const _origAtualizarPreview = atualizarPreviewImpressao;
atualizarPreviewImpressao = function() {
  const data       = getPrintData();
  const showKpi    = document.getElementById('print-show-kpi').checked;
  const showObs    = document.getElementById('print-show-obs').checked;
  const showAss    = document.getElementById('print-show-assinatura').checked;
  const showRodape = document.getElementById('print-show-rodape')?.checked !== false;
  const turno      = document.getElementById('print-turno')?.value || '';
  const supervisor = document.getElementById('print-supervisor')?.value || '';
  const html = buildRelatorioHTML(data, { showKpi, showObs, showAssinatura: showAss, showRodape, turno, supervisor });
  const box = document.getElementById('print-preview-box');
  box.innerHTML = '';
  const iframe = document.createElement('iframe');
  iframe.style.cssText = 'width:100%;height:300px;border:none;border-radius:4px;';
  box.appendChild(iframe);
  iframe.contentDocument.open();
  iframe.contentDocument.write(html);
  iframe.contentDocument.close();
};


// ══════════════════════════════════════════════════════════════════════
//  ANALISTA — ANÁLISE DE ULDs (Diária / Semanal / Mensal)
// ══════════════════════════════════════════════════════════════════════
let _analisePeriodo = 'dia';
let _chartAnaliseStatus   = null;
let _chartAnaliseTipos    = null;
let _chartAnaliseEvolucao = null;
let _chartAnaliseComp     = null;
let _chartAnaliseSla      = null;
let _analiseDataCache     = [];

function setAnalisePeriodo(p) {
  _analisePeriodo = p;
  document.querySelectorAll('.analise-period-btn').forEach(b => b.classList.remove('active'));
  const el = document.getElementById('apb-' + p);
  if (el) el.classList.add('active');
  const cr = document.getElementById('analise-custom-range');
  if (cr) cr.style.display = p === 'custom' ? 'flex' : 'none';
  renderAnalise();
}

function _analiseGetRange() {
  const hoje = new Date(); hoje.setHours(0,0,0,0);
  if (_analisePeriodo === 'dia') {
    const fim = new Date(hoje); fim.setHours(23,59,59,999);
    return { de: hoje, ate: fim };
  }
  if (_analisePeriodo === 'semana') {
    const dow = hoje.getDay(); // 0=sun
    const seg = new Date(hoje); seg.setDate(hoje.getDate() - ((dow + 6) % 7));
    const dom = new Date(seg); dom.setDate(seg.getDate() + 6); dom.setHours(23,59,59,999);
    return { de: seg, ate: dom };
  }
  if (_analisePeriodo === 'mes') {
    const ini = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
    const fim = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0, 23, 59, 59, 999);
    return { de: ini, ate: fim };
  }
  if (_analisePeriodo === 'custom') {
    const deV  = document.getElementById('analise-de')?.value;
    const ateV = document.getElementById('analise-ate')?.value;
    const de  = deV  ? new Date(deV  + 'T00:00:00') : new Date(0);
    const ate = ateV ? new Date(ateV + 'T23:59:59') : new Date(9999,0,1);
    return { de, ate };
  }
  return { de: new Date(0), ate: new Date(9999,0,1) };
}

function _analiseGetData() {
  const { de, ate } = _analiseGetRange();
  // Combina cargas atuais + histórico, remove duplicatas por id
  const all = [...cargas, ...historico];
  const seen = new Set();
  const uniq = all.filter(c => { if (seen.has(c.id)) return false; seen.add(c.id); return true; });
  return uniq.filter(c => {
    const d = c.data ? new Date(c.data + 'T00:00:00') : null;
    if (!d) return false;
    return d >= de && d <= ate;
  });
}

function renderAnalise() {
  _analiseDataCache = _analiseGetData();
  const data = _analiseDataCache;
  _renderAnaliseKpis(data);
  _renderAnaliseCharts(data);
  renderAnaliseCompTable();
  renderAnaliseUldTable();
  // Update sub
  const { de, ate } = _analiseGetRange();
  const fmt = d => d.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric'});
  const sub = de.toDateString() === ate.toDateString()
    ? fmt(de)
    : `${fmt(de)} — ${fmt(ate)}`;
  const el = document.getElementById('analise-sub');
  if (el) el.textContent = `${data.length} registros · ${sub}`;
}

function _renderAnaliseKpis(data) {
  const total = data.length;
  const lib   = data.filter(c=>c.status==='Liberado').length;
  const ag    = data.filter(c=>c.status==='Aguardando na Pista').length;
  const nl    = data.filter(c=>c.status==='Não Localizado').length;
  const ep    = data.filter(c=>c.status==='Em Processo').length;
  const slaOk = data.filter(c => {
    if (!c.horaChegada && !c.hora) return false;
    // Use recorded tempoEspera or approximate
    const t = tempoEspera(c);
    return t && t.total <= 120;
  }).length;
  const slaViol = data.filter(c => {
    const t = tempoEspera(c);
    return t && t.total > 120;
  }).length;

  const grid = document.getElementById('analise-kpi-grid');
  if (!grid) return;
  const kpis = [
    { label:'Total ULDs', value: total, sub:'no período', color:'var(--text)' },
    { label:'Liberados',  value: lib,   sub: total ? Math.round(lib/total*100)+'%' : '0%', color:'var(--accent)' },
    { label:'Aguardando', value: ag,    sub: total ? Math.round(ag/total*100)+'%' : '0%', color:'var(--amber)' },
    { label:'Não Localizados', value: nl, sub: total ? Math.round(nl/total*100)+'%' : '0%', color:'var(--red)' },
    { label:'Em Processo',     value: ep, sub: total ? Math.round(ep/total*100)+'%' : '0%', color:'var(--blue)' },
    { label:'SLA Cumprido',    value: slaOk,  sub:'≤ 2h espera', color:'var(--accent)' },
    { label:'SLA Violado',     value: slaViol,sub:'> 2h espera', color:'var(--red)' },
    { label:'PMC', value: data.filter(c=>c.pmc).length,  sub:'tipo de carga', color:'#b464ff' },
    { label:'PAG', value: data.filter(c=>c.pag).length,  sub:'tipo de carga', color:'#b464ff' },
    { label:'AKE', value: data.filter(c=>c.ake).length,  sub:'tipo de carga', color:'#b464ff' },
    { label:'Carretinha', value: data.filter(c=>c.carr).length, sub:'tipo de carga', color:'#b464ff' },
  ];
  grid.innerHTML = kpis.map(k => `
    <div class="kpi-analista">
      <div class="kpi-label">${k.label}</div>
      <div class="kpi-value" style="color:${k.color}">${k.value}</div>
      <div class="kpi-sub">${k.sub}</div>
    </div>`).join('');
}

function _destChart(c) { if (c) { try { c.destroy(); } catch(e){} } }

function _renderAnaliseCharts(data) {
  // Status doughnut
  const lib = data.filter(c=>c.status==='Liberado').length;
  const ag  = data.filter(c=>c.status==='Aguardando na Pista').length;
  const nl  = data.filter(c=>c.status==='Não Localizado').length;
  const ep  = data.filter(c=>c.status==='Em Processo').length;
  _destChart(_chartAnaliseStatus);
  const ctxS = document.getElementById('chart-analise-status');
  if (ctxS) {
    _chartAnaliseStatus = new Chart(ctxS, {
      type:'doughnut',
      data:{ labels:['Liberado','Aguardando','Não Loc.','Em Processo'], datasets:[{data:[lib,ag,nl,ep], backgroundColor:['#00d4aa','#f5a623','#ff4d4d','#4d9eff'], borderWidth:0, hoverOffset:6}] },
      options:{ plugins:{legend:{position:'bottom',labels:{color:'#8a8f9e',font:{size:11}}}}, cutout:'65%', maintainAspectRatio:true }
    });
  }

  // Tipos doughnut
  const pmc=data.filter(c=>c.pmc).length, pag=data.filter(c=>c.pag).length,
        ake=data.filter(c=>c.ake).length, carr=data.filter(c=>c.carr).length;
  _destChart(_chartAnaliseTipos);
  const ctxT = document.getElementById('chart-analise-tipos');
  if (ctxT) {
    _chartAnaliseTipos = new Chart(ctxT, {
      type:'doughnut',
      data:{ labels:['PMC','PAG','AKE','Carretinha'], datasets:[{data:[pmc,pag,ake,carr], backgroundColor:['#b464ff','#00d4aa','#4d9eff','#f5a623'], borderWidth:0, hoverOffset:6}] },
      options:{ plugins:{legend:{position:'bottom',labels:{color:'#8a8f9e',font:{size:11}}}}, cutout:'65%', maintainAspectRatio:true }
    });
  }

  // Evolução por dia (bar)
  const byDay = {};
  data.forEach(c => {
    const k = c.data || 'N/A';
    byDay[k] = (byDay[k]||0)+1;
  });
  const dayEntries = Object.entries(byDay).sort((a,b)=>a[0].localeCompare(b[0]));
  const dayLabels = dayEntries.map(([d]) => d.split('-').slice(1).reverse().join('/'));
  const dayVals   = dayEntries.map(([,v]) => v);
  _destChart(_chartAnaliseEvolucao);
  const ctxE = document.getElementById('chart-analise-evolucao');
  if (ctxE) {
    _chartAnaliseEvolucao = new Chart(ctxE, {
      type:'bar',
      data:{ labels: dayLabels, datasets:[{ label:'ULDs', data: dayVals, backgroundColor:'rgba(180,100,255,0.6)', borderRadius:4 }] },
      options:{ plugins:{legend:{display:false}}, scales:{ x:{ ticks:{color:'#8a8f9e',font:{size:10}}, grid:{display:false} }, y:{ ticks:{color:'#8a8f9e',font:{size:10}}, grid:{color:'rgba(255,255,255,0.05)'}, beginAtZero:true } }, maintainAspectRatio:true }
    });
  }

  // Top companhias bar
  const byComp = {};
  data.forEach(c => { const k=c.comp||'N/I'; byComp[k]=(byComp[k]||0)+1; });
  const compEntries = Object.entries(byComp).sort((a,b)=>b[1]-a[1]).slice(0,10);
  _destChart(_chartAnaliseComp);
  const ctxC = document.getElementById('chart-analise-comp');
  if (ctxC) {
    _chartAnaliseComp = new Chart(ctxC, {
      type:'bar',
      data:{ labels: compEntries.map(([n])=>n.split('—')[0].trim()), datasets:[{ label:'ULDs', data: compEntries.map(([,v])=>v), backgroundColor:'rgba(0,212,170,0.7)', borderRadius:4 }] },
      options:{ indexAxis:'y', plugins:{legend:{display:false}}, scales:{ x:{ ticks:{color:'#8a8f9e',font:{size:10}}, grid:{color:'rgba(255,255,255,0.05)'}, beginAtZero:true }, y:{ ticks:{color:'#8a8f9e',font:{size:10}}, grid:{display:false} } }, maintainAspectRatio:true }
    });
  }

  // SLA distribution bar (0-30, 31-60, 61-90, 91-120, >120 min)
  const slaBuckets = [0,0,0,0,0];
  data.forEach(c => {
    const t = tempoEspera(c);
    if (!t) return;
    if (t.total <= 30) slaBuckets[0]++;
    else if (t.total <= 60) slaBuckets[1]++;
    else if (t.total <= 90) slaBuckets[2]++;
    else if (t.total <= 120) slaBuckets[3]++;
    else slaBuckets[4]++;
  });
  _destChart(_chartAnaliseSla);
  const ctxSla = document.getElementById('chart-analise-sla');
  if (ctxSla) {
    _chartAnaliseSla = new Chart(ctxSla, {
      type:'bar',
      data:{ labels:['≤30min','31-60min','61-90min','91-120min','>120min'],
        datasets:[{ label:'ULDs', data:slaBuckets, backgroundColor:['#00d4aa','#00d4aa','#f5a623','#f5a623','#ff4d4d'], borderRadius:4 }] },
      options:{ plugins:{legend:{display:false}}, scales:{ x:{ ticks:{color:'#8a8f9e',font:{size:10}}, grid:{display:false} }, y:{ ticks:{color:'#8a8f9e',font:{size:10}}, grid:{color:'rgba(255,255,255,0.05)'}, beginAtZero:true } }, maintainAspectRatio:true }
    });
  }
}

function renderAnaliseCompTable() {
  const data = _analiseDataCache;
  const busca = (document.getElementById('analise-comp-busca')?.value||'').toLowerCase();
  const byComp = {};
  data.forEach(c => {
    const k = c.comp||'Não informado';
    if (!byComp[k]) byComp[k] = {total:0,lib:0,ag:0,nl:0,ep:0,pmc:0,pag:0,ake:0,carr:0,esperas:[]};
    byComp[k].total++;
    if (c.status==='Liberado') byComp[k].lib++;
    else if (c.status==='Aguardando na Pista') byComp[k].ag++;
    else if (c.status==='Não Localizado') byComp[k].nl++;
    else if (c.status==='Em Processo') byComp[k].ep++;
    if (c.pmc)  byComp[k].pmc++;
    if (c.pag)  byComp[k].pag++;
    if (c.ake)  byComp[k].ake++;
    if (c.carr) byComp[k].carr++;
    const t = tempoEspera(c); if (t) byComp[k].esperas.push(t.total);
  });
  let rows = Object.entries(byComp).sort((a,b)=>b[1].total-a[1].total);
  if (busca) rows = rows.filter(([n])=>n.toLowerCase().includes(busca));
  const tb = document.getElementById('tbody-analise-comp');
  if (!rows.length) { tb.innerHTML=`<tr><td colspan="12"><div class="empty" style="padding:20px"><small>Sem dados</small></div></td></tr>`; return; }
  tb.innerHTML = rows.map(([n,v]) => {
    const avgT = v.esperas.length ? Math.round(v.esperas.reduce((a,b)=>a+b,0)/v.esperas.length) : null;
    const avgStr = avgT ? (avgT>=60?`${Math.floor(avgT/60)}h${String(avgT%60).padStart(2,'0')}m`:`${avgT}m`) : '—';
    const slaOkPct = v.esperas.length ? Math.round(v.esperas.filter(t=>t<=120).length/v.esperas.length*100) : null;
    const slaColor = slaOkPct===null?'var(--text3)':slaOkPct>=80?'var(--accent)':slaOkPct>=50?'var(--amber)':'var(--red)';
    return `<tr>
      <td class="text-sm">${n.split('—')[0].trim()}</td>
      <td class="mono" style="font-weight:700;">${v.total}</td>
      <td class="mono" style="color:var(--accent)">${v.lib}</td>
      <td class="mono" style="color:var(--amber)">${v.ag}</td>
      <td class="mono" style="color:var(--red)">${v.nl}</td>
      <td class="text-sm text-muted">${v.pmc||'—'}</td>
      <td class="text-sm text-muted">${v.pag||'—'}</td>
      <td class="text-sm text-muted">${v.ake||'—'}</td>
      <td class="text-sm text-muted">${v.carr||'—'}</td>
      <td class="mono text-sm">${avgStr}</td>
      <td class="mono text-sm" style="color:${slaColor}">${slaOkPct!==null?slaOkPct+'%':'—'}</td>
    </tr>`;
  }).join('');
}

function renderAnaliseUldTable() {
  const data = _analiseDataCache;
  const statusF = document.getElementById('analise-status-filter')?.value||'';
  const busca   = (document.getElementById('analise-uld-busca')?.value||'').toLowerCase();
  let filtered = data;
  if (statusF) filtered = filtered.filter(c=>c.status===statusF);
  if (busca)   filtered = filtered.filter(c=>(c.uld||'').toLowerCase().includes(busca)||(c.comp||'').toLowerCase().includes(busca));
  const countEl = document.getElementById('analise-uld-count');
  if (countEl) countEl.textContent = filtered.length + ' ULD(s)';
  const tb = document.getElementById('tbody-analise-uld');
  if (!filtered.length) { tb.innerHTML=`<tr><td colspan="14"><div class="empty" style="padding:20px"><small>Sem registros neste filtro</small></div></td></tr>`; return; }
  tb.innerHTML = filtered.map((c,i) => {
    const t = tempoEspera(c);
    const espStr = t ? t.str : '—';
    const slaB = t ? (t.total>120?`<span class="sla-badge sla-crit">⚠ Violado</span>`:(t.total>90?`<span class="sla-badge sla-warn">⚡ Risco</span>`:`<span class="sla-badge sla-ok">✓ OK</span>`)) : '—';
    return `<tr>
      <td class="text-mono text-muted">${i+1}</td>
      <td class="mono" style="font-weight:600">${c.uld||'—'}</td>
      <td class="text-mono text-sm">${fmtDate(c.data)}</td>
      <td class="mono text-sm">${c.hora||'—'}</td>
      <td class="mono text-sm" style="color:var(--blue)">${c.horaChegada||'—'}</td>
      <td class="text-sm">${c.comp||'—'}</td>
      <td style="text-align:center">${ck(c.pmc)}</td>
      <td style="text-align:center">${ck(c.pag)}</td>
      <td style="text-align:center">${ck(c.ake)}</td>
      <td style="text-align:center">${ck(c.carr)}</td>
      <td class="mono text-sm">${espStr}</td>
      <td>${slaB}</td>
      <td>${statusBadge(c.status)}</td>
      <td class="text-sm text-muted" style="max-width:140px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${c.obs||''}">${c.obs||'—'}</td>
    </tr>`;
  }).join('');
}

function exportarAnaliseCSV() {
  const data = _analiseDataCache;
  if (!data.length) { toast('Nenhum dado para exportar'); return; }
  const headers = ['ULD','Data','Hora Descida','Hora Chegada Pista','Companhia','PMC','PAG','AKE','Carretinha','Status','Tempo Espera','SLA','Observações'];
  const rows = data.map(c => {
    const t = tempoEspera(c);
    return [
      c.uld||'', fmtDate(c.data), c.hora||'', c.horaChegada||'',
      c.comp||'', c.pmc?'S':'N', c.pag?'S':'N', c.ake?'S':'N', c.carr?'S':'N',
      c.status||'', t?t.str:'', t?(t.total>120?'Violado':'OK'):'',
      (c.obs||'').replace(/,/g,' ')
    ].join(',');
  });
  const csv = [headers.join(','), ...rows].join('\n');
  const a = document.createElement('a');
  a.href = 'data:text/csv;charset=utf-8,\uFEFF' + encodeURIComponent(csv);
  a.download = `analise_ulds_${new Date().toISOString().slice(0,10)}.csv`;
  a.click();
  toast('✅ CSV exportado com sucesso');
}

// ══════════════════════════════════════════════════════════════════════
//  ANALISTA — EXPORTAR PDF / PPTX
// ══════════════════════════════════════════════════════════════════════
let _exportTipo = 'pdf';

function abrirModalExportAnalise(tipo) {
  _exportTipo = tipo;
  const overlay = document.getElementById('modal-export-analise-overlay');
  const icon    = document.getElementById('export-analise-modal-icon');
  const label   = document.getElementById('export-analise-modal-label');
  const confirm = document.getElementById('exp-confirm-label');
  const temaWrap= document.getElementById('exp-tema-wrap');

  if (tipo === 'pdf') {
    icon.innerHTML = '<path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="13" x2="15" y2="13"/><line x1="9" y1="17" x2="15" y2="17"/>';
    icon.style.color = 'var(--red)';
    label.textContent = 'Exportar Relatório em PDF';
    confirm.textContent = 'Gerar PDF';
    temaWrap.style.display = 'none';
  } else {
    icon.innerHTML = '<rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>';
    icon.style.color = 'var(--amber)';
    label.textContent = 'Exportar Apresentação PowerPoint';
    confirm.textContent = 'Gerar .pptx';
    temaWrap.style.display = '';
  }

  // Pre-fill author from current user
  const autEl = document.getElementById('export-autor');
  if (autEl && !autEl.value && currentUser) autEl.value = currentUser.nome || '';
  // Pre-fill period subtitle
  const subEl = document.getElementById('export-subtitulo');
  const periEl = document.getElementById('analise-sub');
  if (subEl && periEl && !subEl.value) subEl.value = periEl.textContent;
  // Default title
  const titEl = document.getElementById('export-titulo');
  if (titEl && !titEl.value) titEl.value = 'Relatório de Análise de ULDs — Integração Cargas Shein / Pista --> Armazem';

  document.getElementById('exp-spinner').style.display = 'none';
  document.getElementById('exp-confirm-btn').disabled = false;
  overlay.classList.add('open');
}

function fecharModalExportAnalise(e) {
  const ov = document.getElementById('modal-export-analise-overlay');
  if (!e || e.target === ov) ov.classList.remove('open');
}

function executarExportAnalise() {
  if (_exportTipo === 'pdf') gerarAnalisePDF();
  else gerarAnalisePPTX();
}

/* ─── helper: captura canvas como dataURL ─── */
function _canvasImg(id) {
  const c = document.getElementById(id);
  if (!c) return null;
  try {
    const full = c.toDataURL('image/png');
    // pptxgenjs 3.x aceita data URL completa no campo 'data'
    return full;
  } catch(e) { return null; }
}

/* ─── helper: coleta dados configurados ─── */
function _getExpConfig() {
  return {
    titulo:    document.getElementById('export-titulo')?.value    || 'Relatório de ULDs',
    subtitulo: document.getElementById('export-subtitulo')?.value || '',
    autor:     document.getElementById('export-autor')?.value     || '',
    depto:     document.getElementById('export-depto')?.value     || 'Integração Cargas Shein / Pista --> Armazem',
    secs: {
      kpis:    document.getElementById('exp-sec-kpis')?.checked    !== false,
      status:  document.getElementById('exp-sec-status')?.checked  !== false,
      tipos:   document.getElementById('exp-sec-tipos')?.checked   !== false,
      evolucao:document.getElementById('exp-sec-evolucao')?.checked!== false,
      comp:    document.getElementById('exp-sec-comp')?.checked    !== false,
      sla:     document.getElementById('exp-sec-sla')?.checked     !== false,
      tabcomp: document.getElementById('exp-sec-tabcomp')?.checked !== false,
      tabula:  document.getElementById('exp-sec-tabula')?.checked,
    },
    tema: document.querySelector('input[name="exp-tema"]:checked')?.value || 'escuro',
  };
}

/* ══════════════════════════════════
   PDF — abre janela de impressão
══════════════════════════════════ */
function gerarAnalisePDF() {
  const cfg  = _getExpConfig();
  const data = _analiseDataCache;
  const emitido = new Date().toLocaleString('pt-BR');

  // KPIs
  const total = data.length;
  const lib   = data.filter(c=>c.status==='Liberado').length;
  const ag    = data.filter(c=>c.status==='Aguardando na Pista').length;
  const nl    = data.filter(c=>c.status==='Não Localizado').length;
  const ep    = data.filter(c=>c.status==='Em Processo').length;
  const slaOk = data.filter(c=>{const t=tempoEspera(c);return t&&t.total<=120;}).length;
  const slaV  = data.filter(c=>{const t=tempoEspera(c);return t&&t.total>120;}).length;

  // Companhias
  const byComp = {};
  data.forEach(c=>{
    const k=c.comp||'N/I'; if(!byComp[k]) byComp[k]={total:0,lib:0,ag:0,nl:0,pmc:0,pag:0,ake:0,carr:0,esp:[]};
    byComp[k].total++;
    if(c.status==='Liberado') byComp[k].lib++;
    else if(c.status==='Aguardando na Pista') byComp[k].ag++;
    else if(c.status==='Não Localizado') byComp[k].nl++;
    if(c.pmc) byComp[k].pmc++; if(c.pag) byComp[k].pag++;
    if(c.ake) byComp[k].ake++; if(c.carr) byComp[k].carr++;
    const t=tempoEspera(c); if(t) byComp[k].esp.push(t.total);
  });
  const compRows = Object.entries(byComp).sort((a,b)=>b[1].total-a[1].total);

  // Chart images
  const imgStatus   = cfg.secs.status   ? _canvasImg('chart-analise-status')   : null;
  const imgTipos    = cfg.secs.tipos    ? _canvasImg('chart-analise-tipos')    : null;
  const imgEvolucao = cfg.secs.evolucao ? _canvasImg('chart-analise-evolucao') : null;
  const imgComp     = cfg.secs.comp     ? _canvasImg('chart-analise-comp')     : null;
  const imgSla      = cfg.secs.sla      ? _canvasImg('chart-analise-sla')      : null;

  const kpiBlock = cfg.secs.kpis ? `
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:24px;">
      ${[
        {l:'Total ULDs',v:total,c:'#111'},
        {l:'Liberados',v:lib,c:'#00a87f'},
        {l:'Aguardando',v:ag,c:'#c47d00'},
        {l:'Não Localizados',v:nl,c:'#cc2222'},
        {l:'Em Processo',v:ep,c:'#1a6dd4'},
        {l:'SLA Cumprido',v:slaOk,c:'#00a87f'},
        {l:'SLA Violado',v:slaV,c:'#cc2222'},
        {l:'PMC',v:data.filter(c=>c.pmc).length,c:'#7c3aed'},
      ].map(k=>`<div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;padding:12px 14px;">
        <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.07em;color:#666;margin-bottom:4px;">${k.l}</div>
        <div style="font-size:26px;font-weight:800;color:${k.c};font-family:monospace;">${k.v}</div>
      </div>`).join('')}
    </div>` : '';

  const chartBlock = (imgStatus||imgTipos) ? `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:20px;">
      ${imgStatus ? `<div style="border:1px solid #e5e7eb;border-radius:8px;padding:14px;"><div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.07em;color:#888;margin-bottom:8px;">ULDs por Status</div><img src="${imgStatus}" style="width:100%;height:auto;"></div>` : ''}
      ${imgTipos  ? `<div style="border:1px solid #e5e7eb;border-radius:8px;padding:14px;"><div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.07em;color:#888;margin-bottom:8px;">ULDs por Tipo</div><img src="${imgTipos}" style="width:100%;height:auto;"></div>` : ''}
    </div>` : '';

  const evolBlock = imgEvolucao ? `
    <div style="border:1px solid #e5e7eb;border-radius:8px;padding:14px;margin-bottom:20px;">
      <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.07em;color:#888;margin-bottom:8px;">Evolução de Entradas por Dia</div>
      <img src="${imgEvolucao}" style="width:100%;height:auto;">
    </div>` : '';

  const compSlaBlock = (imgComp||imgSla) ? `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:20px;">
      ${imgComp ? `<div style="border:1px solid #e5e7eb;border-radius:8px;padding:14px;"><div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.07em;color:#888;margin-bottom:8px;">Top Companhias</div><img src="${imgComp}" style="width:100%;height:auto;"></div>` : ''}
      ${imgSla  ? `<div style="border:1px solid #e5e7eb;border-radius:8px;padding:14px;"><div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.07em;color:#888;margin-bottom:8px;">Distribuição SLA</div><img src="${imgSla}" style="width:100%;height:auto;"></div>` : ''}
    </div>` : '';

  const tabCompBlock = cfg.secs.tabcomp && compRows.length ? `
    <div style="margin-bottom:20px;">
      <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.07em;color:#888;margin-bottom:8px;">Detalhamento por Companhia</div>
      <table style="width:100%;border-collapse:collapse;font-size:11px;">
        <thead><tr style="background:#1a1e25;color:#fff;">${['Companhia','Total','Lib.','Ag.','Não Loc.','PMC','PAG','AKE','Carr.','T.Médio','SLA%'].map(h=>`<th style="padding:6px 8px;text-align:left;font-weight:700;">${h}</th>`).join('')}</tr></thead>
        <tbody>${compRows.map(([n,v],i)=>{
          const avg = v.esp.length ? Math.round(v.esp.reduce((a,b)=>a+b,0)/v.esp.length) : null;
          const avgS = avg ? (avg>=60?`${Math.floor(avg/60)}h${String(avg%60).padStart(2,'0')}m`:`${avg}m`) : '—';
          const slaP = v.esp.length ? Math.round(v.esp.filter(t=>t<=120).length/v.esp.length*100) : null;
          return `<tr style="background:${i%2?'#f9fafb':'#fff'};border-bottom:1px solid #f0f0f0;">
            <td style="padding:5px 8px;">${n.split('—')[0].trim()}</td>
            <td style="padding:5px 8px;font-weight:700;">${v.total}</td>
            <td style="padding:5px 8px;color:#00a87f;">${v.lib}</td>
            <td style="padding:5px 8px;color:#c47d00;">${v.ag}</td>
            <td style="padding:5px 8px;color:#cc2222;">${v.nl}</td>
            <td style="padding:5px 8px;">${v.pmc||'—'}</td>
            <td style="padding:5px 8px;">${v.pag||'—'}</td>
            <td style="padding:5px 8px;">${v.ake||'—'}</td>
            <td style="padding:5px 8px;">${v.carr||'—'}</td>
            <td style="padding:5px 8px;font-family:monospace;">${avgS}</td>
            <td style="padding:5px 8px;color:${slaP===null?'#888':slaP>=80?'#00a87f':slaP>=50?'#c47d00':'#cc2222'};">${slaP!==null?slaP+'%':'—'}</td>
          </tr>`;
        }).join('')}</tbody>
      </table>
    </div>` : '';

  const tabUldBlock = cfg.secs.tabula && data.length ? `
    <div style="margin-bottom:20px;">
      <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.07em;color:#888;margin-bottom:8px;">Todos os Registros do Período (${data.length})</div>
      <table style="width:100%;border-collapse:collapse;font-size:10px;">
        <thead><tr style="background:#1a1e25;color:#fff;">${['#','ULD','Data','H.Desc','H.Pista','Companhia','PMC','PAG','AKE','Carr.','T.Espera','SLA','Status'].map(h=>`<th style="padding:5px 6px;text-align:left;">${h}</th>`).join('')}</tr></thead>
        <tbody>${data.map((c,i)=>{
          const t=tempoEspera(c);
          const slaS=t?(t.total>120?'Violado':t.total>90?'Risco':'OK'):'—';
          const slaC=t?(t.total>120?'#cc2222':t.total>90?'#c47d00':'#00a87f'):'#888';
          return `<tr style="background:${i%2?'#f9fafb':'#fff'};border-bottom:1px solid #f0f0f0;">
            <td style="padding:4px 6px;color:#888;">${i+1}</td>
            <td style="padding:4px 6px;font-family:monospace;font-weight:600;">${c.uld||'—'}</td>
            <td style="padding:4px 6px;">${fmtDate(c.data)}</td>
            <td style="padding:4px 6px;font-family:monospace;">${c.hora||'—'}</td>
            <td style="padding:4px 6px;font-family:monospace;color:#1a6dd4;">${c.horaChegada||'—'}</td>
            <td style="padding:4px 6px;">${(c.comp||'—').split('—')[0].trim()}</td>
            <td style="padding:4px 6px;text-align:center;">${c.pmc?'✓':'·'}</td>
            <td style="padding:4px 6px;text-align:center;">${c.pag?'✓':'·'}</td>
            <td style="padding:4px 6px;text-align:center;">${c.ake?'✓':'·'}</td>
            <td style="padding:4px 6px;text-align:center;">${c.carr?'✓':'·'}</td>
            <td style="padding:4px 6px;font-family:monospace;">${t?t.str:'—'}</td>
            <td style="padding:4px 6px;color:${slaC};font-weight:700;">${slaS}</td>
            <td style="padding:4px 6px;">${c.status||'—'}</td>
          </tr>`;
        }).join('')}</tbody>
      </table>
    </div>` : '';

  const html = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8">
<title>${cfg.titulo}</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0;}
  body{font-family:'Segoe UI',Arial,sans-serif;background:#fff;color:#111;padding:32px 40px;font-size:13px;}
  @media print{body{padding:12px 16px;}@page{margin:15mm;}}
</style></head><body>
  <!-- Cabeçalho -->
  <div style="border-bottom:3px solid #7c3aed;padding-bottom:16px;margin-bottom:24px;">
    <div style="display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:10px;">
      <div>
        <div style="font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:.1em;color:#7c3aed;margin-bottom:4px;">✈ INTEGRAÇÃO CARGAS SHEIN / PISTA --> ARMAZEM</div>
        <div style="font-size:22px;font-weight:800;letter-spacing:-0.03em;color:#111;">${cfg.titulo}</div>
        ${cfg.subtitulo?`<div style="font-size:13px;color:#555;margin-top:4px;">${cfg.subtitulo}</div>`:''}
      </div>
      <div style="text-align:right;">
        ${cfg.autor?`<div style="font-size:12px;color:#333;font-weight:600;">${cfg.autor}</div>`:''}
        ${cfg.depto?`<div style="font-size:11px;color:#666;">${cfg.depto}</div>`:''}
        <div style="font-size:10px;color:#999;margin-top:4px;">Emitido: ${emitido}</div>
      </div>
    </div>
  </div>
  ${kpiBlock}${chartBlock}${evolBlock}${compSlaBlock}${tabCompBlock}${tabUldBlock}
  <div style="margin-top:24px;padding-top:12px;border-top:1px solid #e5e7eb;display:flex;justify-content:space-between;font-size:10px;color:#999;">
    <span>${cfg.depto} · Relatório de Análise de ULDs</span>
    <span>Emitido em ${emitido}</span>
  </div>
</body></html>`;

  const win = window.open('', '_blank', 'width=1100,height=750');
  if (!win) { toast('⚠ Pop-up bloqueado! Permita pop-ups para este site.'); return; }
  win.document.open(); win.document.write(html); win.document.close();
  win.addEventListener('load', () => setTimeout(() => { win.focus(); win.print(); }, 400));
  document.getElementById('modal-export-analise-overlay').classList.remove('open');
  toast('✅ PDF gerado — use Salvar como PDF na impressão');
}

/* ══════════════════════════════════
   PPTX — gera apresentação
══════════════════════════════════ */
async function gerarAnalisePPTX() {
  const cfg  = _getExpConfig();
  const data = _analiseDataCache;
  const btn  = document.getElementById('exp-confirm-btn');
  const spin = document.getElementById('exp-spinner');
  const spinMsg = document.getElementById('exp-spinner-msg');
  btn.disabled = true;
  spin.style.display = 'flex';

  // Tema de cores
  const temas = {
    escuro:  { bg:'1a1e25', acc:'00d4aa', txt:'e8eaf0', txt2:'8a8f9e', head:'0d0f12', border:'2a3040' },
    claro:   { bg:'ffffff', acc:'00a87f', txt:'111316', txt2:'4a5060', head:'f0f2f5', border:'e0e3e8' },
    roxo:    { bg:'1a1025', acc:'b464ff', txt:'e8eaf0', txt2:'9a8aae', head:'120c1a', border:'3a1e5a' },
  };
  const t = temas[cfg.tema] || temas.escuro;

  try {
    if (typeof PptxGenJS === 'undefined') throw new Error('Biblioteca PptxGenJS não carregada');
    const pptx = new PptxGenJS();
    pptx.layout = 'LAYOUT_WIDE';
    pptx.author  = cfg.autor  || 'Integração Cargas Shein / Pista --> Armazem';
    pptx.company = cfg.depto  || 'Integração Cargas Shein / Pista --> Armazem';
    pptx.subject = cfg.titulo || 'Análise de ULDs';
    pptx.title   = cfg.titulo || 'Análise de ULDs';

    const emitido = new Date().toLocaleString('pt-BR');
    const total   = data.length;
    const lib   = data.filter(c=>c.status==='Liberado').length;
    const ag    = data.filter(c=>c.status==='Aguardando na Pista').length;
    const nl    = data.filter(c=>c.status==='Não Localizado').length;
    const slaOk = data.filter(c=>{const x=tempoEspera(c);return x&&x.total<=120;}).length;
    const slaV  = data.filter(c=>{const x=tempoEspera(c);return x&&x.total>120;}).length;

    // ── helper: slide com fundo padrão ──
    function addSlide(title, subtitle) {
      const s = pptx.addSlide();
      s.addShape('rect', { x:0, y:0, w:'100%', h:'100%', fill:{color:t.bg} });
      s.addShape('rect', { x:0, y:0, w:'100%', h:0.06, fill:{color:t.acc} });
      s.addShape('rect', { x:0, y:'88%', w:'100%', h:0.06, fill:{color:t.acc} });
      if (title) s.addText(title, { x:0.4, y:0.15, w:8.5, h:0.55, fontSize:22, bold:true, color:t.txt, fontFace:'Segoe UI' });
      if (subtitle) s.addText(subtitle, { x:0.4, y:0.72, w:8.5, h:0.3, fontSize:11, color:t.txt2, fontFace:'Segoe UI' });
      s.addText(`${cfg.depto || 'Integração Cargas Shein / Pista --> Armazem'} · ${emitido}`, { x:0.3, y:5.05, w:9, h:0.2, fontSize:8, color:t.txt2, align:'left' });
      return s;
    }

    // ── Slide 1: Capa ──────────────────────────────────────────────
    spinMsg.textContent = 'Criando capa…';
    const sCapa = pptx.addSlide();
    sCapa.addShape('rect', { x:0, y:0, w:'100%', h:'100%', fill:{color:t.head} });
    sCapa.addShape('rect', { x:0, y:0, w:0.12, h:'100%', fill:{color:t.acc} });
    sCapa.addShape('rect', { x:'88%', y:0, w:'12%', h:'100%', fill:{color:t.bg} });
    sCapa.addText('GRU', { x:0.25, y:0.7, w:1.2, h:0.6, fontSize:18, bold:true, color:t.acc, align:'center', fontFace:'Segoe UI' });
    sCapa.addText('INTEGRAÇÃO CARGAS SHEIN / PISTA --> ARMAZEM', { x:1.8, y:0.6, w:7.5, h:0.4, fontSize:11, bold:true, color:t.acc, fontFace:'Segoe UI' });
    sCapa.addText(cfg.titulo || 'Análise de ULDs', { x:1.8, y:1.15, w:7.5, h:1.1, fontSize:30, bold:true, color:t.txt, fontFace:'Segoe UI' });
    if (cfg.subtitulo) sCapa.addText(cfg.subtitulo, { x:1.8, y:2.35, w:7.5, h:0.4, fontSize:13, color:t.txt2, fontFace:'Segoe UI' });
    if (cfg.autor)     sCapa.addText(cfg.autor,     { x:1.8, y:4.0,  w:5,   h:0.3, fontSize:12, color:t.txt2, fontFace:'Segoe UI' });
    if (cfg.depto)     sCapa.addText(cfg.depto,     { x:1.8, y:4.35, w:5,   h:0.25,fontSize:10, color:t.acc,  fontFace:'Segoe UI' });
    sCapa.addText(`Emitido em ${emitido}`, { x:1.8, y:4.75, w:7, h:0.22, fontSize:9, color:t.txt2, fontFace:'Segoe UI' });

    // ── Slide 2: KPIs ──────────────────────────────────────────────
    if (cfg.secs.kpis) {
      spinMsg.textContent = 'Adicionando KPIs…';
      const sKpi = addSlide('Resumo Executivo', `${total} registros no período · ${cfg.subtitulo||''}`);
      const kpis = [
        {l:'Total ULDs',v:total,c:'c8c8ff'},{l:'Liberados',v:lib,c:'00d4aa'},
        {l:'Aguardando',v:ag,c:'f5a623'},{l:'Não Localizados',v:nl,c:'ff4d4d'},
        {l:'Com AWB',v:data.filter(c=>c.awbs&&c.awbs.length>0).length,c:'4d9eff'},{l:'SLA OK',v:slaOk,c:'00d4aa'},
        {l:'SLA Violado',v:slaV,c:'ff4d4d'},
        {l:'PMC',v:data.filter(c=>c.pmc).length,c:'b464ff'},
        {l:'PAG',v:data.filter(c=>c.pag).length,c:'b464ff'},
        {l:'AKE',v:data.filter(c=>c.ake).length,c:'b464ff'},
      ];
      const cols=5; const bw=1.7; const bh=0.95; const gx=0.3; const gy=1.2; const gap=0.08;
      kpis.forEach((k,i)=>{
        const col=i%cols, row=Math.floor(i/cols);
        const x=gx+col*(bw+gap), y=gy+row*(bh+gap);
        sKpi.addShape('roundRect', { x, y, w:bw, h:bh, arcsize:5, fill:{color:t.bg}, line:{color:t.border,pt:1} });
        sKpi.addText(k.l.toUpperCase(), { x:x+0.12, y:y+0.1, w:bw-0.24, h:0.22, fontSize:7, color:t.txt2, fontFace:'Segoe UI', bold:true });
        sKpi.addText(String(k.v), { x:x+0.1, y:y+0.32, w:bw-0.2, h:0.48, fontSize:28, bold:true, color:k.c, fontFace:'Segoe UI Semibold' });
      });
    }

    // ── Slide 3: Gráfico Status ────────────────────────────────────
    if (cfg.secs.status) {
      spinMsg.textContent = 'Capturando gráfico de status…';
      const imgS = _canvasImg('chart-analise-status');
      if (imgS) {
        const sS = addSlide('ULDs por Status', 'Distribuição de cargas por situação atual');
        sS.addImage({ data: imgS, x:2.2, y:1.1, w:5.5, h:3.5 });
        const statusData=[{l:'Liberado',v:lib,c:'00d4aa'},{l:'Aguardando',v:ag,c:'f5a623'},{l:'Não Localizado',v:nl,c:'ff4d4d'}];
        statusData.forEach((sd,i)=>{
          sS.addShape('rect',{x:0.3,y:1.2+i*0.45,w:0.15,h:0.22,fill:{color:sd.c}});
          sS.addText(`${sd.l}: ${sd.v}`,{x:0.52,y:1.15+i*0.45,w:1.6,h:0.32,fontSize:10,color:t.txt,fontFace:'Segoe UI'});
        });
      }
    }

    // ── Slide 4: Gráfico Tipos ─────────────────────────────────────
    if (cfg.secs.tipos) {
      spinMsg.textContent = 'Capturando gráfico de tipos…';
      const imgT = _canvasImg('chart-analise-tipos');
      if (imgT) {
        const sT = addSlide('ULDs por Tipo de Carga', 'Distribuição PMC · PAG · AKE · Carretinha');
        sT.addImage({ data: imgT, x:2.2, y:1.1, w:5.5, h:3.5 });
        const pmc=data.filter(c=>c.pmc).length,pag=data.filter(c=>c.pag).length,ake=data.filter(c=>c.ake).length,carr=data.filter(c=>c.carr).length;
        [{l:'PMC',v:pmc,c:'b464ff'},{l:'PAG',v:pag,c:'00d4aa'},{l:'AKE',v:ake,c:'4d9eff'},{l:'Carretinha',v:carr,c:'f5a623'}].forEach((td,i)=>{
          sT.addShape('rect',{x:0.3,y:1.2+i*0.45,w:0.15,h:0.22,fill:{color:td.c}});
          sT.addText(`${td.l}: ${td.v}`,{x:0.52,y:1.15+i*0.45,w:1.6,h:0.32,fontSize:10,color:t.txt,fontFace:'Segoe UI'});
        });
      }
    }

    // ── Slide 5: Evolução ──────────────────────────────────────────
    if (cfg.secs.evolucao) {
      spinMsg.textContent = 'Capturando evolução diária…';
      const imgE = _canvasImg('chart-analise-evolucao');
      if (imgE) {
        const sE = addSlide('Evolução de Entradas por Dia', 'Volume de ULDs registradas diariamente');
        sE.addImage({ data: imgE, x:0.4, y:1.1, w:9.2, h:3.5 });
      }
    }

    // ── Slide 6: Top Companhias ────────────────────────────────────
    if (cfg.secs.comp) {
      spinMsg.textContent = 'Capturando top companhias…';
      const imgC = _canvasImg('chart-analise-comp');
      if (imgC) {
        const sC = addSlide('Top Companhias por Volume', 'Ranking das companhias com maior número de ULDs');
        sC.addImage({ data: imgC, x:0.4, y:1.1, w:9.2, h:3.5 });
      }
    }

    // ── Slide 7: SLA ───────────────────────────────────────────────
    if (cfg.secs.sla) {
      spinMsg.textContent = 'Capturando SLA…';
      const imgSla = _canvasImg('chart-analise-sla');
      if (imgSla) {
        const sSla = addSlide('Distribuição de Tempo de Espera (SLA 2h)', `${total?Math.round(slaOk/Math.max(total,1)*100):0}% dentro do SLA · ${slaV} violações`);
        sSla.addImage({ data: imgSla, x:0.4, y:1.1, w:9.2, h:3.5 });
      }
    }

    // ── Slide 8: Tabela Companhias ─────────────────────────────────
    if (cfg.secs.tabcomp) {
      spinMsg.textContent = 'Montando tabela de companhias…';
      const byComp2={};
      data.forEach(c=>{const k=c.comp||'N/I';if(!byComp2[k])byComp2[k]={total:0,lib:0,ag:0,nl:0,esp:[]};byComp2[k].total++;if(c.status==='Liberado')byComp2[k].lib++;else if(c.status==='Aguardando na Pista')byComp2[k].ag++;else if(c.status==='Não Localizado')byComp2[k].nl++;const tx=tempoEspera(c);if(tx)byComp2[k].esp.push(tx.total);});
      const compArr=Object.entries(byComp2).sort((a,b)=>b[1].total-a[1].total).slice(0,20);
      const sTb = addSlide('Detalhamento por Companhia', `Top ${compArr.length} companhias do período`);
      const rows=[['Companhia','Total','Lib.','Ag.','Não Loc.','T.Médio','SLA%'],...compArr.map(([n,v])=>{
        const avg=v.esp.length?Math.round(v.esp.reduce((a,b)=>a+b,0)/v.esp.length):null;
        const avgS=avg?(avg>=60?`${Math.floor(avg/60)}h${String(avg%60).padStart(2,'0')}m`:`${avg}m`):'—';
        const sP=v.esp.length?Math.round(v.esp.filter(x=>x<=120).length/v.esp.length*100):null;
        return [n.split('—')[0].trim().substring(0,18),v.total,v.lib,v.ag,v.nl,avgS,sP!==null?sP+'%':'—'];
      })];
      sTb.addTable(rows,{x:0.3,y:1.15,w:9.4,h:3.5,rowH:0.22,fontFace:'Segoe UI',fontSize:9,
        border:{type:'solid',color:t.border,pt:0.5},
        fill:{color:t.bg},color:t.txt,
        colW:[3.2,1.0,1.0,1.0,1.1,1.3,0.8],
        align:'center',valign:'middle',
        autoPage:false,
      });
    }

    // ── Slide 9: Tabela ULDs ───────────────────────────────────────
    if (cfg.secs.tabula && data.length) {
      spinMsg.textContent = 'Montando tabela de ULDs…';
      const chunk = data.slice(0, 30);
      const sTbU = addSlide('Registro de ULDs do Período', `${data.length} registros (exibindo ${chunk.length})`);
      const rowsU=[['#','ULD','Data','Hora','Companhia','Status','T.Espera','SLA'],...chunk.map((c,i)=>{
        const tx=tempoEspera(c);const slaS=tx?(tx.total>120?'Violado':tx.total>90?'Risco':'OK'):'—';
        return [i+1,c.uld||'—',fmtDate(c.data),c.hora||'—',(c.comp||'—').split('—')[0].trim().substring(0,16),c.status||'—',tx?tx.str:'—',slaS];
      })];
      sTbU.addTable(rowsU,{x:0.3,y:1.15,w:9.4,h:3.5,rowH:0.18,fontFace:'Segoe UI',fontSize:8,
        border:{type:'solid',color:t.border,pt:0.5},fill:{color:t.bg},color:t.txt,
        colW:[0.4,1.2,0.9,0.8,2.2,1.7,1.0,1.2],align:'center',valign:'middle',autoPage:false});
    }

    spinMsg.textContent = 'Salvando arquivo…';
    const fname = `Integracao_Cargas_Analise_${new Date().toISOString().slice(0,10)}.pptx`;
    await pptx.writeFile({ fileName: fname, compression: true });
    toast('✅ PowerPoint gerado com sucesso!');
    document.getElementById('modal-export-analise-overlay').classList.remove('open');
  } catch(err) {
    console.error(err);
    toast('⚠ Erro ao gerar PPTX: ' + err.message);
  } finally {
    btn.disabled = false;
    spin.style.display = 'none';
  }
}

function initApp() {
  document.addEventListener('keydown', e => { if(e.key==='Escape'){ closeModal(); closeModalUser(); closeModalPerfil(); closeImportModal(); closePrintModal(); document.getElementById('modal-export-analise-overlay')?.classList.remove('open'); } });
  const d=new Date();
  document.getElementById('data-hoje').textContent=d.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  updateSidebarDate();
  setInterval(tickEspera, 30000); // atualiza tempos de espera sem re-renderizar a tabela

  // ── Alerta countdown & refresh bar ──────────────────────────
  let _alertCountdown = 30;
  setInterval(() => {
    _alertCountdown--;
    if (_alertCountdown <= 0) _alertCountdown = 30;
    const cdEl = document.getElementById('alertas-countdown');
    if (cdEl) cdEl.textContent = _alertCountdown;
    const fill = document.getElementById('alertas-refresh-fill');
    if (fill) fill.style.width = Math.round((_alertCountdown / 30) * 100) + '%';
  }, 1000);
  renderAll();
  renderCompanhias();
  // Inicializa o indicador com horário atual
  const luEl = document.getElementById('last-update-time');
  if (luEl) luEl.textContent = new Date().toLocaleTimeString('pt-BR', {hour:'2-digit', minute:'2-digit', second:'2-digit'});
}
