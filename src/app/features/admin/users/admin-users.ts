import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  inject,
} from '@angular/core';

import { FormsModule } from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { AdminService } from '../data/admin.service';
import { AuthService } from '../../../core/services/auth.service';
import { LanguageService } from '../../../core/services/language.service';
import {
  BloqueoLogin,
  ROLES,
  RolUsuario,
  SesionUsuario,
  UsuarioAdmin,
} from '../../../core/models/admin.model';
import { formatoFecha, formatoFechaHora } from '../../../shared/format';
import { descargarCsv } from '../../../shared/csv';
import { mensajeDeError } from '../../../shared/error-message';

type FiltroEstado = 'todos' | 'activos' | 'inactivos';

/** Acción que espera confirmación en el diálogo. */
interface AccionPendiente {
  usuario: UsuarioAdmin;
  tipo: 'rol' | 'estado';
  rol?: RolUsuario;
  activo?: boolean;
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-admin-usuarios',
  standalone: true,
  imports: [FormsModule, TranslatePipe],
  templateUrl: './admin-users.html',
  styleUrls: [
    '../../../shared/styles/panel-page.css',
    '../../../shared/styles/panel-page-2.css',
    './admin-users.css',
    '../admin-tools.css',
  ],
})
export class AdminUsuariosComponent implements OnInit {
  private readonly adminService = inject(AdminService);
  private readonly authService = inject(AuthService);
  private readonly lang = inject(LanguageService);
  private readonly translate = inject(TranslateService);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly roles = ROLES;
  readonly miId = this.authService.getUsuario()?.id ?? null;

  usuarios: UsuarioAdmin[] = [];
  cargando = true;
  errorCarga = false;

  busqueda = '';
  filtroRol: RolUsuario | '' = '';
  filtroEstado: FiltroEstado = 'todos';

  /** Correos bloqueados por intentos fallidos de inicio de sesión */
  bloqueadas: BloqueoLogin[] = [];
  /** Panel "Más" de un usuario: sus sesiones y los enlaces por correo */
  herramientas: {
    usuario: UsuarioAdmin;
    sesiones: SesionUsuario[] | null;
    error: boolean;
  } | null = null;
  trabajando = false;

  pendiente: AccionPendiente | null = null;
  guardando = false;
  mensaje: { tipo: 'ok' | 'error'; texto: string } | null = null;

  ngOnInit(): void {
    this.cargar();
    this.cargarBloqueadas();
  }

  cargar(): void {
    this.cargando = true;
    this.errorCarga = false;
    this.adminService.usuarios().subscribe({
      next: (lista) => {
        this.usuarios = lista;
        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.errorCarga = true;
        this.cargando = false;
        this.cdr.detectChanges();
      },
    });
  }

  get filtrados(): UsuarioAdmin[] {
    const q = this.busqueda.trim().toLowerCase();
    return this.usuarios.filter((u) => {
      if (this.filtroRol && u.rol !== this.filtroRol) return false;
      if (this.filtroEstado === 'activos' && !u.activo) return false;
      if (this.filtroEstado === 'inactivos' && u.activo) return false;
      return !q || u.nombre.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
    });
  }

  esYo(u: UsuarioAdmin): boolean {
    return u.id === this.miId;
  }

  fecha(valor: string | null): string {
    return formatoFecha(valor, this.lang.current());
  }

  /** El select cambió: se pide confirmación antes de guardar. */
  pedirCambioRol(u: UsuarioAdmin, rol: RolUsuario, select: HTMLSelectElement): void {
    select.value = u.rol; // el select no cambia hasta confirmar
    if (rol === u.rol) return;
    this.pendiente = { usuario: u, tipo: 'rol', rol };
  }

  pedirCambioEstado(u: UsuarioAdmin): void {
    this.pendiente = { usuario: u, tipo: 'estado', activo: !u.activo };
  }

  cancelar(): void {
    if (!this.guardando) this.pendiente = null;
  }

