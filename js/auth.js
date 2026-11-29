const MediSysAuth = (() => {
  async function hashPassword(plain) {
    const encoder = new TextEncoder();
    const data = encoder.encode(plain);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  function getSession() {
    try {
      const raw = sessionStorage.getItem(MEDISYS_CONFIG.SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function setSession(user) {
    const safeSession = {
      id: user.id,
      documento: user.documento,
      nombre: user.nombre,
      telefono: user.telefono,
      role: user.role,
      especialidadId: user.especialidad_id || null,
      especialidadNombre: user.especialidad_nombre || null
    };
    sessionStorage.setItem(MEDISYS_CONFIG.SESSION_KEY, JSON.stringify(safeSession));
    return safeSession;
  }

  function logout() {
    sessionStorage.removeItem(MEDISYS_CONFIG.SESSION_KEY);
  }

  function getLockoutState(documento) {
    try {
      const all = JSON.parse(localStorage.getItem(MEDISYS_CONFIG.LOCKOUT_KEY) || "{}");
      return all[documento] || { attempts: 0, lockedUntil: 0 };
    } catch {
      return { attempts: 0, lockedUntil: 0 };
    }
  }

  function saveLockoutState(documento, state) {
    const all = JSON.parse(localStorage.getItem(MEDISYS_CONFIG.LOCKOUT_KEY) || "{}");
    all[documento] = state;
    localStorage.setItem(MEDISYS_CONFIG.LOCKOUT_KEY, JSON.stringify(all));
  }

  async function createAccount({ documento, nombre, telefono, password, role, especialidadId }) {
    const doc = String(documento || "").trim();
    const nom = String(nombre || "").trim();
    const tel = String(telefono || "").trim();
    const targetRole = Object.values(MEDISYS_CONFIG.ROLES).includes(role)
      ? role
      : MEDISYS_CONFIG.ROLES.PACIENTE;

    if (!/^\d{6,12}$/.test(doc)) {
      return { ok: false, error: "El documento debe contener solo números (6 a 12 dígitos)." };
    }
    if (nom.length < 3) {
      return { ok: false, error: "Ingresa un nombre completo válido." };
    }
    if (!/^\d{7,15}$/.test(tel)) {
      return { ok: false, error: "Ingresa un teléfono numérico válido (7 a 15 dígitos)." };
    }
    if (String(password || "").length < 8) {
      return { ok: false, error: "La contraseña debe tener al menos 8 caracteres." };
    }

    let especialidad_id = null;
    let especialidad_nombre = null;

    if (targetRole === MEDISYS_CONFIG.ROLES.MEDICO) {
      const espObj = MEDISYS_CONFIG.ESPECIALIDADES.find((e) => e.id === especialidadId) || MEDISYS_CONFIG.ESPECIALIDADES[0];
      especialidad_id = espObj.id;
      especialidad_nombre = espObj.nombre;
    }

    const { data: exists } = await supabaseClient
      .from("usuarios")
      .select("id")
      .eq("documento", doc)
      .maybeSingle();

    if (exists) {
      return { ok: false, error: "Ya existe una cuenta registrada con ese número de documento." };
    }

    const password_hash = await hashPassword(password);
    const { data, error } = await supabaseClient
      .from("usuarios")
      .insert({
        documento: doc,
        nombre: nom,
        telefono: tel,
        role: targetRole,
        especialidad_id,
        especialidad_nombre,
        password_hash
      })
      .select()
      .single();

    if (error) {
      return { ok: false, error: `Error al crear cuenta: ${error.message}` };
    }

    setSession(data);
    return { ok: true, user: getSession() };
  }

  async function login({ documento, password }) {
    const doc = String(documento || "").trim();
    const lock = getLockoutState(doc);

    if (lock.lockedUntil && Date.now() < lock.lockedUntil) {
      const mins = Math.ceil((lock.lockedUntil - Date.now()) / 60000);
      return { ok: false, error: `Cuenta bloqueada temporalmente. Intenta de nuevo en ${mins} minuto(s).` };
    }

    const { data: user, error } = await supabaseClient
      .from("usuarios")
      .select("*")
      .eq("documento", doc)
      .maybeSingle();

    if (error) {
      return { ok: false, error: `Error de conexión con la base de datos: ${error.message}` };
    }

    const inputHash = await hashPassword(password || "");
    if (!user || user.password_hash !== inputHash) {
      const nextAttempts = (lock.attempts || 0) + 1;
      if (nextAttempts >= MEDISYS_CONFIG.MAX_FAILED_ATTEMPTS) {
        saveLockoutState(doc, {
          attempts: 0,
          lockedUntil: Date.now() + MEDISYS_CONFIG.LOCKOUT_MINUTES * 60000
        });
        return {
          ok: false,
          error: `Demasiados intentos fallidos. Cuenta bloqueada por ${MEDISYS_CONFIG.LOCKOUT_MINUTES} minutos.`
        };
      }
      saveLockoutState(doc, { attempts: nextAttempts, lockedUntil: 0 });
      return { ok: false, error: "Documento o contraseña incorrectos." };
    }

    saveLockoutState(doc, { attempts: 0, lockedUntil: 0 });
    setSession(user);
    return { ok: true, user: getSession() };
  }

  return {
    getSession,
    logout,
    createAccount,
    login
  };
})();
