import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { AdminService } from '../data/admin.service';
import { LanguageService } from '../../../core/services/language.service';
import { UsoAplicacion } from '../../../core/models/admin.model';
import { formatoFecha, formatoNumero } from '../../../shared/format';

/** Uso de la aplicación: personas por semana, registros por módulo y agricultores que dejaron de entrar. */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-admin-uso',
  standalone: true,
  imports: [RouterLink, TranslatePipe],
  templateUrl: './admin-usage.html',
  styleUrls: [
    '../../../shared/styles/panel-page.css',
    '../../../shared/styles/panel-page-2.css',
    '../admin-tools.css',
  ],
})
export class AdminUsoComponent implements OnInit {
  private readonly admin = inject(AdminService);
  private readonly lang = inject(LanguageService);

  readonly uso = signal<UsoAplicacion | null>(null);
  readonly cargando = signal(true);
  readonly error = signal(false);

  readonly maxPersonas = computed(() =>
    Math.max(1, ...(this.uso()?.semanas.map((s) => s.personas) ?? [0])),
  );
  readonly maxRegistros = computed(() =>
    Math.max(1, ...(this.uso()?.registros.map((r) => r.cantidad) ?? [0])),
  );

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.error.set(false);
    this.admin.uso().subscribe({
      next: (u) => {
        this.uso.set(u);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set(true);
        this.cargando.set(false);
      },
    });
  }

  /** Ancho de la barra en %, con un mínimo para que un valor pequeño se vea */
  ancho(valor: number, maximo: number): number {
    return valor <= 0 ? 0 : Math.max(3, Math.round((valor / maximo) * 100));
  }

  fecha(v: string | null): string {
    return formatoFecha(v, this.lang.current());
  }

  num(v: number): string {
    return formatoNumero(v, this.lang.current());
  }
}
