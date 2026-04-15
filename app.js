// ===========================
// FSM — Application principale
// ===========================

let currentView = 'dashboard';
let sidebarOpen = true;
let notifOpen = false;
let activeFilter = 'all';
let editingId = null;

// ── Navigation ──────────────────────────────────
function showView(name) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

  const view = document.getElementById('view-' + name);
  if (view) view.classList.add('active');

  const navBtn = document.querySelector(`[data-view="${name}"]`);
  if (navBtn) navBtn.classList.add('active');

  const labels = {
    dashboard: 'Tableau de bord',
    emploi: 'Emploi du temps',
    seances: 'Gestion des Séances',
    salles: 'Salles & Ressources',
    enseignants: 'Enseignants',
    matieres: 'Matières',
    conflits: 'Détection de Conflits',
    rapports: 'Rapports & Statistiques'
  };
  document.getElementById('breadcrumb').textContent = labels[name] || name;
  currentView = name;

  // Render the view
  renderView(name);

  // Auto-close sidebar on mobile
  if (window.innerWidth < 700) {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('overlay').classList.remove('active');
  }
}

function renderView(name) {
  const renders = {
    dashboard: renderDashboard,
    emploi: renderEmploi,
    seances: renderSeances,
    salles: renderSalles,
    enseignants: renderEnseignants,
    matieres: renderMatieres,
    conflits: renderConflits,
    rapports: renderRapports
  };
  if (renders[name]) renders[name]();
}

// ── Sidebar ──────────────────────────────────
function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('overlay');
  const main = document.querySelector('.main-content');

  if (window.innerWidth < 700) {
    sidebar.classList.toggle('open');
    overlay.classList.toggle('active');
  } else {
    sidebar.classList.toggle('hidden');
    main.classList.toggle('expanded');
    sidebarOpen = !sidebarOpen;
  }
}

// ── Notifications ──────────────────────────────
function toggleNotifications() {
  const panel = document.getElementById('notifPanel');
  notifOpen = !notifOpen;
  panel.style.display = notifOpen ? 'block' : 'none';
}

function clearNotifications() {
  document.getElementById('notifBadge').textContent = '0';
  document.getElementById('notifBadge').style.display = 'none';
  document.querySelectorAll('.notif-item').forEach(n => n.classList.remove('unread'));
  document.getElementById('notifPanel').style.display = 'none';
  notifOpen = false;
}

