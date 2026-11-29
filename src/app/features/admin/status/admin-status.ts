import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { AdminService } from '../data/admin.service';
import { LanguageService } from '../../../core/services/language.service';
import { EstadoSistema } from '../../../core/models/admin.model';
import { formatoFecha, formatoFechaHora, formatoNumero } from '../../../shared/format';

/** Estado del sistema: copias, precios, servicios externos, diagnóstico con IA y servidor. */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-admin-estado',
  standalone: true,
  imports: [FormsModule, RouterLink, TranslatePipe],
  templateUrl: './admin-status.html',
  styleUrls: [
    '../../../shared/styles/panel-page.css',
    '../../../shared/styles/panel-page-2.css',
    '../admin-tools.css',
  ],
})
export class AdminEstadoComponent implements OnInit {
  private readonly admin = inject(AdminService);
  private readonly lang = inject(LanguageService);

  readonly estado = signal<EstadoSistema | null>(null);
  readonly cargando = signal(true);
  readonly error = signal(false);
  readonly guardando = signal(false);
  readonly aviso = signal<{ tipo: 'ok' | 'error'; clave: string } | null>(null);

  porPersona = 0;
  totalDia = 0;

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.error.set(false);
    this.admin.estado().subscribe({
      next: (e) => {
        this.estado.set(e);
        if (e.diagnostico) {
          this.porPersona = e.diagnostico.porPersona;
          this.totalDia = e.diagnostico.totalDia;
        }
        this.cargando.set(false);
      },
      error: () => {
        this.error.set(true);
        this.cargando.set(false);
      },
    });
  }

  limitesValidos(): boolean {
    const p = Number(this.porPersona),
      t = Number(this.totalDia);
    return Number.isInteger(p) && Number.isInteger(t) && p >= 0 && t >= 0 && t <= 5000 && p <= t;
  }

  guardarLimites(): void {
    if (!this.limitesValidos()) {
      this.aviso.set({ tipo: 'error', clave: 'admin.status.ai.invalid' });
      return;
    }
    this.guardando.set(true);
    this.admin.cambiarLimitesDiagnostico(Number(this.porPersona), Number(this.totalDia)).subscribe({
      next: (d) => {
        const e = this.estado();
        if (e) this.estado.set({ ...e, diagnostico: d });
        this.guardando.set(false);
        this.aviso.set({ tipo: 'ok', clave: 'admin.status.ai.saved' });
      },
      error: () => {
        this.guardando.set(false);
        this.aviso.set({ tipo: 'error', clave: 'admin.status.ai.invalid' });
      },
    });
  }

  fechaHora(v: string | null | undefined): string {
    return formatoFechaHora(v, this.lang.current());
  }

  fecha(v: string | null | undefined): string {
    return formatoFecha(v, this.lang.current());
  }

  num(v: number): string {
    return formatoNumero(v, this.lang.current());
  }

  /** 1,2 MB o 850 KB */
  tamano(bytes: number): string {
    if (bytes >= 1024 * 1024)
      return formatoNumero(bytes / (1024 * 1024), this.lang.current(), 1) + ' MB';
    return formatoNumero(bytes / 1024, this.lang.current()) + ' KB';
  }
}
