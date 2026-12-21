const API_BASE = 'http://localhost:8000/api';
const TOKEN_KEY = 'portafolio_jwt_token';

const HABILIDADES_PERMITIDAS = ['Python', 'C', 'Java', 'PHP', 'Laravel'];

const PERFILES_BASE = {
  1: {
    id: 1,
    nombreFallback: 'Daniel Riquelme',
    emailEsperado: 'danielriquelme@alumnos.upla.cl',
    rolFallback: 'Estudiante de Ingeniería Civil Informática',
    descripcionFallback:
      'Estudiante de la Universidad de Playa Ancha, técnico en programación, con enseñanza básica completada y educación media completa. Cursos aprobados: primer y segundo semestre completos, además tercer semestre y mitad del cuarto.',
    theme: 'theme-daniel',
  },
  2: {
    id: 2,
    nombreFallback: 'Pamela Núñez',
    emailEsperado: 'pamelanunez@alumnos.upla.cl',
    rolFallback: 'Estudiante de Ingeniería Civil Informática',
    descripcionFallback:
      'Tengo un gato. Estudiante de la Universidad de Playa Ancha, técnico en programación, con enseñanza básica completada y educación media completa. Cursos aprobados: primer y segundo semestre completos, además tercer semestre y mitad del cuarto.',
    theme: 'theme-pamela',
  },
};

const state = {
  token: localStorage.getItem(TOKEN_KEY) || '',
  user: null,
  activePerfilId: null,
  perfiles: [],
  proyectos: [],
  cursos: [],
  habilidades: [],
  crudContext: null,
};

const els = {
  btnVolverInicio: document.getElementById('btnVolverInicio'),
  vistaPerfiles: document.getElementById('vistaPerfiles'),
  vistaDetallePerfil: document.getElementById('vistaDetallePerfil'),
  btnVolverPerfiles: document.getElementById('btnVolverPerfiles'),
  perfilesGrid: document.getElementById('perfilesGrid'),

  estadoSesionPerfil: document.getElementById('estadoSesionPerfil'),
  btnAbrirLoginPerfil: document.getElementById('btnAbrirLoginPerfil'),
  btnLogoutPerfil: document.getElementById('btnLogoutPerfil'),

  hojaCv: document.getElementById('hojaCv'),
  cvKicker: document.getElementById('cvKicker'),
  cvNombre: document.getElementById('cvNombre'),
  cvFormacion: document.getElementById('cvFormacion'),
  cvDescripcion: document.getElementById('cvDescripcion'),
  btnEditarPerfilActual: document.getElementById('btnEditarPerfilActual'),

  listaHabilidades: document.getElementById('listaHabilidades'),
  listaCursos: document.getElementById('listaCursos'),
  listaProyectos: document.getElementById('listaProyectos'),

  btnNuevaHabilidad: document.getElementById('btnNuevaHabilidad'),
  btnNuevoCurso: document.getElementById('btnNuevoCurso'),
  btnNuevoProyecto: document.getElementById('btnNuevoProyecto'),

  modalLogin: document.getElementById('modalLogin'),
  formLogin: document.getElementById('formLogin'),
  tituloModalLogin: document.getElementById('tituloModalLogin'),
  subtituloModalLogin: document.getElementById('subtituloModalLogin'),
  loginEmail: document.getElementById('loginEmail'),
  loginPassword: document.getElementById('loginPassword'),
  loginError: document.getElementById('loginError'),
  btnCerrarLogin: document.getElementById('btnCerrarLogin'),

  modalCrud: document.getElementById('modalCrud'),
  formCrud: document.getElementById('formCrud'),
  tituloModalCrud: document.getElementById('tituloModalCrud'),
  camposCrud: document.getElementById('camposCrud'),
  crudError: document.getElementById('crudError'),
  btnCerrarCrud: document.getElementById('btnCerrarCrud'),
};

function unwrapList(payload) {
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload.data)) return payload.data;
  return [];
}

