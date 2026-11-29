const SUPABASE_URL = "https://kotuwnysxtsmpgaonwus.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_orKgUjKmV_NnLbLQTA4dHQ_nn0kQyH5";

const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const MEDISYS_CONFIG = {
  SESSION_KEY: "medisys_session_v2",
  LOCKOUT_KEY: "medisys_lockout_v2",
  MAX_FAILED_ATTEMPTS: 5,
  LOCKOUT_MINUTES: 5,
  ROLES: {
    PACIENTE: "PACIENTE",
    MEDICO: "MEDICO",
    ADMIN: "ADMIN"
  },
  ESPECIALIDADES: [
    { id: "ESP-MG", nombre: "Medicina General" },
    { id: "ESP-PED", nombre: "Pediatría" },
    { id: "ESP-CAR", nombre: "Cardiología" },
    { id: "ESP-DER", nombre: "Dermatología" },
    { id: "ESP-GIN", nombre: "Ginecología" }
  ],
  HORARIOS_BASE: [
    "08:00", "08:30", "09:00", "09:30",
    "10:00", "10:30", "11:00", "11:30",
    "14:00", "14:30", "15:00", "15:30",
    "16:00", "16:30"
  ],
  ESTADOS: ["Pendiente", "Confirmada", "Atendida", "Cancelada"]
};