  confirmar(): void {
    const p = this.pendiente;
    if (!p) return;
    this.guardando = true;
    this.mensaje = null;

    const peticion =
      p.tipo === 'rol'
        ? this.adminService.cambiarRol(p.usuario.id, p.rol!)
        : this.adminService.cambiarEstado(p.usuario.id, p.activo!);

    peticion.subscribe({
      next: (actualizado) => {
        this.usuarios = this.usuarios.map((u) => (u.id === actualizado.id ? actualizado : u));
        this.guardando = false;
        this.pendiente = null;
        this.mensaje = {
          tipo: 'ok',
          texto: this.translate.instant(
            p.tipo === 'rol'
              ? 'admin.users.done.role'
              : actualizado.activo
                ? 'admin.users.done.activated'
                : 'admin.users.done.deactivated',
            {
              name: actualizado.nombre,
              role: this.translate.instant('enums.rol.' + actualizado.rol),
            },
          ),
        };
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.guardando = false;
        this.pendiente = null;
        this.mensaje = {
          tipo: 'error',
          texto: mensajeDeError(err, this.translate.instant('admin.users.errors.save')),
        };
        this.cdr.detectChanges();
      },
    });
  }

  // ── Cuentas bloqueadas ──

  cargarBloqueadas(): void {
    this.adminService.bloqueadas().subscribe({
      next: (lista) => {
        this.bloqueadas = lista;
        this.cdr.detectChanges();
      },
    });
  }

  desbloquear(b: BloqueoLogin): void {
    this.trabajando = true;
    this.adminService.desbloquear(b.email).subscribe({
      next: () => {
        this.trabajando = false;
        this.bloqueadas = this.bloqueadas.filter((x) => x.email !== b.email);
        this.avisar('ok', this.translate.instant('admin.users.locked.done', { email: b.email }));
      },
      error: (err) => this.fallo(err),
    });
  }

  hora(v: string): string {
    return formatoFechaHora(v, this.lang.current());
  }

  // ── Panel de herramientas de un usuario ──

  abrirHerramientas(u: UsuarioAdmin): void {
    this.herramientas = { usuario: u, sesiones: null, error: false };
    this.adminService.sesiones(u.id).subscribe({
      next: (s) => {
        if (this.herramientas?.usuario.id === u.id)
          this.herramientas = { ...this.herramientas, sesiones: s };
        this.cdr.detectChanges();
      },
      error: () => {
        if (this.herramientas?.usuario.id === u.id)
          this.herramientas = { ...this.herramientas, error: true };
        this.cdr.detectChanges();
      },
    });
  }

  cerrarHerramientas(): void {
    if (!this.trabajando) this.herramientas = null;
  }

  cerrarSesiones(u: UsuarioAdmin): void {
    this.trabajando = true;
    this.adminService.cerrarSesiones(u.id).subscribe({
      next: (r) => {
        this.trabajando = false;
        if (this.herramientas) this.herramientas = { ...this.herramientas, sesiones: [] };
        this.avisar(
          'ok',
          this.translate.instant('admin.users.tools.done.closed', {
            count: r.cerradas,
            name: u.nombre,
          }),
        );
      },
      error: (err) => this.fallo(err),
    });
  }

  enviarRestablecimiento(u: UsuarioAdmin): void {
    this.trabajando = true;
    this.adminService.enviarRestablecimiento(u.id).subscribe({
      next: (r) => {
        this.trabajando = false;
        this.avisar(
          'ok',
          this.translate.instant('admin.users.tools.done.reset', { email: r.email }),
        );
      },
      error: (err) => this.fallo(err),
    });
  }

  reenviarVerificacion(u: UsuarioAdmin): void {
    this.trabajando = true;
    this.adminService.reenviarVerificacion(u.id).subscribe({
      next: (r) => {
        this.trabajando = false;
        this.avisar(
          'ok',
          this.translate.instant('admin.users.tools.done.verify', { email: r.email }),
        );
      },
      error: (err) => this.fallo(err),
    });
  }

  // ── CSV ──

  exportarCsv(): void {
    const t = (k: string) => this.translate.instant('admin.users.csv.' + k);
    descargarCsv(
      t('file'),
      [t('name'), t('email'), t('role'), t('status'), t('verified'), t('phone'), t('since')],
      this.filtrados.map((u) => [
        u.nombre,
        u.email,
        this.translate.instant('enums.rol.' + u.rol),
        this.translate.instant(u.activo ? 'admin.common.active' : 'admin.common.inactive'),
        u.emailVerificado ? t('yes') : t('no'),
        u.telefono,
        u.fechaCreacion ? u.fechaCreacion.slice(0, 10) : null,
      ]),
      this.lang.current(),
    );
  }

  private avisar(tipo: 'ok' | 'error', texto: string): void {
    this.mensaje = { tipo, texto };
    this.cdr.detectChanges();
  }

  private fallo(err: unknown): void {
    this.trabajando = false;
    this.avisar(
      'error',
      mensajeDeError(err, this.translate.instant('admin.users.tools.errors.action')),
    );
  }
}
