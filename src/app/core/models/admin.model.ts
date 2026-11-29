// Modelos del panel de administración (/api/admin)

export type RolUsuario = 'Administrador' | 'Agricultor' | 'Trabajador';

export const ROLES: RolUsuario[] = ['Administrador', 'Agricultor', 'Trabajador'];

export interface UsuarioAdmin {
  id: number;
  nombre: string;
  email: string;
  rol: RolUsuario;
  activo: boolean;
  telefono: string | null;
  fechaCreacion: string | null;
  /** Confirmó su correo (si no, se le puede reenviar el enlace) */
  emailVerificado: boolean;
}

export interface ResumenAdmin {
  usuariosActivos: number;
  usuariosInactivos: number;
  administradores: number;
  agricultores: number;
  trabajadoresUsuarios: number;
  fincas: number;
  hectareas: number;
  lotes: number;
  siembrasActivas: number;
  cosechaKg: number;
  trabajadoresActivos: number;
  nominasPorPagar: number;
  totalPagado: number;
}

export interface AgricultorAdmin {
  id: number;
  nombre: string;
  email: string;
  activo: boolean;
  fechaCreacion: string | null;
  fincas: number;
  hectareas: number;
  trabajadoresActivos: number;
  nominas: number;
  totalPagado: number;
}

export interface AgricultorDetalleAdmin {
  agricultor: AgricultorAdmin;
  fincas: { id: number; nombre: string; ubicacion: string; hectareas: number }[];
  trabajadores: {
    id: number;
    nombreCompleto: string;
    cedula: string;
    cargo: string | null;
    estado: string | null;
  }[];
  nominas: {
    id: number;
    trabajador: string | null;
    periodoInicio: string;
    periodoFin: string;
    totalJornales: number;
    valorTotal: number;
    estado: string | null;
  }[];
}

// ── Herramientas del administrador ──

/** Una acción en la bitácora; accion es un código que se traduce (admin.log.actions.*) */
export interface RegistroBitacora {
  id: number;
  usuarioId: number | null;
  usuarioNombre: string | null;
  accion: string;
  detalle: string | null;
  creadoEn: string;
}

/** Correo bloqueado por intentos fallidos de inicio de sesión */
export interface BloqueoLogin {
  email: string;
  fallos: number;
  hasta: string;
}

export interface SesionUsuario {
  id: number;
  dispositivo: string | null;
  iniciadaEn: string | null;
  ultimoUso: string | null;
}

export interface EnlaceEnviado {
  id: number;
  nombre: string;
  email: string;
}

/** Cómo está el sistema; cada parte puede venir en null si no se pudo consultar */
export interface EstadoSistema {
  copias: {
    cantidad: number;
    ultima: string | null;
    ultimaEn: string | null;
    ultimaBytes: number;
  } | null;
  precios: {
    hayPrecios: boolean;
    ultimaSemana: string | null;
    actualizadoEn: string | null;
    actualizando: boolean;
    ultimoIntento: string | null;
    ultimoError: string | null;
  } | null;
  servicios: { correo: boolean; clima: boolean };
  diagnostico: LimitesDiagnostico | null;
  servidor: {
    versionBaseDatos: string | null;
    arrancoEn: string;
    memoriaUsadaMb: number;
    memoriaMaximaMb: number;
  } | null;
  cuentasBloqueadas: number;
}

export interface LimitesDiagnostico {
  disponible: boolean;
  porPersona: number;
  totalDia: number;
  usadosHoy: number;
  personalizados: boolean;
}

export interface UsoAplicacion {
  semanas: { inicio: string; personas: number }[];
  /** modulo: JORNALES, COSECHAS, VENTAS... (admin.usage.modules.*) */
  registros: { modulo: string; cantidad: number }[];
  agricultoresInactivos: { id: number; nombre: string; email: string; ultimoUso: string | null }[];
  diasInactividad: number;
}

export interface Anuncio {
  titulo: string;
  mensaje: string;
  /** null = a todas las cuentas activas */
  rol: RolUsuario | null;
}