function unwrapItem(payload) {
  if (!payload || typeof payload !== 'object') return null;
  if (payload.user && typeof payload.user === 'object') return payload.user;
  if (payload.data && typeof payload.data === 'object' && !Array.isArray(payload.data)) {
    return payload.data.user && typeof payload.data.user === 'object' ? payload.data.user : payload.data;
  }
  return payload;
}

function extractToken(payload) {
  return (
    payload?.access_token ||
    payload?.token ||
    payload?.data?.access_token ||
    payload?.data?.token ||
    ''
  );
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function getPerfilMeta(perfilId) {
  return PERFILES_BASE[Number(perfilId)] || PERFILES_BASE[1];
}

function getPerfilData(perfilId) {
  const idNum = Number(perfilId);
  const meta = getPerfilMeta(idNum);

  return (
    state.perfiles.find((p) => String(p?.user?.email || '').toLowerCase() === meta.emailEsperado.toLowerCase()) ||
    state.perfiles.find((p) => Number(p.user_id) === idNum) ||
    state.perfiles.find((p) => Number(p.id) === idNum) ||
    state.perfiles[idNum - 1] ||
    null
  );
}

function getExpectedEmailForActivePerfil() {
  if (!state.activePerfilId) return '';
  const meta = getPerfilMeta(state.activePerfilId);
  const perfil = getPerfilData(state.activePerfilId);
  return String(perfil?.user?.email || meta.emailEsperado || '').trim().toLowerCase();
}

function isOwnerOfActivePerfil() {
  if (!state.token || !state.user || !state.activePerfilId) return false;

  const expectedEmail = getExpectedEmailForActivePerfil();
  const userEmail = String(state.user.email || '').trim().toLowerCase();
  if (expectedEmail && userEmail) {
    return userEmail === expectedEmail;
  }

  const perfil = getPerfilData(state.activePerfilId);
  const userId = Number(state.user.id);
  if (perfil?.user_id !== undefined && perfil?.user_id !== null) {
    return Number(perfil.user_id) === userId;
  }
  return userId === Number(state.activePerfilId);
}

function belongsToActivePerfil(item) {
  const activeId = Number(state.activePerfilId);
  if (!activeId) return false;

  const perfil = getPerfilData(activeId);
  const candidatePerfilIds = [item?.perfil_id, item?.perfil?.id].filter((v) => v !== undefined && v !== null);
  const candidateUserIds = [item?.user_id].filter((v) => v !== undefined && v !== null);

  if (candidatePerfilIds.length) {
    return candidatePerfilIds.some(
      (v) => Number(v) === activeId || (perfil && Number(v) === Number(perfil.id))
    );
  }
  if (candidateUserIds.length) {
    return candidateUserIds.some(
      (v) => Number(v) === activeId || (perfil && Number(v) === Number(perfil.user_id))
    );
  }
  return true;
}

async function apiFetch(endpoint, { method = 'GET', body = null, auth = false, tokenOverride = null } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== null) headers['Content-Type'] = 'application/json';

  const bearer = tokenOverride || (auth ? state.token : '');
  if (bearer) headers.Authorization = `Bearer ${bearer}`;

  const response = await fetch(`${API_BASE}${endpoint}`, {
    method,
    headers,
    body: body !== null ? JSON.stringify(body) : null,
  });

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }

  if (!response.ok) {
    const msg =
      data?.message ||
      (data?.errors ? Object.values(data.errors).flat().join(' ') : null) ||
      `Error HTTP ${response.status}`;
    const err = new Error(msg);
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data;
}

