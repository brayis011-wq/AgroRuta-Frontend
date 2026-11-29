import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { AdminService } from '../data/admin.service';
import { LanguageService } from '../../../core/services/language.service';
import { RegistroBitacora } from '../../../core/models/admin.model';
import { Pagina } from '../../../core/models/page.model';
import { formatoFechaHora } from '../../../shared/format';

/** Bitácora: lo que se hizo en el sistema, quién y cuándo, de lo más reciente a lo más antiguo. */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-admin-bitacora',
  standalone: true,
  imports: [FormsModule, TranslatePipe],
  templateUrl: './admin-log.html',
  styleUrls: [
    '../../../shared/styles/panel-page.css',
    '../../../shared/styles/panel-page-2.css',
    '../admin-tools.css',
  ],
})
export class AdminBitacoraComponent implements OnInit {
  private readonly admin = inject(AdminService);
  private readonly lang = inject(LanguageService);

  readonly datos = signal<Pagina<RegistroBitacora> | null>(null);
  readonly acciones = signal<string[]>([]);
  readonly cargando = signal(true);
  readonly error = signal(false);
  accion = '';
  pagina = 0;

  ngOnInit(): void {
    this.admin.accionesBitacora().subscribe({ next: (a) => this.acciones.set(a) });
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.error.set(false);
    this.admin.bitacora(this.pagina, this.accion || null).subscribe({
      next: (p) => {
        this.datos.set(p);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set(true);
        this.cargando.set(false);
      },
    });
  }

  filtrar(): void {
    this.pagina = 0;
    this.cargar();
  }

  irA(pagina: number): void {
    this.pagina = pagina;
    this.cargar();
  }

  fecha(v: string): string {
    return formatoFechaHora(v, this.lang.current());
  }
}
