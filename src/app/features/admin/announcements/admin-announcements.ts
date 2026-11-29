import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { AdminService } from '../data/admin.service';
import { ROLES, RolUsuario } from '../../../core/models/admin.model';

/** Anuncios: un aviso en la bandeja (campana) de todas las cuentas activas o de un rol. */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-admin-anuncios',
  standalone: true,
  imports: [FormsModule, TranslatePipe],
  templateUrl: './admin-announcements.html',
  styleUrls: [
    '../../../shared/styles/panel-page.css',
    '../../../shared/styles/panel-page-2.css',
    '../admin-tools.css',
  ],
})
export class AdminAnunciosComponent {
  private readonly admin = inject(AdminService);
  private readonly translate = inject(TranslateService);

  readonly MAX_TITULO = 120;
  readonly MAX_MENSAJE = 400;
  readonly roles = ROLES;

  titulo = '';
  mensaje = '';
  rol: RolUsuario | '' = '';

  readonly confirmando = signal(false);
  readonly enviando = signal(false);
  readonly resultado = signal<{ tipo: 'ok' | 'error'; texto: string } | null>(null);

  listo(): boolean {
    const t = this.titulo.trim(),
      m = this.mensaje.trim();
    return !!t && !!m && t.length <= this.MAX_TITULO && m.length <= this.MAX_MENSAJE;
  }

  /** A quién le llega, para el texto de la confirmación */
  destino(): string {
    return this.rol
      ? this.translate.instant('enums.rol.' + this.rol)
      : this.translate.instant('admin.announce.all');
  }

  pedirConfirmacion(): void {
    if (this.listo()) this.confirmando.set(true);
  }

  enviar(): void {
    this.enviando.set(true);
    this.admin
      .anunciar({ titulo: this.titulo.trim(), mensaje: this.mensaje.trim(), rol: this.rol || null })
      .subscribe({
        next: (r) => {
          this.enviando.set(false);
          this.confirmando.set(false);
          this.resultado.set({
            tipo: 'ok',
            texto: this.translate.instant('admin.announce.sent', { count: r.enviados }),
          });
          this.titulo = '';
          this.mensaje = '';
        },
        error: () => {
          this.enviando.set(false);
          this.confirmando.set(false);
          this.resultado.set({
            tipo: 'error',
            texto: this.translate.instant('admin.announce.errors.send'),
          });
        },
      });
  }
}