function setSession(token, user = null) {
  state.token = token || '';
  state.user = user;

  if (state.token) {
    localStorage.setItem(TOKEN_KEY, state.token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }

  syncAuthUI();
}

function syncAuthUI() {
  const canEditActive = Boolean(state.token) && isOwnerOfActivePerfil();

  els.btnAbrirLoginPerfil?.classList.toggle('hidden', canEditActive);
  els.btnLogoutPerfil?.classList.toggle('hidden', !canEditActive);

  if (els.estadoSesionPerfil) {
    if (!canEditActive) {
      els.estadoSesionPerfil.textContent = 'Modo lectura';
    } else {
      els.estadoSesionPerfil.textContent = `Sesión activa: ${state.user?.name || getPerfilMeta(state.activePerfilId).nombreFallback}`;
    }
  }

  document.querySelectorAll('.auth-only').forEach((node) => {
    node.classList.toggle('hidden', !canEditActive);
  });

  if (state.activePerfilId) {
    renderDetallePerfil();
  }
}

async function fetchMeIfPossible() {
  if (!state.token) {
    state.user = null;
    syncAuthUI();
    return;
  }

  try {
    const payload = await apiFetch('/me', { auth: true });
    state.user = unwrapItem(payload);
    syncAuthUI();
  } catch (err) {
    if (err.status === 401) {
      setSession('', null);
    }
  }
}

async function cargarTodo() {
  await Promise.allSettled([
    cargarPerfiles(),
    cargarProyectos(),
    cargarCursos(),
    cargarHabilidades(),
  ]);
}

async function cargarPerfiles() {
  try {
    const payload = await apiFetch('/perfiles');
    state.perfiles = unwrapList(payload).slice(0, 2);
    renderPortadaPerfiles();
    if (state.activePerfilId) renderDetallePerfil();
  } catch (err) {
    console.warn('No se pudieron cargar perfiles:', err.message);
  }
}

async function cargarProyectos() {
  try {
    const payload = await apiFetch('/proyectos');
    state.proyectos = unwrapList(payload);
    if (state.activePerfilId) renderProyectos();
  } catch (err) {
    if (els.listaProyectos) {
      els.listaProyectos.innerHTML = `<p class="error-text">${escapeHtml(err.message)}</p>`;
    }
  }
}

async function cargarCursos() {
  try {
    const payload = await apiFetch('/cursos');
    state.cursos = unwrapList(payload);
    if (state.activePerfilId) renderCursos();
  } catch (err) {
    if (els.listaCursos) {
      els.listaCursos.innerHTML = `<p class="error-text">${escapeHtml(err.message)}</p>`;
    }
  }
}

async function cargarHabilidades() {
  try {
    const payload = await apiFetch('/habilidades');
    state.habilidades = unwrapList(payload);
    if (state.activePerfilId) renderHabilidades();
  } catch (err) {
    if (els.listaHabilidades) {
      els.listaHabilidades.innerHTML = `<p class="error-text">${escapeHtml(err.message)}</p>`;
    }
  }
}

function mostrarPortada() {
  state.activePerfilId = null;
  els.vistaDetallePerfil?.classList.add('hidden');
  els.vistaPerfiles?.classList.remove('hidden');
}

async function abrirPerfil(perfilId) {
  state.activePerfilId = Number(perfilId);
  els.vistaPerfiles?.classList.add('hidden');
  els.vistaDetallePerfil?.classList.remove('hidden');

  await cargarTodo();
  await fetchMeIfPossible();

  // Si había una sesión guardada de otro integrante, no la mostramos como válida en este perfil
  if (state.token && !isOwnerOfActivePerfil()) {
    setSession('', null);
  }

  renderDetallePerfil();
  syncAuthUI();
}

function renderPortadaPerfiles() {
  const cards = els.perfilesGrid?.querySelectorAll('.profile-card') || [];
  cards.forEach((card, index) => {
    const id = Number(card.dataset.perfilId || index + 1);
    const meta = getPerfilMeta(id);
    const apiPerfil = getPerfilData(id);

    const nombre = apiPerfil?.user?.name || apiPerfil?.nombre || meta.nombreFallback;
    const rol = apiPerfil?.formacion_academica || meta.rolFallback;

    const nameEl = card.querySelector('.profile-name');
    const roleEl = card.querySelector('.profile-role');
    if (nameEl) nameEl.textContent = nombre;
    if (roleEl) roleEl.textContent = rol;
  });
}

function renderDetallePerfil() {
  if (!state.activePerfilId) return;

  const meta = getPerfilMeta(state.activePerfilId);
  const apiPerfil = getPerfilData(state.activePerfilId);

  els.hojaCv.classList.remove('theme-daniel', 'theme-pamela');
  els.hojaCv.classList.add(meta.theme);

  els.cvKicker.textContent = `Perfil exclusivo #0${state.activePerfilId}`;
  els.cvNombre.textContent = apiPerfil?.user?.name || apiPerfil?.nombre || meta.nombreFallback;
  els.cvFormacion.textContent = apiPerfil?.formacion_academica || meta.rolFallback;

  if (els.cvDescripcion) {
    els.cvDescripcion.textContent = apiPerfil?.descripcion || meta.descripcionFallback;
  }

  renderHabilidades();
  renderCursos();
  renderProyectos();
}

function renderHabilidades() {
  if (!els.listaHabilidades) return;
  const canEdit = Boolean(state.token) && isOwnerOfActivePerfil();
  const items = state.habilidades.filter(belongsToActivePerfil);

  if (!items.length) {
    els.listaHabilidades.innerHTML = '<li class="block-hint">Sin habilidades registradas.</li>';
    return;
  }

  els.listaHabilidades.innerHTML = items
    .map((h) => {
      const nombre = h.nombre || h.titulo || 'Habilidad';
      return `
        <li class="skill-item">
          <span>${escapeHtml(nombre)}</span>
          ${
            canEdit
              ? `<button type="button" class="btn-action" data-edit="habilidades" data-id="${h.id}">Editar</button>
                 <button type="button" class="btn-action btn-danger" data-delete="habilidades" data-id="${h.id}">Eliminar</button>`
              : ''
          }
        </li>
      `;
    })
    .join('');
}

function renderCursos() {
  if (!els.listaCursos) return;
  const canEdit = Boolean(state.token) && isOwnerOfActivePerfil();
  const items = state.cursos.filter(belongsToActivePerfil);

  if (!items.length) {
    els.listaCursos.innerHTML = '<p class="block-hint">Sin cursos registrados.</p>';
    return;
  }

  els.listaCursos.innerHTML = items
    .map((c) => {
      const nombre = c.nombre || c.titulo || `Curso #${c.id}`;
      const inst = c.institucion || '';
      const anio = c.anio ? ` (${c.anio})` : '';
      return `
        <article class="entry-card">
          <div class="entry-title">${escapeHtml(nombre)}${escapeHtml(anio)}</div>
          ${inst ? `<p class="entry-meta">${escapeHtml(inst)}</p>` : ''}
          ${
            canEdit
              ? `<div class="entry-actions">
                  <button type="button" class="btn-action" data-edit="cursos" data-id="${c.id}">Modificar</button>
                  <button type="button" class="btn-action btn-danger" data-delete="cursos" data-id="${c.id}">Eliminar</button>
                </div>`
              : ''
          }
        </article>
      `;
    })
    .join('');
}

function renderProyectos() {
  if (!els.listaProyectos) return;
  const canEdit = Boolean(state.token) && isOwnerOfActivePerfil();
  const items = state.proyectos.filter(belongsToActivePerfil).slice(0, 2);

  if (!items.length) {
    els.listaProyectos.innerHTML = '<p class="block-hint">Sin proyectos registrados.</p>';
    return;
  }

  els.listaProyectos.innerHTML = items
    .map((p) => {
      const titulo = p.titulo || p.nombre || `Proyecto #${p.id}`;
      const desc = p.descripcion || '';
      return `
        <article class="entry-card">
          <div class="entry-title">${escapeHtml(titulo)}</div>
          ${desc ? `<p class="entry-meta">${escapeHtml(desc)}</p>` : ''}
          ${
            canEdit
              ? `<div class="entry-actions">
                  <button type="button" class="btn-action" data-edit="proyectos" data-id="${p.id}">Modificar</button>
                  <button type="button" class="btn-action btn-danger" data-delete="proyectos" data-id="${p.id}">Eliminar</button>
                </div>`
              : ''
          }
        </article>
      `;
    })
    .join('');
}

els.btnAbrirLoginPerfil?.addEventListener('click', () => {
  const meta = getPerfilMeta(state.activePerfilId);
  const apiPerfil = getPerfilData(state.activePerfilId);
  const nombre = apiPerfil?.user?.name || apiPerfil?.nombre || meta.nombreFallback;

  els.tituloModalLogin.textContent = `Iniciar sesión · ${nombre}`;
  els.subtituloModalLogin.textContent = `Acceso exclusivo para ${meta.emailEsperado}.`;
  els.loginEmail.value = '';
  els.loginPassword.value = '';
  els.loginEmail.placeholder = meta.emailEsperado;
  els.loginError.textContent = '';
  els.modalLogin.showModal();
});

els.btnCerrarLogin?.addEventListener('click', () => {
  els.modalLogin.close();
});

els.formLogin?.addEventListener('submit', async (e) => {
  e.preventDefault();
  els.loginError.textContent = '';

  const emailIngresado = els.loginEmail.value.trim().toLowerCase();
  const emailEsperado = getExpectedEmailForActivePerfil();

  if (emailEsperado && emailIngresado !== emailEsperado) {
    els.loginError.textContent = `Credenciales no válidas para este perfil. Debes usar ${emailEsperado}.`;
    return;
  }

  try {
    const payload = await apiFetch('/login', {
      method: 'POST',
      body: {
        email: els.loginEmail.value.trim(),
        password: els.loginPassword.value,
      },
    });

    const token = extractToken(payload);
    if (!token) throw new Error('El servidor no devolvió un token JWT.');

    const mePayload = await apiFetch('/me', { tokenOverride: token });
    const user = unwrapItem(mePayload) || payload?.user || null;
    const userEmail = String(user?.email || '').trim().toLowerCase();

    if (emailEsperado && userEmail && userEmail !== emailEsperado) {
      try {
        await apiFetch('/logout', { method: 'POST', tokenOverride: token });
      } catch {
        // Ignorar si falla revocar token ajeno
      }
      setSession('', null);
      els.loginError.textContent = `Esta cuenta no pertenece al perfil abierto. Usa ${emailEsperado}.`;
      return;
    }

    setSession(token, user);
    els.modalLogin.close();
    els.formLogin.reset();
    await cargarTodo();
    syncAuthUI();
  } catch (err) {
    els.loginError.textContent = err.message;
  }
});

els.btnLogoutPerfil?.addEventListener('click', async () => {
  try {
    await apiFetch('/logout', { method: 'POST', auth: true });
  } catch {
    // Limpieza local si el token ya estaba vencido o revocado
  }
  setSession('', null);
});

function abrirModalCrud({ recurso, modo, item = null }) {
  if (!isOwnerOfActivePerfil()) {
    alert('Debes iniciar sesión con las credenciales de este perfil para modificar datos.');
    return;
  }

  state.crudContext = { recurso, modo, id: item?.id ?? null, item };
  els.crudError.textContent = '';

  const titulos = {
    perfiles: 'Editar perfil',
    proyectos: modo === 'create' ? 'Nuevo proyecto' : 'Modificar proyecto',
    cursos: modo === 'create' ? 'Nuevo curso' : 'Modificar curso',
    habilidades: modo === 'create' ? 'Nueva habilidad' : 'Modificar habilidad',
  };
  els.tituloModalCrud.textContent = titulos[recurso] || 'Registro';

  if (recurso === 'perfiles') {
    els.camposCrud.innerHTML = `
      <label>
        Formación académica
        <textarea name="formacion_academica" rows="3" required>${escapeHtml(item?.formacion_academica ?? '')}</textarea>
      </label>
    `;
  } else if (recurso === 'proyectos') {
    els.camposCrud.innerHTML = `
      <label>
        Título
        <input type="text" name="titulo" required value="${escapeHtml(item?.titulo ?? item?.nombre ?? '')}" />
      </label>
      <label>
        Descripción
        <textarea name="descripcion" rows="3">${escapeHtml(item?.descripcion ?? '')}</textarea>
      </label>
    `;
  } else if (recurso === 'cursos') {
    els.camposCrud.innerHTML = `
      <label>
        Nombre del curso
        <input type="text" name="nombre" required value="${escapeHtml(item?.nombre ?? item?.titulo ?? '')}" />
      </label>
      <label>
        Institución
        <input type="text" name="institucion" value="${escapeHtml(item?.institucion ?? '')}" />
      </label>
      <label>
        Año
        <input type="number" name="anio" value="${escapeHtml(item?.anio ?? 2025)}" />
      </label>
    `;
  } else if (recurso === 'habilidades') {
    const actual = item?.nombre || 'Python';
    const options = HABILIDADES_PERMITIDAS.map(
      (hab) => `<option value="${hab}" ${actual === hab ? 'selected' : ''}>${hab}</option>`
    ).join('');
    els.camposCrud.innerHTML = `
      <label>
        Habilidad
        <select name="nombre" required>${options}</select>
      </label>
    `;
  }

  els.modalCrud.showModal();
}

els.btnCerrarCrud?.addEventListener('click', () => {
  els.modalCrud.close();
});

els.formCrud?.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!state.crudContext) return;
  els.crudError.textContent = '';

  const { recurso, modo, id } = state.crudContext;
  const body = Object.fromEntries(new FormData(els.formCrud).entries());

  const perfil = getPerfilData(state.activePerfilId);
  if (modo === 'create' && perfil?.id && recurso !== 'perfiles') {
    body.perfil_id = perfil.id;
  }

  try {
    if (modo === 'create') {
      await apiFetch(`/${recurso}`, { method: 'POST', body, auth: true });
    } else {
      await apiFetch(`/${recurso}/${id}`, { method: 'PUT', body, auth: true });
    }

    els.modalCrud.close();
    await cargarTodo();
    syncAuthUI();
  } catch (err) {
    els.crudError.textContent = err.message;
  }
});

