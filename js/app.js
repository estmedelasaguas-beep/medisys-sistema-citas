document.addEventListener("DOMContentLoaded", async () => {
  const els = {
    alertBox: document.getElementById("alertBox"),
    sessionBar: document.getElementById("sessionBar"),
    sessionUserName: document.getElementById("sessionUserName"),
    sessionUserRole: document.getElementById("sessionUserRole"),
    btnLogout: document.getElementById("btnLogout"),

    authSection: document.getElementById("authSection"),
    tabLogin: document.getElementById("tabLogin"),
    tabRegister: document.getElementById("tabRegister"),
    loginForm: document.getElementById("loginForm"),
    loginDocumento: document.getElementById("loginDocumento"),
    loginPassword: document.getElementById("loginPassword"),
    registerForm: document.getElementById("registerForm"),
    regRole: document.getElementById("regRole"),
    regEspecialidadWrap: document.getElementById("regEspecialidadWrap"),
    regEspecialidad: document.getElementById("regEspecialidad"),
    regDocumento: document.getElementById("regDocumento"),
    regNombre: document.getElementById("regNombre"),
    regTelefono: document.getElementById("regTelefono"),
    regPassword: document.getElementById("regPassword"),

    appSection: document.getElementById("appSection"),
    roleNav: document.getElementById("roleNav"),
    viewPaciente: document.getElementById("viewPaciente"),
    viewMedico: document.getElementById("viewMedico"),
    viewAdmin: document.getElementById("viewAdmin"),

    bookingForm: document.getElementById("bookingForm"),
    especialidadSelect: document.getElementById("especialidadSelect"),
    fechaInput: document.getElementById("fechaInput"),
    slotsGrid: document.getElementById("slotsGrid"),
    pacienteCitasLista: document.getElementById("pacienteCitasLista"),

    medicoSubtitulo: document.getElementById("medicoSubtitulo"),
    medicoCitasLista: document.getElementById("medicoCitasLista"),

    kpiGrid: document.getElementById("kpiGrid"),
    adminFiltroEstado: document.getElementById("adminFiltroEstado"),
    adminCitasBody: document.getElementById("adminCitasBody"),

    historyModal: document.getElementById("historyModal"),
    modalTitle: document.getElementById("modalTitle"),
    modalTimeline: document.getElementById("modalTimeline"),
    btnCloseModal: document.getElementById("btnCloseModal"),

    btnToggleBot: document.getElementById("btnToggleBot"),
    botPanel: document.getElementById("botPanel"),
    btnCloseBot: document.getElementById("btnCloseBot"),
    botTabChat: document.getElementById("botTabChat"),
    botTabEvents: document.getElementById("botTabEvents"),
    botMessages: document.getElementById("botMessages"),
    botEventsList: document.getElementById("botEventsList"),
    botChipsBar: document.getElementById("botChipsBar"),
    botForm: document.getElementById("botForm"),
    botInput: document.getElementById("botInput")
  };

  let selectedHora = "";
  let alertTimer = null;

  function showAlert(message, type = "info") {
    clearTimeout(alertTimer);
    const styles = {
      success: "bg-emerald-50 border-emerald-300 text-emerald-900",
      error: "bg-rose-50 border-rose-300 text-rose-900",
      info: "bg-teal-50 border-teal-300 text-teal-900"
    };
    els.alertBox.className = `mb-6 p-4 rounded-xl border text-sm font-medium ${styles[type] || styles.info}`;
    els.alertBox.textContent = message;
    els.alertBox.classList.remove("hidden");
    alertTimer = setTimeout(() => els.alertBox.classList.add("hidden"), 5000);
  }

  function badgeClass(estado) {
    const map = {
      Pendiente: "bg-amber-100 text-amber-800 border-amber-200",
      Confirmada: "bg-sky-100 text-sky-800 border-sky-200",
      Atendida: "bg-emerald-100 text-emerald-800 border-emerald-200",
      Cancelada: "bg-rose-100 text-rose-800 border-rose-200"
    };
    return map[estado] || "bg-slate-100 text-slate-700";
  }

  function switchAuthTab(mode) {
    const isLogin = mode === "login";
    els.loginForm.classList.toggle("hidden", !isLogin);
    els.registerForm.classList.toggle("hidden", isLogin);

    els.tabLogin.className = isLogin
      ? "flex-1 py-2 text-sm font-semibold rounded-lg bg-white text-teal-900 shadow-sm cursor-pointer"
      : "flex-1 py-2 text-sm font-semibold rounded-lg text-slate-500 hover:text-slate-700 cursor-pointer";

    els.tabRegister.className = !isLogin
      ? "flex-1 py-2 text-sm font-semibold rounded-lg bg-white text-teal-900 shadow-sm cursor-pointer"
      : "flex-1 py-2 text-sm font-semibold rounded-lg text-slate-500 hover:text-slate-700 cursor-pointer";
  }

  function toggleEspecialidadField() {
    const isMedico = els.regRole.value === MEDISYS_CONFIG.ROLES.MEDICO;
    els.regEspecialidadWrap.classList.toggle("hidden", !isMedico);
  }

  function populateEspecialidades() {
    els.especialidadSelect.innerHTML = "";
    els.regEspecialidad.innerHTML = "";
    MEDISYS_CONFIG.ESPECIALIDADES.forEach((esp) => {
      const opt1 = document.createElement("option");
      opt1.value = esp.id;
      opt1.textContent = esp.nombre;
      els.especialidadSelect.appendChild(opt1);

      const opt2 = document.createElement("option");
      opt2.value = esp.id;
      opt2.textContent = esp.nombre;
      els.regEspecialidad.appendChild(opt2);
    });
  }

  async function renderSlots() {
    const espId = els.especialidadSelect.value;
    const fecha = els.fechaInput.value;
    selectedHora = "";
    els.slotsGrid.innerHTML = `<p class="col-span-3 text-xs text-slate-400">Cargando horarios...</p>`;

    const occupied = await MediSysStore.getOccupiedSlots(espId, fecha);
    els.slotsGrid.innerHTML = "";

    MEDISYS_CONFIG.HORARIOS_BASE.forEach((hora) => {
      const isBusy = occupied.includes(hora);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = hora;
      btn.disabled = isBusy;
      btn.className = isBusy
        ? "py-2 rounded-lg text-xs font-semibold bg-slate-100 text-slate-400 line-through border border-slate-200 cursor-not-allowed"
        : "py-2 rounded-lg text-xs font-semibold bg-white text-slate-700 border border-slate-300 hover:border-teal-600 cursor-pointer transition";

      if (!isBusy) {
        btn.addEventListener("click", () => {
          selectedHora = hora;
          Array.from(els.slotsGrid.children).forEach((el) => {
            if (!el.disabled) {
              el.className = "py-2 rounded-lg text-xs font-semibold bg-white text-slate-700 border border-slate-300 hover:border-teal-600 cursor-pointer transition";
            }
          });
          btn.className = "py-2 rounded-lg text-xs font-bold bg-teal-700 text-white border border-teal-700 shadow-xs cursor-pointer";
        });
      }

      els.slotsGrid.appendChild(btn);
    });
  }

  async function openHistoryModal(citaId) {
    const cita = await MediSysStore.getCitaHistory(citaId);
    if (!cita) return;

    els.modalTitle.textContent = `Trazabilidad · ${cita.codigo}`;
    els.modalTimeline.innerHTML = "";

    cita.historial.forEach((item) => {
      const div = document.createElement("div");
      div.className = "p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1";
      const fechaStr = new Date(item.fecha).toLocaleString("es-CO");
      div.innerHTML = `
        <div class="flex items-center justify-between">
          <span class="font-bold text-teal-900">${item.estadoNuevo}</span>
          <span class="text-slate-400">${fechaStr}</span>
        </div>
        <p class="text-slate-700">${item.observacion}</p>
        <p class="text-slate-400">Responsable: ${item.actor}</p>
      `;
      els.modalTimeline.appendChild(div);
    });

    els.historyModal.classList.remove("hidden");
  }

  async function renderPaciente() {
    const session = MediSysAuth.getSession();
    els.pacienteCitasLista.innerHTML = `<p class="text-sm text-slate-400">Cargando tus citas...</p>`;

    const citas = await MediSysStore.listCitasByPaciente(session.documento);
    els.pacienteCitasLista.innerHTML = "";

    if (!citas.length) {
      els.pacienteCitasLista.innerHTML = `<p class="text-sm text-slate-400 p-6 bg-slate-50 rounded-xl border text-center">Aún no tienes citas médicas registradas.</p>`;
      return;
    }

    citas.forEach((cita) => {
      const card = document.createElement("div");
      card.className = "p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3";

      const info = document.createElement("div");
      info.innerHTML = `
        <div class="flex items-center gap-2 mb-1">
          <span class="font-mono font-bold text-teal-900 text-sm">${cita.codigo}</span>
          <span class="px-2.5 py-0.5 rounded-full text-xs font-semibold border ${badgeClass(cita.estado)}">${cita.estado}</span>
        </div>
        <p class="text-sm font-semibold text-slate-800">${cita.especialidadNombre}</p>
        <p class="text-xs text-slate-500">Fecha: ${cita.fecha} · Hora: ${cita.hora}</p>
      `;
      card.appendChild(info);

      const actions = document.createElement("div");
      actions.className = "flex items-center gap-2";

      const btnHist = document.createElement("button");
      btnHist.type = "button";
      btnHist.textContent = "Historial";
      btnHist.className = "px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 bg-white hover:bg-slate-100 cursor-pointer";
      btnHist.addEventListener("click", () => openHistoryModal(cita.id));
      actions.appendChild(btnHist);

      if (cita.estado === "Pendiente" || cita.estado === "Confirmada") {
        const btnCancel = document.createElement("button");
        btnCancel.type = "button";
        btnCancel.textContent = "Cancelar";
        btnCancel.className = "px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white cursor-pointer";
        btnCancel.addEventListener("click", async () => {
          const res = await MediSysStore.transitionState(
            cita.id,
            "Cancelada",
            `${session.nombre} (Paciente)`,
            "Cancelada por el paciente."
          );
          if (!res.ok) return showAlert(res.error, "error");
          showAlert(`Cita ${cita.codigo} cancelada.`, "info");
          await renderPaciente();
          await renderSlots();
        });
        actions.appendChild(btnCancel);
      }

      card.appendChild(actions);
      els.pacienteCitasLista.appendChild(card);
    });
  }

  async function renderMedico() {
    const session = MediSysAuth.getSession();
    const espNombre = session.especialidadNombre || "Medicina General";
    const espId = session.especialidadId || "";
    els.medicoSubtitulo.textContent = `Especialidad asignada: ${espNombre} · ${session.nombre}`;
    els.medicoCitasLista.innerHTML = `<p class="text-sm text-slate-400">Cargando agenda médica...</p>`;

    const norm = (v) => String(v || "").trim().toLowerCase();
    const targetId = norm(espId);
    const targetNom = norm(espNombre);

    const todas = await MediSysStore.listCitas("TODOS");
    const citas = todas.filter((c) => {
      if (c.estado === "Cancelada") return false;
      const cId = norm(c.especialidadId);
      const cNom = norm(c.especialidadNombre);
      return (
        (targetId && cId === targetId) ||
        (targetNom && (cNom === targetNom || cId === targetNom)) ||
        (targetNom.includes("general") && (cNom.includes("general") || cId.includes("general")))
      );
    });

    els.medicoCitasLista.innerHTML = "";

    if (!citas.length) {
      els.medicoCitasLista.innerHTML = `<p class="text-sm text-slate-400 p-6 bg-slate-50 rounded-xl border text-center">No hay citas activas en ${espNombre} por ahora.</p>`;
      return;
    }

    citas.forEach((cita) => {
      const card = document.createElement("div");
      card.className = "p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-4";

      const left = document.createElement("div");
      left.innerHTML = `
        <div class="flex items-center gap-2 mb-1">
          <span class="font-mono font-bold text-teal-900">${cita.codigo}</span>
          <span class="px-2.5 py-0.5 rounded-full text-xs font-semibold border ${badgeClass(cita.estado)}">${cita.estado}</span>
        </div>
        <p class="text-sm font-semibold text-slate-800">${cita.pacienteNombre} <span class="font-normal text-slate-500">(Doc: ${cita.documento} · Tel: ${cita.telefono})</span></p>
        <p class="text-xs text-slate-500">Fecha: ${cita.fecha} · Hora: ${cita.hora}</p>
      `;
      card.appendChild(left);

      const right = document.createElement("div");
      right.className = "flex items-center gap-2";

      const btnHist = document.createElement("button");
      btnHist.type = "button";
      btnHist.textContent = "Historial";
      btnHist.className = "px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 bg-white hover:bg-slate-100 cursor-pointer";
      btnHist.addEventListener("click", () => openHistoryModal(cita.id));
      right.appendChild(btnHist);

      if (cita.estado === "Confirmada" || cita.estado === "Pendiente") {
        const btnAtender = document.createElement("button");
        btnAtender.type = "button";
        btnAtender.textContent = cita.estado === "Pendiente" ? "Confirmar cita" : "Marcar Atendida";
        btnAtender.className = "bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3.5 py-2 rounded-lg cursor-pointer";
        btnAtender.addEventListener("click", async () => {
          const targetState = cita.estado === "Pendiente" ? "Confirmada" : "Atendida";
          const res = await MediSysStore.transitionState(
            cita.id,
            targetState,
            `Médico (${session.nombre})`,
            `Actualizada por médico a ${targetState}.`
          );
          if (!res.ok) return showAlert(res.error, "error");
          showAlert(`Cita ${cita.codigo} actualizada a ${targetState}.`, "success");
          await renderMedico();
        });
        right.appendChild(btnAtender);
      }

      card.appendChild(right);
      els.medicoCitasLista.appendChild(card);
    });
  }

  async function renderAdmin() {
    const session = MediSysAuth.getSession();
    const stats = await MediSysStore.getStats();

    const kpis = [
      { label: "Total citas", value: stats.total, color: "text-slate-900" },
      { label: "Pendientes", value: stats.pendientes, color: "text-amber-600" },
      { label: "Confirmadas", value: stats.confirmadas, color: "text-sky-600" },
      { label: "Atendidas", value: stats.atendidas, color: "text-emerald-600" }
    ];

    els.kpiGrid.innerHTML = "";
    kpis.forEach((k) => {
      const box = document.createElement("div");
      box.className = "bg-white rounded-2xl shadow-sm border border-slate-200 p-4";
      box.innerHTML = `
        <p class="text-xs font-semibold text-slate-500">${k.label}</p>
        <p class="text-2xl font-bold mt-1 ${k.color}">${k.value}</p>
      `;
      els.kpiGrid.appendChild(box);
    });

    const filtro = els.adminFiltroEstado.value;
    const citas = await MediSysStore.listCitas(filtro);
    els.adminCitasBody.innerHTML = "";

    if (!citas.length) {
      els.adminCitasBody.innerHTML = `<tr><td colspan="6" class="py-6 text-center text-sm text-slate-400">No hay citas para el filtro seleccionado.</td></tr>`;
      return;
    }

    citas.forEach((cita) => {
      const tr = document.createElement("tr");
      tr.className = "border-b border-slate-100 text-sm hover:bg-slate-50";
      tr.innerHTML = `
        <td class="py-3 px-3 font-mono font-bold text-teal-900">${cita.codigo}</td>
        <td class="py-3 px-3">
          <p class="font-semibold text-slate-800">${cita.pacienteNombre}</p>
          <p class="text-xs text-slate-400">Doc: ${cita.documento}</p>
        </td>
        <td class="py-3 px-3">${cita.especialidadNombre}</td>
        <td class="py-3 px-3">${cita.fecha} · ${cita.hora}</td>
        <td class="py-3 px-3">
          <span class="px-2.5 py-0.5 rounded-full text-xs font-semibold border ${badgeClass(cita.estado)}">${cita.estado}</span>
        </td>
        <td class="py-3 px-3">
          <div class="flex flex-wrap gap-1.5" data-actions></div>
        </td>
      `;

      const actionCell = tr.querySelector("[data-actions]");

      if (cita.estado === "Pendiente") {
        const btnConf = document.createElement("button");
        btnConf.type = "button";
        btnConf.textContent = "Confirmar";
        btnConf.className = "px-2.5 py-1 rounded-lg text-xs font-semibold bg-sky-600 hover:bg-sky-700 text-white cursor-pointer";
        btnConf.addEventListener("click", async () => {
          const res = await MediSysStore.transitionState(
            cita.id,
            "Confirmada",
            `Admin (${session.nombre})`,
            "Cita aprobada y confirmada por administración."
          );
          if (!res.ok) return showAlert(res.error, "error");
          showAlert(`Cita ${cita.codigo} confirmada.`, "success");
          await renderAdmin();
        });
        actionCell.appendChild(btnConf);
      }

      if (cita.estado === "Pendiente" || cita.estado === "Confirmada") {
        const btnCanc = document.createElement("button");
        btnCanc.type = "button";
        btnCanc.textContent = "Cancelar";
        btnCanc.className = "px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white cursor-pointer";
        btnCanc.addEventListener("click", async () => {
          const res = await MediSysStore.transitionState(
            cita.id,
            "Cancelada",
            `Admin (${session.nombre})`,
            "Cita cancelada por administración."
          );
          if (!res.ok) return showAlert(res.error, "error");
          showAlert(`Cita ${cita.codigo} cancelada.`, "info");
          await renderAdmin();
        });
        actionCell.appendChild(btnCanc);
      }

      const btnHist = document.createElement("button");
      btnHist.type = "button";
      btnHist.textContent = "Historial";
      btnHist.className = "px-2.5 py-1 rounded-lg text-xs font-semibold border border-slate-300 bg-white hover:bg-slate-100 cursor-pointer";
      btnHist.addEventListener("click", () => openHistoryModal(cita.id));
      actionCell.appendChild(btnHist);

      els.adminCitasBody.appendChild(tr);
    });
  }

  async function renderWorkspace() {
    const session = MediSysAuth.getSession();
    const isAuth = Boolean(session);

    els.authSection.classList.toggle("hidden", isAuth);
    els.appSection.classList.toggle("hidden", !isAuth);
    els.sessionBar.classList.toggle("hidden", !isAuth);

    if (!isAuth) return;

    const roleLabel = {
      PACIENTE: "Paciente",
      MEDICO: `Médico · ${session.especialidadNombre || "General"}`,
      ADMIN: "Administrador"
    };

    els.sessionUserName.textContent = session.nombre;
    els.sessionUserRole.textContent = roleLabel[session.role] || session.role;

    els.viewPaciente.classList.toggle("hidden", session.role !== MEDISYS_CONFIG.ROLES.PACIENTE);
    els.viewMedico.classList.toggle("hidden", session.role !== MEDISYS_CONFIG.ROLES.MEDICO);
    els.viewAdmin.classList.toggle("hidden", session.role !== MEDISYS_CONFIG.ROLES.ADMIN);

    if (session.role === MEDISYS_CONFIG.ROLES.PACIENTE) {
      await renderSlots();
      await renderPaciente();
    } else if (session.role === MEDISYS_CONFIG.ROLES.MEDICO) {
      await renderMedico();
    } else if (session.role === MEDISYS_CONFIG.ROLES.ADMIN) {
      await renderAdmin();
    }
  }

  populateEspecialidades();
  toggleEspecialidadField();
  const todayStr = new Date().toISOString().split("T")[0];
  els.fechaInput.min = todayStr;
  els.fechaInput.value = todayStr;

  els.tabLogin.addEventListener("click", () => switchAuthTab("login"));
  els.tabRegister.addEventListener("click", () => switchAuthTab("register"));
  els.regRole.addEventListener("change", toggleEspecialidadField);

  els.loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const res = await MediSysAuth.login({
      documento: els.loginDocumento.value,
      password: els.loginPassword.value
    });
    if (!res.ok) return showAlert(res.error, "error");
    els.loginForm.reset();
    showAlert(`Bienvenido, ${res.user.nombre}.`, "success");
    await renderWorkspace();
  });

  els.registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const res = await MediSysAuth.createAccount({
      role: els.regRole.value,
      especialidadId: els.regEspecialidad.value,
      documento: els.regDocumento.value,
      nombre: els.regNombre.value,
      telefono: els.regTelefono.value,
      password: els.regPassword.value
    });
    if (!res.ok) return showAlert(res.error, "error");
    els.registerForm.reset();
    toggleEspecialidadField();
    showAlert(`Cuenta creada correctamente. Bienvenido, ${res.user.nombre}.`, "success");
    await renderWorkspace();
  });

  els.btnLogout.addEventListener("click", async () => {
    MediSysAuth.logout();
    showAlert("Sesión cerrada correctamente.", "info");
    await renderWorkspace();
  });

  els.especialidadSelect.addEventListener("change", renderSlots);
  els.fechaInput.addEventListener("change", renderSlots);

  els.bookingForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const res = await MediSysStore.createCita({
      especialidadId: els.especialidadSelect.value,
      fecha: els.fechaInput.value,
      hora: selectedHora
    });
    if (!res.ok) return showAlert(res.error, "error");
    showAlert(`Cita ${res.cita.codigo} agendada correctamente en estado Pendiente.`, "success");
    await renderSlots();
    await renderPaciente();
  });

  els.adminFiltroEstado.addEventListener("change", renderAdmin);
  els.btnCloseModal.addEventListener("click", () => els.historyModal.classList.add("hidden"));
  els.historyModal.addEventListener("click", (e) => {
    if (e.target === els.historyModal) els.historyModal.classList.add("hidden");
  });

  // Agente MS: reglas de negocio y registro de eventos en vivo
  const sessionEvents = [];

  function recordAgentEvent(type, detail) {
    const entry = {
      time: new Date().toLocaleTimeString("es-CO", { hour12: false }),
      type,
      detail
    };
    sessionEvents.unshift(entry);
    renderAgentEvents();
  }

  function renderAgentEvents() {
    if (!els.botEventsList) return;
    if (!sessionEvents.length) {
      els.botEventsList.innerHTML = `<p class="text-slate-400 text-center py-4">Aún no se han registrado eventos en esta sesión.</p>`;
      return;
    }
    els.botEventsList.innerHTML = "";
    sessionEvents.slice(0, 20).forEach((ev) => {
      const item = document.createElement("div");
      item.className = "p-2.5 rounded-xl bg-white border border-slate-200 space-y-0.5";
      item.innerHTML = `
        <div class="flex items-center justify-between text-[11px]">
          <span class="font-bold text-teal-800">${ev.type}</span>
          <span class="text-slate-400">${ev.time}</span>
        </div>
        <p class="text-slate-700">${ev.detail}</p>
      `;
      els.botEventsList.appendChild(item);
    });
  }

  function switchBotTab(tab) {
    if (!els.botMessages || !els.botEventsList) return;
    const isChat = tab === "chat";
    els.botMessages.classList.toggle("hidden", !isChat);
    els.botChipsBar?.classList.toggle("hidden", !isChat);
    els.botForm?.classList.toggle("hidden", !isChat);
    els.botEventsList.classList.toggle("hidden", isChat);

    if (els.botTabChat) {
      els.botTabChat.className = isChat
        ? "flex-1 py-2 bg-white text-teal-900 cursor-pointer"
        : "flex-1 py-2 text-slate-500 hover:text-slate-700 cursor-pointer";
    }
    if (els.botTabEvents) {
      els.botTabEvents.className = !isChat
        ? "flex-1 py-2 bg-white text-teal-900 cursor-pointer"
        : "flex-1 py-2 text-slate-500 hover:text-slate-700 cursor-pointer";
    }
  }

  function appendBotMessage(text, fromUser = false) {
    if (!els.botMessages) return;
    const bubble = document.createElement("div");
    bubble.className = fromUser
      ? "ml-auto bg-teal-700 text-white rounded-xl p-2.5 max-w-[85%]"
      : "bg-white border border-slate-200 text-slate-700 rounded-xl p-2.5 max-w-[90%]";
    bubble.textContent = text;
    els.botMessages.appendChild(bubble);
    els.botMessages.scrollTop = els.botMessages.scrollHeight;
  }

  function responderAgente(rawText) {
    const q = String(rawText || "").toLowerCase();
    const especialidades = MEDISYS_CONFIG.ESPECIALIDADES.map((e) => e.nombre).join(", ");

    if (q.includes("regla") || q.includes("horario") || q.includes("duplic")) {
      return "Reglas activas: no se permiten fechas pasadas, un bloque horario reservado en estado Pendiente o Confirmada queda bloqueado para esa especialidad y fecha, y cada cambio se audita en historial_citas.";
    }
    if (q.includes("estado") || q.includes("cancel") || q.includes("confirm") || q.includes("atend")) {
      return "Estados válidos: Pendiente → Confirmada → Atendida (o Cancelada). Las citas Atendidas o Canceladas son terminales y no admiten más cambios.";
    }
    if (q.includes("especialidad")) {
      return `Especialidades configuradas: ${especialidades}.`;
    }
    if (q.includes("rol") || q.includes("admin") || q.includes("medico") || q.includes("médico") || q.includes("paciente")) {
      return "Roles: Paciente (agenda y cancela citas), Médico (gestiona agenda de su especialidad) y Administrador (ve KPIs, filtra y gestiona todas las citas).";
    }
    if (q.includes("evento") || q.includes("ultimo") || q.includes("último")) {
      if (!sessionEvents.length) return "Todavía no hay eventos registrados en esta sesión.";
      const last = sessionEvents[0];
      return `Último evento (${last.time}) [${last.type}]: ${last.detail}`;
    }
    return "Consulta disponible sobre: reglas de citas, estados, especialidades, roles o último evento registrado.";
  }

  const _origCreateCita = MediSysStore.createCita;
  MediSysStore.createCita = async (payload) => {
    const res = await _origCreateCita(payload);
    if (res.ok && res.cita) {
      recordAgentEvent("CITA_CREADA", `Cita ${res.cita.codigo} (${res.cita.especialidadNombre}) el ${res.cita.fecha} a las ${res.cita.hora}.`);
    }
    return res;
  };

  const _origTransition = MediSysStore.transitionState;
  MediSysStore.transitionState = async (citaId, nuevoEstado, actor, observacion) => {
    const res = await _origTransition(citaId, nuevoEstado, actor, observacion);
    if (res.ok) {
      recordAgentEvent("ESTADO_ACTUALIZADO", `Cita ID ${citaId} → ${nuevoEstado} por ${actor}.`);
    }
    return res;
  };

  els.btnToggleBot?.addEventListener("click", () => {
    els.botPanel?.classList.toggle("hidden");
  });
  els.btnCloseBot?.addEventListener("click", () => {
    els.botPanel?.classList.add("hidden");
  });
  els.botTabChat?.addEventListener("click", () => switchBotTab("chat"));
  els.botTabEvents?.addEventListener("click", () => switchBotTab("events"));

  document.querySelectorAll(".bot-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const topic = chip.dataset.botQ || chip.textContent;
      els.botPanel?.classList.remove("hidden");
      switchBotTab("chat");
      appendBotMessage(chip.textContent.trim(), true);
      appendBotMessage(responderAgente(topic), false);
    });
  });

  els.botForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const texto = els.botInput?.value.trim() || "";
    if (!texto) return;
    appendBotMessage(texto, true);
    appendBotMessage(responderAgente(texto), false);
    els.botInput.value = "";
  });

  await renderWorkspace();
});
