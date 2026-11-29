import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { Trabajador } from '../../../core/models/worker.model';
import { AyudaComponent } from '../../../shared/help-tip/help-tip';
import { FechaPipe, PesosPipe } from '../../../shared/format.pipe';
import { iniciales as inicialesDe } from '../../../shared/iniciales';

/**
 * Ficha de un trabajador en el panel lateral: sus datos, el acceso al portal y lo que se puede hacer con él.
 * Solo muestra y avisa; cada acción la hace la pantalla del equipo.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-ficha-trabajador',
  standalone: true,
  imports: [TranslatePipe, PesosPipe, FechaPipe, AyudaComponent],
  templateUrl: './worker-card.html',
  styleUrls: [
    '../../crop/crop-ui.css',
    '../../crop/crop-blocks.css',
    '../../report/report-table.css',
    '../worker-ui.css',
    '../worker-panel.css',
  ],
})
export class FichaTrabajadorComponent {
  readonly trabajador = input.required<Trabajador>();
  readonly guardando = input(false);
  /** Claves de traducción del último aviso ('' si no hay) */
  readonly exito = input('');
  readonly exitoParams = input<Record<string, unknown>>({});
  readonly error = input('');

  readonly cerrar = output<void>();
  readonly registrarJornal = output<Trabajador>();
  readonly verJornales = output<Trabajador>();
  readonly verNominas = output<Trabajador>();
  readonly editar = output<Trabajador>();
  readonly cambiarCargo = output<Trabajador>();
  readonly aprobarAcceso = output<Trabajador>();
  readonly rechazarAcceso = output<Trabajador>();
  readonly reactivar = output<Trabajador>();
  readonly suspender = output<Trabajador>();
  readonly desactivar = output<Trabajador>();

  iniciales(t: Trabajador): string {
    return inicialesDe(t.nombre, t.apellido ?? null);
  }
}