els.btnVolverInicio?.addEventListener('click', (e) => {
  e.preventDefault();
  mostrarPortada();
});

els.btnVolverPerfiles?.addEventListener('click', mostrarPortada);

els.btnEditarPerfilActual?.addEventListener('click', () => {
  const perfil = getPerfilData(state.activePerfilId) || { id: state.activePerfilId };
  abrirModalCrud({ recurso: 'perfiles', modo: 'edit', item: perfil });
});

els.btnNuevoProyecto?.addEventListener('click', () => {
  const actuales = state.proyectos.filter(belongsToActivePerfil);
  if (actuales.length >= 2) {
    alert('Este perfil ya alcanzó el máximo de 2 proyectos permitidos.');
    return;
  }
  abrirModalCrud({ recurso: 'proyectos', modo: 'create' });
});

els.btnNuevoCurso?.addEventListener('click', () => abrirModalCrud({ recurso: 'cursos', modo: 'create' }));
els.btnNuevaHabilidad?.addEventListener('click', () => abrirModalCrud({ recurso: 'habilidades', modo: 'create' }));

document.addEventListener('click', async (e) => {
  const abrirBtn = e.target.closest('[data-abrir-perfil], [data-ver-perfil]');
  if (abrirBtn) {
    const id = abrirBtn.dataset.abrirPerfil || abrirBtn.dataset.verPerfil;
    await abrirPerfil(id);
    return;
  }

  const editBtn = e.target.closest('[data-edit]');
  if (editBtn) {
    const recurso = editBtn.dataset.edit;
    const id = Number(editBtn.dataset.id);
    const item = (state[recurso] || []).find((x) => Number(x.id) === id) || { id };
    abrirModalCrud({ recurso, modo: 'edit', item });
    return;
  }

  const delBtn = e.target.closest('[data-delete]');
  if (delBtn) {
    if (!isOwnerOfActivePerfil()) {
      alert('No tienes permiso para eliminar registros de este perfil.');
      return;
    }

    const recurso = delBtn.dataset.delete;
    const id = delBtn.dataset.id;
    if (!confirm(`¿Eliminar ${recurso} #${id}?`)) return;

    try {
      await apiFetch(`/${recurso}/${id}`, { method: 'DELETE', auth: true });
      await cargarTodo();
      syncAuthUI();
    } catch (err) {
      alert(err.message);
    }
  }
});

(async function init() {
  mostrarPortada();
  await cargarPerfiles();
  await fetchMeIfPossible();
})();