// ── Dashboard ──────────────────────────────────
function renderDashboard() {
  const stats = getStats();
  const el = document.getElementById('dashboard-content');
  el.innerHTML = `
    <div class="stats-grid">
      <div class="stat-card green">
        <div class="stat-label">Séances planifiées</div>
        <div class="stat-value">${stats.totalSeances}</div>
        <div class="stat-sub">Ce semestre (S2)</div>
      </div>
      <div class="stat-card amber">
        <div class="stat-label">Enseignants actifs</div>
        <div class="stat-value">${ENSEIGNANTS.length}</div>
        <div class="stat-sub">${DEPARTEMENTS.length} départements</div>
      </div>
      <div class="stat-card blue">
        <div class="stat-label">Salles disponibles</div>
        <div class="stat-value">${stats.sallesDisponibles}/${SALLES.length}</div>
        <div class="stat-sub">Capacité totale: ${SALLES.reduce((a,s)=>a+s.capacite,0)}</div>
      </div>
      <div class="stat-card red">
        <div class="stat-label">Conflits détectés</div>
        <div class="stat-value">${CONFLITS.length}</div>
        <div class="stat-sub">${CONFLITS.filter(c=>c.severite==='haute').length} critiques</div>
      </div>
    </div>

    <div class="grid-2" style="margin-bottom:24px">
      <div class="card">
        <div class="card-title">
          Emploi du temps — Cette semaine
          <button class="btn-secondary" style="font-size:11px;padding:4px 10px" onclick="showView('emploi')">Voir complet →</button>
        </div>
        ${renderMiniTimetable()}
      </div>
      <div class="card">
        <div class="card-title">Charge enseignants</div>
        ${ENSEIGNANTS.map(e => `
          <div class="rapport-bar">
            <div class="rapport-label" style="font-size:11px">${e.nom.replace('Pr. ','').replace('Dr. ','').split(' ').slice(0,2).join(' ')}</div>
            <div class="rapport-bar-track"><div class="rapport-bar-fill" style="width:${Math.round(e.heures/e.max*100)}%;background:${e.heures/e.max>0.9?'var(--red)':e.heures/e.max>0.7?'var(--accent)':'var(--green)'}"></div></div>
            <div class="rapport-val">${e.heures}h</div>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">Conflits récents <span class="badge badge-red">${CONFLITS.length}</span></div>
        ${CONFLITS.map(c => `
          <div class="conflict-item" style="margin-bottom:8px;cursor:pointer" onclick="showView('conflits')">
            <div class="conflict-icon">${c.severite==='haute'?'⛔':'⚠️'}</div>
            <div>
              <div class="conflict-title">${c.type}</div>
              <div class="conflict-desc">${c.detail}</div>
            </div>
          </div>
        `).join('')}
      </div>
      <div class="card">
        <div class="card-title">Répartition par type de séance</div>
        ${renderTypeChart()}
        <div style="margin-top:16px">
          <div class="card-title" style="font-size:12px;margin-bottom:8px">Filières actives</div>
          ${FILIERES.map(f => `
            <div style="display:flex;align-items:center;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--border);font-size:12px">
              <span>${f.id} — ${f.nom.substring(0,30)}${f.nom.length>30?'...':''}</span>
              <span class="badge badge-gray">${f.etudiants} étu.</span>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;

  // Animate bars
  setTimeout(() => {
    document.querySelectorAll('.rapport-bar-fill').forEach(b => {
      const w = b.style.width;
      b.style.width = '0';
      setTimeout(() => b.style.width = w, 50);
    });
  }, 100);
}

function renderMiniTimetable() {
  const today = new Date().getDay();
  const todayIdx = today === 0 ? 5 : today - 1;

  const daySeances = SEANCES.filter(s => s.jour === Math.min(todayIdx, 5));
  if (daySeances.length === 0) return '<p style="color:var(--text3);font-size:12px">Aucune séance aujourd\'hui</p>';

  return daySeances.map(s => `
    <div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--border)">
      <div style="font-family:'IBM Plex Mono',monospace;font-size:11px;color:var(--text3);width:40px">${CRENEAUX[s.creneau]}</div>
      <div class="badge ${s.type==='cours'?'badge-amber':s.type==='td'?'badge-blue':'badge-green'}" style="font-size:10px;width:36px;justify-content:center">${s.type.toUpperCase()}</div>
      <div style="flex:1">
        <div style="font-size:12px;font-weight:500">${s.matiere}</div>
        <div style="font-size:11px;color:var(--text3)">${s.salle} — ${getEnseignantNom(s.enseignant)}</div>
      </div>
      ${s.conflit ? '<span style="color:var(--red);font-size:14px" title="Conflit">⚠</span>' : ''}
    </div>
  `).join('');
}

function renderTypeChart() {
  const types = { cours: 0, td: 0, tp: 0 };
  SEANCES.forEach(s => types[s.type]++);
  const total = SEANCES.length;
  const colors = { cours: 'var(--accent)', td: 'var(--blue)', tp: 'var(--green)' };
  const labels = { cours: 'Cours magistraux', td: 'Travaux dirigés', tp: 'Travaux pratiques' };

  return Object.entries(types).map(([t, count]) => `
    <div class="rapport-bar" style="margin-bottom:6px">
      <div class="rapport-label">${labels[t]}</div>
      <div class="rapport-bar-track">
        <div class="rapport-bar-fill" style="width:${Math.round(count/total*100)}%;background:${colors[t]}"></div>
      </div>
      <div class="rapport-val">${count}</div>
    </div>
  `).join('');
}

// ── Emploi du Temps ──────────────────────────────────
function renderEmploi() {
  const el = document.getElementById('emploi-content');
  const filieresOpts = ['Toutes les filières', ...FILIERES.map(f => f.id)];

  el.innerHTML = `
    <div class="timetable-container">
      <div class="timetable-header">
        <div>
          <div class="section-title" style="border:none;margin:0;padding:0;font-size:16px">Emploi du Temps — S2 2024/2025</div>
          <div style="font-size:11px;color:var(--text3);margin-top:2px">Cliquer sur une séance pour les détails</div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <select class="form-select" style="width:180px;font-size:12px;padding:6px 10px" id="filiere-filter" onchange="filterEmploi()">
            ${filieresOpts.map(f => `<option value="${f}">${f}</option>`).join('')}
          </select>
          <select class="form-select" style="width:140px;font-size:12px;padding:6px 10px" id="ens-filter" onchange="filterEmploi()">
            <option value="">Tous les ens.</option>
            ${ENSEIGNANTS.map(e => `<option value="${e.id}">${e.nom.split(' ').slice(-1)[0]}</option>`).join('')}
          </select>
          <button class="btn-primary" onclick="openModal('addSeance')" style="font-size:12px;padding:6px 12px">+ Ajouter</button>
        </div>
      </div>
      <div class="timetable-grid" id="timetable-grid">
        ${renderTimetableGrid()}
      </div>
    </div>

    <div style="display:flex;gap:16px;margin-top:16px;flex-wrap:wrap">
      <div style="display:flex;align-items:center;gap:6px;font-size:12px;color:var(--text2)">
        <div style="width:24px;height:12px;border-radius:3px;background:var(--accent-bg);border:1px solid rgba(200,169,110,0.4)"></div> Cours
      </div>
      <div style="display:flex;align-items:center;gap:6px;font-size:12px;color:var(--text2)">
        <div style="width:24px;height:12px;border-radius:3px;background:var(--blue-bg);border:1px solid rgba(90,158,224,0.4)"></div> TD
      </div>
      <div style="display:flex;align-items:center;gap:6px;font-size:12px;color:var(--text2)">
        <div style="width:24px;height:12px;border-radius:3px;background:var(--green-bg);border:1px solid rgba(92,184,122,0.4)"></div> TP
      </div>
      <div style="display:flex;align-items:center;gap:6px;font-size:12px;color:var(--text2)">
        <div style="width:24px;height:12px;border-radius:3px;background:var(--red-bg);border:1px solid rgba(224,90,90,0.4)"></div> Conflit
      </div>
    </div>
  `;
}

function renderTimetableGrid(filiere = 'Toutes les filières', ensId = '') {
  let filtered = [...SEANCES];
  if (filiere && filiere !== 'Toutes les filières') filtered = filtered.filter(s => s.filiere === filiere);
  if (ensId) filtered = filtered.filter(s => s.enseignant == ensId);

  // Build grid
  let html = '';

  // Header row
  html += '<div class="tt-header-cell">Heure</div>';
  JOURS.forEach(j => html += `<div class="tt-header-cell">${j}</div>`);

  // Data rows
  CRENEAUX.forEach((heure, ci) => {
    html += `<div class="tt-time-cell">${heure}</div>`;
    JOURS.forEach((_, ji) => {
      const seance = filtered.find(s => s.jour === ji && s.creneau === ci);
      html += `<div class="tt-cell">`;
      if (seance) {
        const cls = seance.conflit ? 'conflit' : seance.type;
        html += `
          <div class="seance-block ${cls}" onclick='showSeanceDetail(${seance.id})' title="${seance.matiere}">
            <div class="seance-title">${seance.matiere}</div>
            <div class="seance-info">${seance.salle} · ${seance.type.toUpperCase()}</div>
            <div class="seance-info">${getEnseignantNom(seance.enseignant).split(' ').slice(-1)[0]}</div>
            ${seance.conflit ? '<div style="font-size:9px;margin-top:2px">⚠ CONFLIT</div>' : ''}
          </div>`;
      }
      html += `</div>`;
    });
  });

  return html;
}

function filterEmploi() {
  const filiere = document.getElementById('filiere-filter').value;
  const ensId = document.getElementById('ens-filter').value;
  document.getElementById('timetable-grid').innerHTML = renderTimetableGrid(filiere, ensId);
}

// ── Séances ──────────────────────────────────
function renderSeances() {
  const el = document.getElementById('seances-content');
  el.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px">
      <div class="section-title" style="margin:0;padding:0;border:none">Liste des Séances</div>
      <button class="btn-primary" onclick="openModal('addSeance')">+ Nouvelle séance</button>
    </div>

    <div class="search-bar">
      <input type="text" class="search-input" placeholder="Rechercher une séance..." oninput="filterSeancesTable(this.value)" id="seance-search">
      <select class="form-select" style="width:130px;font-size:12px" onchange="filterSeancesByType(this.value)">
        <option value="">Tous types</option>
        <option value="cours">Cours</option>
        <option value="td">TD</option>
        <option value="tp">TP</option>
      </select>
    </div>

    <div class="card" style="padding:0;overflow:hidden">
      <table class="data-table" id="seances-table">
        <thead>
          <tr>
            <th>Matière</th>
            <th>Type</th>
            <th>Enseignant</th>
            <th>Salle</th>
            <th>Filière</th>
            <th>Horaire</th>
            <th>Statut</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${SEANCES.map(s => `
            <tr>
              <td><strong>${s.matiere}</strong></td>
              <td><span class="badge ${s.type==='cours'?'badge-amber':s.type==='td'?'badge-blue':'badge-green'}">${s.type.toUpperCase()}</span></td>
              <td>${getEnseignantNom(s.enseignant)}</td>
              <td><span style="font-family:'IBM Plex Mono',monospace;font-size:12px">${s.salle}</span></td>
              <td>${s.filiere}${s.groupe?' / '+s.groupe:''}</td>
              <td style="font-size:12px;color:var(--text2)">${JOURS[s.jour]} ${CRENEAUX[s.creneau]}</td>
              <td>${s.conflit ? '<span class="badge badge-red">⚠ Conflit</span>' : '<span class="badge badge-green">OK</span>'}</td>
              <td>
                <div style="display:flex;gap:6px">
                  <button class="btn-secondary" style="font-size:11px;padding:4px 8px" onclick="editSeance(${s.id})">Modifier</button>
                  <button class="btn-danger" onclick="deleteSeance(${s.id})">Sup.</button>
                </div>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

function filterSeancesTable(q) {
  const rows = document.querySelectorAll('#seances-table tbody tr');
  rows.forEach(row => {
    row.style.display = row.textContent.toLowerCase().includes(q.toLowerCase()) ? '' : 'none';
  });
}

function filterSeancesByType(type) {
  const rows = document.querySelectorAll('#seances-table tbody tr');
  rows.forEach(row => {
    if (!type) { row.style.display = ''; return; }
    row.style.display = row.textContent.includes(type.toUpperCase()) ? '' : 'none';
  });
}

// ── Salles ──────────────────────────────────
function renderSalles() {
  const el = document.getElementById('salles-content');
  el.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px">
      <div class="section-title" style="margin:0;padding:0;border:none">Salles & Ressources</div>
      <button class="btn-primary" onclick="openModal('addSalle')">+ Ajouter une salle</button>
    </div>

    <div class="filter-tabs">
      <button class="filter-tab active" onclick="filterSalles('all', this)">Toutes (${SALLES.length})</button>
      <button class="filter-tab" onclick="filterSalles('Amphithéâtre', this)">Amphithéâtres</button>
      <button class="filter-tab" onclick="filterSalles('Salle TD', this)">Salles TD</button>
      <button class="filter-tab" onclick="filterSalles('Labo Info', this)">Labos Info</button>
      <button class="filter-tab" onclick="filterSalles('Laboratoire', this)">Laboratoires</button>
    </div>

    <div class="salle-grid" id="salles-grid">
      ${renderSalleCards()}
    </div>
  `;
}

function renderSalleCards(type = 'all') {
  let salles = type === 'all' ? SALLES : SALLES.filter(s => s.type === type);
  return salles.map(s => `
    <div class="salle-card ${s.statut === 'disponible' ? 'available' : s.statut === 'occupee' ? 'occupied' : 'partial'}"
         onclick="showSalleDetail('${s.id}')">
      <div style="display:flex;align-items:flex-start;justify-content:space-between">
        <div>
          <div class="salle-name">${s.nom}</div>
          <div class="salle-type">${s.type}</div>
        </div>
        <span class="badge ${s.statut==='disponible'?'badge-green':s.statut==='occupee'?'badge-red':'badge-amber'}">
          ${s.statut==='disponible'?'Libre':s.statut==='occupee'?'Occupée':'Partiel'}
        </span>
      </div>
      <div style="font-size:11px;color:var(--text3);margin-top:8px">
        ${s.equipements.join(' · ')}
      </div>
      <div class="salle-cap">
        <span>👥 ${s.capacite} places</span>
        <span>Bât. ${s.batiment}</span>
      </div>
      <div class="progress-bar">
        <div class="progress-fill" style="width:${s.statut==='disponible'?0:s.statut==='occupee'?100:50}%;
             background:${s.statut==='disponible'?'var(--green)':s.statut==='occupee'?'var(--red)':'var(--accent)'}"></div>
      </div>
    </div>
  `).join('');
}

function filterSalles(type, btn) {
  document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('salles-grid').innerHTML = renderSalleCards(type);
}

// ── Enseignants ──────────────────────────────────
function renderEnseignants() {
  const el = document.getElementById('enseignants-content');
  el.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px">
      <div class="section-title" style="margin:0;padding:0;border:none">Corps Enseignant</div>
      <button class="btn-primary" onclick="openModal('addEnseignant')">+ Ajouter</button>
    </div>

    <div class="search-bar">
      <input type="text" class="search-input" placeholder="Rechercher un enseignant..." oninput="filterEnseignants(this.value)">
      <select class="form-select" style="width:160px;font-size:12px" onchange="filterEnsignantsByDept(this.value)">
        <option value="">Tous les dép.</option>
        ${DEPARTEMENTS.map(d => `<option value="${d}">${d}</option>`).join('')}
      </select>
    </div>

    <div id="ens-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:14px">
      ${ENSEIGNANTS.map(e => renderEnseignantCard(e)).join('')}
    </div>
  `;
}

function renderEnseignantCard(e) {
  const pct = Math.round(e.heures / e.max * 100);
  return `
    <div class="enseignant-card" onclick="showEnseignantDetail(${e.id})">
      <div class="ens-avatar" style="background:${e.couleur}22;border-color:${e.couleur};color:${e.couleur}">${e.initiales}</div>
      <div style="flex:1">
        <div class="ens-name">${e.nom}</div>
        <div class="ens-dept">${e.dept} · ${e.grade}</div>
        <div class="ens-load">${e.heures}h / ${e.max}h — ${e.specialite}</div>
        <div class="progress-bar" style="margin-top:6px">
          <div class="progress-fill" style="width:${pct}%;background:${pct>90?'var(--red)':pct>70?'var(--accent)':'var(--green)'}"></div>
        </div>
      </div>
    </div>
  `;
}

function filterEnseignants(q) {
  const grid = document.getElementById('ens-grid');
  const filtered = ENSEIGNANTS.filter(e =>
    e.nom.toLowerCase().includes(q.toLowerCase()) ||
    e.dept.toLowerCase().includes(q.toLowerCase()) ||
    e.specialite.toLowerCase().includes(q.toLowerCase())
  );
  grid.innerHTML = filtered.map(e => renderEnseignantCard(e)).join('');
}

function filterEnsignantsByDept(dept) {
  const grid = document.getElementById('ens-grid');
  const filtered = dept ? ENSEIGNANTS.filter(e => e.dept === dept) : ENSEIGNANTS;
  grid.innerHTML = filtered.map(e => renderEnseignantCard(e)).join('');
}

// ── Matières ──────────────────────────────────
function renderMatieres() {
  const el = document.getElementById('matieres-content');
  el.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px">
      <div class="section-title" style="margin:0;padding:0;border:none">Matières enseignées</div>
      <button class="btn-primary" onclick="openModal('addMatiere')">+ Ajouter</button>
    </div>

    <div class="filter-tabs">
      <button class="filter-tab active" onclick="filterMatieres('all', this)">Toutes</button>
      ${DEPARTEMENTS.map(d => `<button class="filter-tab" onclick="filterMatieres('${d}', this)">${d}</button>`).join('')}
    </div>

    <div class="card" style="padding:0;overflow:hidden" id="matieres-container">
      <table class="data-table">
        <thead>
          <tr>
            <th>Code</th><th>Matière</th><th>Département</th>
            <th>Semestre</th><th>Crédits</th>
            <th>CM</th><th>TD</th><th>TP</th><th>Actions</th>
          </tr>
        </thead>
        <tbody id="matieres-tbody">
          ${renderMatieresRows()}
        </tbody>
      </table>
    </div>
  `;
}

function renderMatieresRows(dept = 'all') {
  const list = dept === 'all' ? MATIERES : MATIERES.filter(m => m.dept === dept);
  return list.map(m => `
    <tr>
      <td><span style="font-family:'IBM Plex Mono',monospace;font-size:12px;color:var(--accent)">${m.code}</span></td>
      <td><strong>${m.nom}</strong></td>
      <td><span class="badge badge-gray">${m.dept}</span></td>
      <td><span class="badge ${m.semestre==='S1'?'badge-blue':'badge-purple'}">${m.semestre}</span></td>
      <td style="font-family:'IBM Plex Mono',monospace;text-align:center">${m.credits}</td>
      <td style="text-align:center">${m.cm}h</td>
      <td style="text-align:center">${m.td}h</td>
      <td style="text-align:center">${m.tp}h</td>
      <td>
        <div style="display:flex;gap:6px">
          <button class="btn-secondary" style="font-size:11px;padding:4px 8px">Modifier</button>
          <button class="btn-danger">Sup.</button>
        </div>
      </td>
    </tr>
  `).join('');
}

function filterMatieres(dept, btn) {
  document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('matieres-tbody').innerHTML = renderMatieresRows(dept);
}

// ── Conflits ──────────────────────────────────
function renderConflits() {
  const el = document.getElementById('conflits-content');
  el.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px">
      <div class="section-title" style="margin:0;padding:0;border:none">Détection de Conflits</div>
      <button class="btn-primary" onclick="detectConflits()">🔍 Analyser</button>
    </div>

    <div class="stats-grid" style="grid-template-columns:repeat(3,1fr);margin-bottom:24px">
      <div class="stat-card red">
        <div class="stat-label">Conflits critiques</div>
        <div class="stat-value">${CONFLITS.filter(c=>c.severite==='haute').length}</div>
        <div class="stat-sub">Nécessite action immédiate</div>
      </div>
      <div class="stat-card amber">
        <div class="stat-label">Conflits moyens</div>
        <div class="stat-value">${CONFLITS.filter(c=>c.severite==='moyenne').length}</div>
        <div class="stat-sub">À traiter rapidement</div>
      </div>
      <div class="stat-card green">
        <div class="stat-label">Séances sans conflit</div>
        <div class="stat-value">${SEANCES.filter(s=>!s.conflit).length}</div>
        <div class="stat-sub">Sur ${SEANCES.length} au total</div>
      </div>
    </div>

    <div class="grid-2">
      <div>
        <div class="section-title">Conflits détectés</div>
        ${CONFLITS.map(c => `
          <div class="conflict-item" style="cursor:pointer" onclick="showConflitDetail(${c.id})">
            <div class="conflict-icon">${c.severite==='haute'?'⛔':'⚠️'}</div>
            <div style="flex:1">
              <div class="conflict-title">${c.type}</div>
              <div class="conflict-desc">${c.detail}</div>
              <div style="margin-top:8px;display:flex;gap:8px">
                <span class="badge ${c.severite==='haute'?'badge-red':'badge-amber'}">${c.severite}</span>
                <button class="btn-secondary" style="font-size:11px;padding:3px 8px" onclick="event.stopPropagation();resolveConflit(${c.id})">Résoudre</button>
              </div>
            </div>
          </div>
        `).join('')}
      </div>

      <div>
        <div class="section-title">Carte de chaleur — Occupation salles</div>
        <div class="card">
          ${renderHeatmap()}
        </div>

        <div style="margin-top:16px">
          <div class="section-title">Règles de validation</div>
          <div class="card">
            ${[
              { rule: 'Pas de double réservation de salle', ok: false },
              { rule: 'Pas de double créneau pour un enseignant', ok: false },
              { rule: 'Capacité salle ≥ effectif groupe', ok: true },
              { rule: 'Respect volume horaire max par enseignant', ok: false },
              { rule: 'Pas de séance le vendredi après 16h00', ok: true },
              { rule: 'TP uniquement en labo ou salle équipée', ok: true },
            ].map(r => `
              <div style="display:flex;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid var(--border);font-size:12px">
                <span style="color:${r.ok?'var(--green)':'var(--red)'};font-size:16px">${r.ok?'✓':'✗'}</span>
                <span style="color:${r.ok?'var(--text)':'var(--red)'}">${r.rule}</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderHeatmap() {
  let html = '<div class="heatmap">';
  // header
  html += '<div style="font-size:10px;color:var(--text3)">Heure</div>';
  JOURS.forEach(j => html += `<div style="font-size:10px;color:var(--text3);text-align:center">${j.substring(0,3)}</div>`);

  CRENEAUX.forEach((h, ci) => {
    html += `<div class="heatmap-cell heat-0" style="font-size:10px;justify-content:flex-end;padding-right:4px">${h}</div>`;
    JOURS.forEach((_, ji) => {
      const count = SEANCES.filter(s => s.jour === ji && s.creneau === ci).length;
      const heat = count === 0 ? 0 : count === 1 ? 2 : count === 2 ? 3 : 4;
      html += `<div class="heatmap-cell heat-${heat}" title="${count} séance(s)">${count > 0 ? count : ''}</div>`;
    });
  });
  html += '</div>';
  return html;
}

// ── Rapports ──────────────────────────────────
function renderRapports() {
  const el = document.getElementById('rapports-content');
  const totalH = ENSEIGNANTS.reduce((a, e) => a + e.heures, 0);
  const totalMax = ENSEIGNANTS.reduce((a, e) => a + e.max, 0);

  el.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px">
      <div class="section-title" style="margin:0;padding:0;border:none">Rapports & Statistiques</div>
      <div style="display:flex;gap:8px">
        <button class="btn-secondary" onclick="exportPDF()">📄 Export PDF</button>
        <button class="btn-secondary" onclick="exportExcel()">📊 Export Excel</button>
      </div>
    </div>

    <div class="stats-grid" style="margin-bottom:24px">
      <div class="stat-card green">
        <div class="stat-label">Taux remplissage</div>
        <div class="stat-value">${Math.round(totalH/totalMax*100)}%</div>
        <div class="stat-sub">Charge vs capacité</div>
      </div>
      <div class="stat-card blue">
        <div class="stat-label">Heures planifiées</div>
        <div class="stat-value">${totalH}</div>
        <div class="stat-sub">/ ${totalMax}h max total</div>
      </div>
      <div class="stat-card amber">
        <div class="stat-label">Taux occupation</div>
        <div class="stat-value">${Math.round(SEANCES.length/(JOURS.length*CRENEAUX.length)*100)}%</div>
        <div class="stat-sub">Créneaux utilisés</div>
      </div>
      <div class="stat-card purple" style="--purple-before:var(--purple)">
        <div class="stat-label">Séances / Semaine</div>
        <div class="stat-value">${SEANCES.length}</div>
        <div class="stat-sub">Semaine type</div>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">Répartition par département</div>
        ${DEPARTEMENTS.map(dept => {
          const count = SEANCES.filter(s => {
            const m = MATIERES.find(m => m.nom === s.matiere);
            return m && m.dept === dept;
          }).length;
          return `
            <div class="rapport-bar">
              <div class="rapport-label">${dept}</div>
              <div class="rapport-bar-track">
                <div class="rapport-bar-fill" style="width:${Math.round(count/SEANCES.length*100)}%"></div>
              </div>
              <div class="rapport-val">${count}</div>
            </div>`;
        }).join('')}
      </div>

      <div class="card">
        <div class="card-title">Charge par enseignant</div>
        ${ENSEIGNANTS.map(e => `
          <div class="rapport-bar">
            <div class="rapport-label" style="font-size:11px">${e.nom.replace('Pr. ','').replace('Dr. ','')}</div>
            <div class="rapport-bar-track">
              <div class="rapport-bar-fill" style="width:${Math.round(e.heures/e.max*100)}%;
                background:${e.heures/e.max>0.9?'var(--red)':e.heures/e.max>0.7?'var(--accent)':'var(--green)'}"></div>
            </div>
            <div class="rapport-val">${e.heures}h</div>
          </div>
        `).join('')}
      </div>
    </div>

    <div style="margin-top:20px" class="card">
      <div class="card-title">Résumé par filière</div>
      <table class="data-table">
        <thead>
          <tr><th>Filière</th><th>Étudiants</th><th>Séances / sem.</th><th>Salles requises</th><th>Statut</th></tr>
        </thead>
        <tbody>
          ${FILIERES.map(f => {
            const nb = SEANCES.filter(s => s.filiere === f.id).length;
            return `
              <tr>
                <td><strong>${f.id}</strong> — ${f.nom.substring(0,30)}</td>
                <td style="font-family:'IBM Plex Mono',monospace">${f.etudiants}</td>
                <td style="font-family:'IBM Plex Mono',monospace">${nb}</td>
                <td style="font-family:'IBM Plex Mono',monospace">${Math.max(1, Math.ceil(nb/5))}</td>
                <td><span class="badge ${nb>0?'badge-green':'badge-gray'}">${nb>0?'Planifiée':'Non planifiée'}</span></td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;
}

// ── Modals ──────────────────────────────────
function openModal(type) {
  const overlay = document.getElementById('modal-overlay');
  const content = document.getElementById('modal-content');
  overlay.classList.add('active');

  if (type === 'addSeance' || type === 'editSeance') {
    content.innerHTML = `
      <div class="modal-title">${editingId ? 'Modifier la séance' : 'Nouvelle séance'}</div>
      <div class="modal-sub">Planifier une séance d'enseignement</div>

      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Matière</label>
          <select class="form-select" id="f-matiere">
            ${MATIERES.map(m => `<option value="${m.nom}">${m.nom}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Type</label>
          <select class="form-select" id="f-type">
            <option value="cours">Cours magistral</option>
            <option value="td">Travaux dirigés (TD)</option>
            <option value="tp">Travaux pratiques (TP)</option>
          </select>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Enseignant</label>
          <select class="form-select" id="f-enseignant">
            ${ENSEIGNANTS.map(e => `<option value="${e.id}">${e.nom}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Salle</label>
          <select class="form-select" id="f-salle">
            ${SALLES.map(s => `<option value="${s.id}">${s.nom} (${s.capacite}pl.)</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Filière</label>
          <select class="form-select" id="f-filiere">
            ${FILIERES.map(f => `<option value="${f.id}">${f.id}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Groupe (TD/TP)</label>
          <select class="form-select" id="f-groupe">
            <option value="">— Tous —</option>
            <option value="G1">Groupe 1</option>
            <option value="G2">Groupe 2</option>
            <option value="G3">Groupe 3</option>
            <option value="G4">Groupe 4</option>
          </select>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Jour</label>
          <select class="form-select" id="f-jour">
            ${JOURS.map((j,i) => `<option value="${i}">${j}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Créneau</label>
          <select class="form-select" id="f-creneau">
            ${CRENEAUX.map((c,i) => `<option value="${i}">${c} – ${parseInt(c)+2}:00</option>`).join('')}
          </select>
        </div>
      </div>

      <div id="conflict-check" style="margin-top:8px"></div>

      <div class="modal-actions">
        <button class="btn-secondary" onclick="closeModal()">Annuler</button>
        <button class="btn-primary" onclick="saveSeance()">
          ${editingId ? 'Enregistrer' : 'Planifier la séance'}
        </button>
      </div>
    `;

    // Live conflict detection
    ['f-salle','f-jour','f-creneau','f-enseignant'].forEach(id => {
      document.getElementById(id).addEventListener('change', checkConflictLive);
    });

  } else if (type === 'addSalle') {
    content.innerHTML = `
      <div class="modal-title">Ajouter une salle</div>
      <div class="modal-sub">Enregistrer une nouvelle salle ou ressource</div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Identifiant</label>
          <input type="text" class="form-input" id="f-salle-id" placeholder="Ex: E5">
        </div>
        <div class="form-group">
          <label class="form-label">Nom</label>
          <input type="text" class="form-input" id="f-salle-nom" placeholder="Ex: Salle E5">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Type</label>
          <select class="form-select" id="f-salle-type">
            <option>Amphithéâtre</option><option>Salle TD</option>
            <option>Labo Info</option><option>Laboratoire</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Capacité</label>
          <input type="number" class="form-input" id="f-salle-cap" placeholder="40" min="1">
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Équipements (séparés par virgule)</label>
        <input type="text" class="form-input" id="f-salle-equip" placeholder="Vidéoprojecteur, Tableau, PC">
      </div>
      <div class="modal-actions">
        <button class="btn-secondary" onclick="closeModal()">Annuler</button>
        <button class="btn-primary" onclick="saveSalle()">Ajouter la salle</button>
      </div>
    `;

  } else if (type === 'addEnseignant') {
    content.innerHTML = `
      <div class="modal-title">Ajouter un enseignant</div>
      <div class="modal-sub">Enregistrer un nouveau membre du corps enseignant</div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Nom complet</label>
          <input type="text" class="form-input" id="f-ens-nom" placeholder="Pr. Nom Prénom">
        </div>
        <div class="form-group">
          <label class="form-label">Grade</label>
          <select class="form-select" id="f-ens-grade">
            <option value="PES">PES — Professeur de l'Enseignement Supérieur</option>
            <option value="PH">PH — Professeur Habilité</option>
            <option value="PA">PA — Professeur Assistant</option>
          </select>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Département</label>
          <select class="form-select" id="f-ens-dept">
            ${DEPARTEMENTS.map(d => `<option>${d}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Spécialité</label>
          <input type="text" class="form-input" id="f-ens-spec" placeholder="Ex: Analyse fonctionnelle">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Email</label>
          <input type="email" class="form-input" id="f-ens-email" placeholder="prenom.nom@usmba.ac.ma">
        </div>
        <div class="form-group">
          <label class="form-label">Volume horaire max / semaine</label>
          <input type="number" class="form-input" id="f-ens-max" value="18" min="1" max="30">
        </div>
      </div>
      <div class="modal-actions">
        <button class="btn-secondary" onclick="closeModal()">Annuler</button>
        <button class="btn-primary" onclick="saveEnseignant()">Ajouter l'enseignant</button>
      </div>
    `;

  } else if (type === 'addMatiere') {
    content.innerHTML = `
      <div class="modal-title">Ajouter une matière</div>
      <div class="modal-sub">Enregistrer une nouvelle unité d'enseignement</div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Code UE</label>
          <input type="text" class="form-input" id="f-mat-code" placeholder="Ex: MAT301">
        </div>
        <div class="form-group">
          <label class="form-label">Intitulé</label>
          <input type="text" class="form-input" id="f-mat-nom" placeholder="Nom de la matière">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Département</label>
          <select class="form-select" id="f-mat-dept">
            ${DEPARTEMENTS.map(d => `<option>${d}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Semestre</label>
          <select class="form-select" id="f-mat-sem">
            <option value="S1">S1</option><option value="S2">S2</option>
            <option value="S3">S3</option><option value="S4">S4</option>
            <option value="S5">S5</option><option value="S6">S6</option>
          </select>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Crédits</label>
          <input type="number" class="form-input" id="f-mat-credits" value="4" min="1" max="10">
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">
          <div class="form-group">
            <label class="form-label">CM (h)</label>
            <input type="number" class="form-input" id="f-mat-cm" value="2" min="0">
          </div>
          <div class="form-group">
            <label class="form-label">TD (h)</label>
            <input type="number" class="form-input" id="f-mat-td" value="2" min="0">
          </div>
          <div class="form-group">
            <label class="form-label">TP (h)</label>
            <input type="number" class="form-input" id="f-mat-tp" value="0" min="0">
          </div>
        </div>
      </div>
      <div class="modal-actions">
        <button class="btn-secondary" onclick="closeModal()">Annuler</button>
        <button class="btn-primary" onclick="saveMatiere()">Enregistrer</button>
      </div>
    `;
  }
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('active');
  editingId = null;
}

// ── CRUD Operations ──────────────────────────────────
function saveSeance() {
  const matiere   = document.getElementById('f-matiere').value;
  const type      = document.getElementById('f-type').value;
  const enseignant= parseInt(document.getElementById('f-enseignant').value);
  const salle     = document.getElementById('f-salle').value;
  const filiere   = document.getElementById('f-filiere').value;
  const groupe    = document.getElementById('f-groupe').value || null;
  const jour      = parseInt(document.getElementById('f-jour').value);
  const creneau   = parseInt(document.getElementById('f-creneau').value);

  // Check for conflict
  const conflictSalle = SEANCES.find(s => s.salle === salle && s.jour === jour && s.creneau === creneau && s.id !== editingId);
  const conflictEns   = SEANCES.find(s => s.enseignant === enseignant && s.jour === jour && s.creneau === creneau && s.id !== editingId);
  const hasConflict   = !!(conflictSalle || conflictEns);

  if (editingId) {
    const idx = SEANCES.findIndex(s => s.id === editingId);
    if (idx !== -1) SEANCES[idx] = { id: editingId, matiere, type, enseignant, salle, filiere, groupe, jour, creneau, conflit: hasConflict };
  } else {
    const newId = Math.max(...SEANCES.map(s => s.id), 0) + 1;
    SEANCES.push({ id: newId, matiere, type, enseignant, salle, filiere, groupe, jour, creneau, conflit: hasConflict });
    if (hasConflict) {
      CONFLITS.push({
        id: CONFLITS.length + 1,
        type: conflictSalle ? 'Salle double réservée' : 'Enseignant en double',
        detail: conflictSalle ? `Salle ${salle} — ${JOURS[jour]} ${CRENEAUX[creneau]}` : `${getEnseignantNom(enseignant)} — ${JOURS[jour]} ${CRENEAUX[creneau]}`,
        seances: [newId],
        severite: 'haute'
      });
      showToast('⚠ Conflit détecté et enregistré', 'warning');
    } else {
      showToast('✅ Séance planifiée avec succès', 'success');
    }
  }

  closeModal();
  renderView(currentView);

  // Update badge
  const conflitsCount = CONFLITS.length;
  const badge = document.getElementById('notifBadge');
  badge.textContent = conflitsCount;
  badge.style.display = conflitsCount > 0 ? 'flex' : 'none';
}

function checkConflictLive() {
  const salle   = document.getElementById('f-salle').value;
  const jour    = parseInt(document.getElementById('f-jour').value);
  const creneau = parseInt(document.getElementById('f-creneau').value);
  const ensId   = parseInt(document.getElementById('f-enseignant').value);
  const el      = document.getElementById('conflict-check');

  const cs = SEANCES.find(s => s.salle === salle && s.jour === jour && s.creneau === creneau);
  const ce = SEANCES.find(s => s.enseignant === ensId && s.jour === jour && s.creneau === creneau);

  if (cs) {
    el.innerHTML = `<div style="padding:10px;background:var(--red-bg);border:1px solid rgba(224,90,90,0.3);border-radius:6px;font-size:12px;color:var(--red)">⛔ Conflit: Salle ${salle} déjà réservée — <strong>${cs.matiere}</strong></div>`;
  } else if (ce) {
    el.innerHTML = `<div style="padding:10px;background:var(--red-bg);border:1px solid rgba(224,90,90,0.3);border-radius:6px;font-size:12px;color:var(--red)">⛔ Conflit: ${getEnseignantNom(ensId)} a déjà une séance — <strong>${ce.matiere}</strong></div>`;
  } else {
    el.innerHTML = `<div style="padding:10px;background:var(--green-bg);border:1px solid rgba(92,184,122,0.3);border-radius:6px;font-size:12px;color:var(--green)">✓ Aucun conflit détecté pour ce créneau</div>`;
  }
}

function editSeance(id) {
  editingId = id;
  openModal('editSeance');
  const s = SEANCES.find(x => x.id === id);
  if (!s) return;
  setTimeout(() => {
    document.getElementById('f-matiere').value   = s.matiere;
    document.getElementById('f-type').value      = s.type;
    document.getElementById('f-enseignant').value = s.enseignant;
    document.getElementById('f-salle').value      = s.salle;
    document.getElementById('f-filiere').value    = s.filiere;
    document.getElementById('f-groupe').value     = s.groupe || '';
    document.getElementById('f-jour').value       = s.jour;
    document.getElementById('f-creneau').value    = s.creneau;
  }, 50);
}

function deleteSeance(id) {
  if (!confirm('Supprimer cette séance ?')) return;
  const idx = SEANCES.findIndex(s => s.id === id);
  if (idx !== -1) SEANCES.splice(idx, 1);
  renderView(currentView);
  showToast('Séance supprimée', 'info');
}

function saveSalle() {
  const id       = document.getElementById('f-salle-id').value.trim();
  const nom      = document.getElementById('f-salle-nom').value.trim();
  const type     = document.getElementById('f-salle-type').value;
  const capacite = parseInt(document.getElementById('f-salle-cap').value) || 40;
  const equips   = document.getElementById('f-salle-equip').value.split(',').map(e => e.trim()).filter(Boolean);

  if (!id || !nom) { alert('Remplir tous les champs requis'); return; }
  SALLES.push({ id, nom, type, capacite, equipements: equips, batiment: id[0].toUpperCase(), statut: 'disponible' });
  closeModal();
  renderView(currentView);
  showToast('✅ Salle ajoutée', 'success');
}

function saveEnseignant() {
  const nom   = document.getElementById('f-ens-nom').value.trim();
  const grade = document.getElementById('f-ens-grade').value;
  const dept  = document.getElementById('f-ens-dept').value;
  const spec  = document.getElementById('f-ens-spec').value.trim();
  const email = document.getElementById('f-ens-email').value.trim();
  const max   = parseInt(document.getElementById('f-ens-max').value) || 18;

  if (!nom) { alert('Remplir le nom'); return; }
  const initiales = nom.split(' ').filter(w => /^[A-ZÀ-Ü]/.test(w)).slice(-2).map(w => w[0]).join('');
  ENSEIGNANTS.push({ id: ENSEIGNANTS.length + 1, nom, dept, grade, specialite: spec, heures: 0, max, email, tel: '', initiales, couleur: '#c8a96e' });
  closeModal();
  renderView(currentView);
  showToast('✅ Enseignant ajouté', 'success');
}

function saveMatiere() {
  const code    = document.getElementById('f-mat-code').value.trim();
  const nom     = document.getElementById('f-mat-nom').value.trim();
  const dept    = document.getElementById('f-mat-dept').value;
  const semestre= document.getElementById('f-mat-sem').value;
  const credits = parseInt(document.getElementById('f-mat-credits').value) || 4;
  const cm      = parseInt(document.getElementById('f-mat-cm').value) || 0;
  const td      = parseInt(document.getElementById('f-mat-td').value) || 0;
  const tp      = parseInt(document.getElementById('f-mat-tp').value) || 0;

  if (!code || !nom) { alert('Remplir code et nom'); return; }
  MATIERES.push({ id: 'M' + (MATIERES.length + 1), code, nom, dept, semestre, credits, cm, td, tp, type: 'obligatoire' });
  closeModal();
  renderView(currentView);
  showToast('✅ Matière ajoutée', 'success');
}

// ── Detail Views ──────────────────────────────────
function showSeanceDetail(id) {
  const s = SEANCES.find(x => x.id === id);
  if (!s) return;
  const e = ENSEIGNANTS.find(x => x.id === s.enseignant);
  const content = document.getElementById('modal-content');
  document.getElementById('modal-overlay').classList.add('active');
  content.innerHTML = `
    <div class="modal-title">${s.matiere}</div>
    <div class="modal-sub">${JOURS[s.jour]} — ${CRENEAUX[s.creneau]} à ${parseInt(CRENEAUX[s.creneau])+2}:00</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:16px 0">
      ${[
        ['Type', `<span class="badge ${s.type==='cours'?'badge-amber':s.type==='td'?'badge-blue':'badge-green'}">${s.type.toUpperCase()}</span>`],
        ['Enseignant', e ? e.nom : '—'],
        ['Salle', s.salle],
        ['Filière / Groupe', s.filiere + (s.groupe ? ' / ' + s.groupe : '')],
        ['Statut', s.conflit ? '<span class="badge badge-red">⚠ Conflit</span>' : '<span class="badge badge-green">OK</span>'],
        ['Filière', s.filiere],
      ].map(([k, v]) => `
        <div style="background:var(--bg3);padding:12px;border-radius:6px">
          <div style="font-size:10px;color:var(--text3);margin-bottom:4px;text-transform:uppercase">${k}</div>
          <div style="font-size:13px;font-weight:500">${v}</div>
        </div>
      `).join('')}
    </div>
    <div class="modal-actions">
      <button class="btn-secondary" onclick="closeModal()">Fermer</button>
      <button class="btn-primary" onclick="closeModal();editSeance(${s.id})">Modifier</button>
    </div>
  `;
}

function showSalleDetail(id) {
  const s = SALLES.find(x => x.id === id);
  if (!s) return;
  const seancesInSalle = SEANCES.filter(x => x.salle === id);
  const content = document.getElementById('modal-content');
  document.getElementById('modal-overlay').classList.add('active');
  content.innerHTML = `
    <div class="modal-title">${s.nom}</div>
    <div class="modal-sub">${s.type} — Bâtiment ${s.batiment}</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:16px 0">
      ${[
        ['Capacité', s.capacite + ' places'],
        ['Statut', `<span class="badge ${s.statut==='disponible'?'badge-green':s.statut==='occupee'?'badge-red':'badge-amber'}">${s.statut}</span>`],
        ['Type', s.type],
        ['Séances / sem.', seancesInSalle.length],
      ].map(([k, v]) => `
        <div style="background:var(--bg3);padding:12px;border-radius:6px">
          <div style="font-size:10px;color:var(--text3);margin-bottom:4px;text-transform:uppercase">${k}</div>
          <div style="font-size:13px;font-weight:500">${v}</div>
        </div>
      `).join('')}
    </div>
    <div style="margin-bottom:12px">
      <div style="font-size:11px;color:var(--text3);margin-bottom:6px;text-transform:uppercase">Équipements</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap">
        ${s.equipements.map(eq => `<span class="badge badge-gray">${eq}</span>`).join('')}
      </div>
    </div>
    ${seancesInSalle.length > 0 ? `
      <div>
        <div style="font-size:11px;color:var(--text3);margin-bottom:6px;text-transform:uppercase">Séances programmées</div>
        ${seancesInSalle.map(se => `
          <div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--border);font-size:12px">
            <span>${se.matiere}</span>
            <span style="color:var(--text3)">${JOURS[se.jour]} ${CRENEAUX[se.creneau]}</span>
          </div>
        `).join('')}
      </div>
    ` : ''}
    <div class="modal-actions">
      <button class="btn-secondary" onclick="closeModal()">Fermer</button>
    </div>
  `;
}

function showEnseignantDetail(id) {
  const e = ENSEIGNANTS.find(x => x.id === id);
  if (!e) return;
  const seancesEns = SEANCES.filter(x => x.enseignant === id);
  const content = document.getElementById('modal-content');
  document.getElementById('modal-overlay').classList.add('active');
  content.innerHTML = `
    <div style="display:flex;align-items:center;gap:14px;margin-bottom:20px">
      <div class="ens-avatar" style="width:52px;height:52px;font-size:18px;background:${e.couleur}22;border-color:${e.couleur};color:${e.couleur}">${e.initiales}</div>
      <div>
        <div class="modal-title" style="margin-bottom:2px">${e.nom}</div>
        <div style="font-size:12px;color:var(--text3)">${e.dept} · ${e.grade} · ${e.specialite}</div>
      </div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:16px">
      ${[
        ['Email', `<span style="font-size:12px">${e.email}</span>`],
        ['Tél.', e.tel || '—'],
        ['Charge', `${e.heures}h / ${e.max}h`],
        ['Séances', seancesEns.length],
      ].map(([k, v]) => `
        <div style="background:var(--bg3);padding:10px;border-radius:6px">
          <div style="font-size:10px;color:var(--text3);margin-bottom:3px;text-transform:uppercase">${k}</div>
          <div style="font-size:12px;font-weight:500">${v}</div>
        </div>
      `).join('')}
    </div>
    <div class="progress-bar" style="height:6px;margin-bottom:16px">
      <div class="progress-fill" style="width:${Math.round(e.heures/e.max*100)}%;background:${e.heures/e.max>0.9?'var(--red)':'var(--accent)'}"></div>
    </div>
    ${seancesEns.length > 0 ? `
      <div style="font-size:11px;color:var(--text3);margin-bottom:8px;text-transform:uppercase">Planning hebdomadaire</div>
      ${seancesEns.map(s => `
        <div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--border);font-size:12px">
          <span class="badge ${s.type==='cours'?'badge-amber':s.type==='td'?'badge-blue':'badge-green'}" style="font-size:10px;width:34px;justify-content:center">${s.type.toUpperCase()}</span>
          <span style="flex:1"><strong>${s.matiere}</strong></span>
          <span style="color:var(--text3)">${JOURS[s.jour]} ${CRENEAUX[s.creneau]}</span>
          <span style="font-family:'IBM Plex Mono',monospace;font-size:11px;color:var(--text3)">${s.salle}</span>
        </div>
      `).join('')}
    ` : '<p style="font-size:12px;color:var(--text3)">Aucune séance assignée</p>'}
    <div class="modal-actions">
      <button class="btn-secondary" onclick="closeModal()">Fermer</button>
    </div>
  `;
}

function showConflitDetail(id) {
  const c = CONFLITS.find(x => x.id === id);
  if (!c) return;
  const content = document.getElementById('modal-content');
  document.getElementById('modal-overlay').classList.add('active');
  content.innerHTML = `
    <div class="modal-title" style="color:var(--red)">⛔ ${c.type}</div>
    <div class="modal-sub">${c.detail}</div>
    <div style="padding:16px;background:var(--red-bg);border:1px solid rgba(224,90,90,0.2);border-radius:6px;margin:16px 0;font-size:13px">
      <strong>Sévérité:</strong> <span class="badge badge-red">${c.severite}</span><br><br>
      <strong>Séances impliquées:</strong> ${c.seances.length > 0 ? c.seances.join(', ') : 'N/A'}<br><br>
      <strong>Solution suggérée:</strong> Changer l'horaire d'une des séances conflictuelles ou affecter une salle différente.
    </div>
    <div class="modal-actions">
      <button class="btn-secondary" onclick="closeModal()">Annuler</button>
      <button class="btn-primary" onclick="resolveConflit(${c.id});closeModal()">Marquer résolu</button>
    </div>
  `;
}

// ── Utility ──────────────────────────────────
function getEnseignantNom(id) {
  const e = ENSEIGNANTS.find(x => x.id === id);
  return e ? e.nom : 'Inconnu';
}

function detectConflits() {
  const conflicts = [];
  for (let i = 0; i < SEANCES.length; i++) {
    for (let j = i + 1; j < SEANCES.length; j++) {
      const a = SEANCES[i], b = SEANCES[j];
      if (a.jour === b.jour && a.creneau === b.creneau) {
        if (a.salle === b.salle) {
          a.conflit = true; b.conflit = true;
          if (!conflicts.find(c => c.detail.includes(a.salle))) {
            conflicts.push({ id: CONFLITS.length + 1, type: 'Salle double réservée', detail: `Salle ${a.salle} — ${JOURS[a.jour]} ${CRENEAUX[a.creneau]}`, seances: [a.id, b.id], severite: 'haute' });
          }
        }
        if (a.enseignant === b.enseignant) {
          if (!conflicts.find(c => c.detail.includes(getEnseignantNom(a.enseignant)))) {
            conflicts.push({ id: CONFLITS.length + 1, type: 'Enseignant en double', detail: `${getEnseignantNom(a.enseignant)} — ${JOURS[a.jour]} ${CRENEAUX[a.creneau]}`, seances: [a.id, b.id], severite: 'haute' });
          }
        }
      }
    }
  }
  if (conflicts.length > 0) {
    CONFLITS.push(...conflicts);
    showToast(`⚠ ${conflicts.length} nouveau(x) conflit(s) détecté(s)`, 'warning');
  } else {
    showToast('✅ Aucun nouveau conflit détecté', 'success');
  }
  renderView(currentView);
}

function resolveConflit(id) {
  const idx = CONFLITS.findIndex(c => c.id === id);
  if (idx !== -1) {
    const c = CONFLITS[idx];
    c.seances.forEach(sid => {
      const s = SEANCES.find(x => x.id === sid);
      if (s) s.conflit = false;
    });
    CONFLITS.splice(idx, 1);
    showToast('✅ Conflit résolu', 'success');
    renderView(currentView);
  }
}

function exportPDF() {
  showToast('📄 Génération PDF en cours...', 'info');
  setTimeout(() => showToast('✅ Rapport PDF exporté', 'success'), 1500);
}

function exportExcel() {
  showToast('📊 Export Excel en cours...', 'info');
  setTimeout(() => showToast('✅ Fichier Excel exporté', 'success'), 1500);
}

// ── Toast ──────────────────────────────────
function showToast(msg, type = 'info') {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.style.cssText = `
      position:fixed;bottom:24px;right:24px;
      padding:12px 20px;border-radius:8px;font-size:13px;font-weight:500;
      z-index:9999;transition:all 0.3s;max-width:320px;
      font-family:'IBM Plex Sans',sans-serif;
    `;
    document.body.appendChild(toast);
  }
  const colors = {
    success: { bg: 'var(--green-bg)',  border: 'rgba(92,184,122,0.4)',  color: 'var(--green)' },
    warning: { bg: 'var(--red-bg)',    border: 'rgba(224,90,90,0.4)',   color: 'var(--red)'   },
    info:    { bg: 'var(--blue-bg)',   border: 'rgba(90,158,224,0.4)',  color: 'var(--blue)'  },
  };
  const c = colors[type] || colors.info;
  toast.style.background = c.bg;
  toast.style.border = `1px solid ${c.border}`;
  toast.style.color = c.color;
  toast.textContent = msg;
  toast.style.opacity = '1';
  toast.style.transform = 'translateY(0)';

  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
  }, 3500);
}

// Close notifications when clicking elsewhere
document.addEventListener('click', e => {
  const panel = document.getElementById('notifPanel');
  if (notifOpen && !e.target.closest('.notif-btn') && !e.target.closest('.notif-panel')) {
    panel.style.display = 'none';
    notifOpen = false;
  }
});

// ── Init ──────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  showView('dashboard');

  // Detect mobile and close sidebar
  if (window.innerWidth < 700) {
    const sidebar = document.getElementById('sidebar');
    const main = document.querySelector('.main-content');
    sidebar.classList.remove('hidden');
    main.classList.remove('expanded');
  }
});
