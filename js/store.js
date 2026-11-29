const MediSysStore = (() => {
  function mapCitaRow(row) {
    return {
      id: row.id,
      codigo: row.codigo,
      especialidadId: row.especialidad_id,
      especialidadNombre: row.especialidad_nombre,
      fecha: row.fecha,
      hora: row.hora,
      documento: row.documento_paciente,
      pacienteNombre: row.paciente_nombre,
      telefono: row.paciente_telefono,
      estado: row.estado,
      creadaEn: row.creada_en
    };
  }

  async function listCitas(filtroEstado = "TODOS") {
    let query = supabaseClient
      .from("citas")
      .select("*")
      .order("fecha", { ascending: true })
      .order("hora", { ascending: true });

    if (filtroEstado && filtroEstado !== "TODOS") {
      query = query.eq("estado", filtroEstado);
    }

    const { data, error } = await query;
    if (error) {
      console.error("Error listando citas:", error);
      return [];
    }
    return (data || []).map(mapCitaRow);
  }

  async function listCitasByPaciente(documento) {
    const { data, error } = await supabaseClient
      .from("citas")
      .select("*")
      .eq("documento_paciente", String(documento || "").trim())
      .order("fecha", { ascending: false })
      .order("hora", { ascending: true });

    if (error) {
      console.error("Error listando citas del paciente:", error);
      return [];
    }
    return (data || []).map(mapCitaRow);
  }

  async function getOccupiedSlots(especialidadId, fecha) {
    if (!especialidadId || !fecha) return [];
    const { data, error } = await supabaseClient
      .from("citas")
      .select("hora")
      .eq("especialidad_id", especialidadId)
      .eq("fecha", fecha)
      .in("estado", ["Pendiente", "Confirmada"]);

    if (error) {
      console.error("Error consultando horarios:", error);
      return [];
    }
    return (data || []).map((r) => r.hora);
  }

  async function createCita({ especialidadId, fecha, hora }) {
    const session = MediSysAuth.getSession();
    if (!session) {
      return { ok: false, error: "Debes iniciar sesión para agendar una cita." };
    }
    if (!especialidadId || !fecha || !hora) {
      return { ok: false, error: "Selecciona especialidad, fecha y horario disponible." };
    }

    const today = new Date().toISOString().split("T")[0];
    if (fecha < today) {
      return { ok: false, error: "No puedes agendar citas en fechas anteriores a hoy." };
    }

    const espObj = MEDISYS_CONFIG.ESPECIALIDADES.find((e) => e.id === especialidadId);
    const especialidadNombre = espObj ? espObj.nombre : especialidadId;
    const codigo = `MS-${Date.now().toString().slice(-6)}`;

    const { data: citaInsertada, error } = await supabaseClient
      .from("citas")
      .insert({
        codigo,
        especialidad_id: especialidadId,
        especialidad_nombre: especialidadNombre,
        fecha,
        hora,
        documento_paciente: session.documento,
        paciente_nombre: session.nombre,
        paciente_telefono: session.telefono,
        estado: "Pendiente"
      })
      .select()
      .single();

    if (error) {
      if (error.code === "23505") {
        return { ok: false, error: "Ese horario acaba de ser reservado por otro paciente. Elige otro bloque." };
      }
      return { ok: false, error: `No se pudo registrar la cita: ${error.message}` };
    }

    await supabaseClient.from("historial_citas").insert({
      cita_id: citaInsertada.id,
      estado_anterior: null,
      estado_nuevo: "Pendiente",
      observacion: "Solicitud de cita registrada por el paciente.",
      actor: `${session.nombre} (Paciente)`
    });

    return { ok: true, cita: mapCitaRow(citaInsertada) };
  }

  async function transitionState(citaId, nuevoEstado, actor, observacion) {
    const { data: actual, error: fetchErr } = await supabaseClient
      .from("citas")
      .select("*")
      .eq("id", citaId)
      .single();

    if (fetchErr || !actual) {
      return { ok: false, error: "No se encontró la cita solicitada." };
    }

    const transicionesValidas = {
      Pendiente: ["Confirmada", "Cancelada"],
      Confirmada: ["Atendida", "Cancelada"],
      Atendida: [],
      Cancelada: []
    };

    const permitidos = transicionesValidas[actual.estado] || [];
    if (!permitidos.includes(nuevoEstado)) {
      return {
        ok: false,
        error: `No se permite cambiar de "${actual.estado}" a "${nuevoEstado}".`
      };
    }

    const { error: updateErr } = await supabaseClient
      .from("citas")
      .update({
        estado: nuevoEstado,
        actualizada_en: new Date().toISOString()
      })
      .eq("id", citaId);

    if (updateErr) {
      return { ok: false, error: `Error actualizando estado: ${updateErr.message}` };
    }

    await supabaseClient.from("historial_citas").insert({
      cita_id: citaId,
      estado_anterior: actual.estado,
      estado_nuevo: nuevoEstado,
      observacion: observacion || `Cambio de estado a ${nuevoEstado}`,
      actor
    });

    return { ok: true };
  }

  async function getCitaHistory(citaId) {
    const { data: cita } = await supabaseClient
      .from("citas")
      .select("*")
      .eq("id", citaId)
      .single();

    const { data: historial } = await supabaseClient
      .from("historial_citas")
      .select("*")
      .eq("cita_id", citaId)
      .order("fecha", { ascending: true });

    if (!cita) return null;

    return {
      ...mapCitaRow(cita),
      historial: (historial || []).map((h) => ({
        estadoAnterior: h.estado_anterior,
        estadoNuevo: h.estado_nuevo,
        observacion: h.observacion,
        actor: h.actor,
        fecha: h.fecha
      }))
    };
  }

  async function getStats() {
    const todas = await listCitas("TODOS");
    return {
      total: todas.length,
      pendientes: todas.filter((c) => c.estado === "Pendiente").length,
      confirmadas: todas.filter((c) => c.estado === "Confirmada").length,
      atendidas: todas.filter((c) => c.estado === "Atendida").length,
      canceladas: todas.filter((c) => c.estado === "Cancelada").length
    };
  }

  return {
    listCitas,
    listCitasByPaciente,
    getOccupiedSlots,
    createCita,
    transitionState,
    getCitaHistory,
    getStats
  };
})();
