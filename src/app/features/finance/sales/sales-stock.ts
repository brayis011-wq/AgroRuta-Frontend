import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { KilosEnBodega } from '../../../core/models/finance.model';
import { FechaPipe } from '../../../shared/format.pipe';
import { nombreBodega } from './sales-math';

/** La bodega de la cosecha: lo recogido que falta por vender, siembra por siembra. Vender lo hace Ventas. */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-bodega-ventas',
  standalone: true,
  imports: [TranslatePipe, FechaPipe],
  templateUrl: './sales-stock.html',
  styleUrls: [
    '../../crop/crop-ui.css',
    '../../crop/crop-blocks.css',
    '../../report/report-table.css',
    '../../worker/worker-ui.css',
    '../../worker/worker-panel.css',
    '../../../shared/styles/opciones.css',
    '../finance.css',
  ],
})
export class BodegaVentasComponent {
  readonly bodega = input<KilosEnBodega[]>([]);
  readonly vender = output<KilosEnBodega>();

  /** Las siembras que todavía tienen kilos por vender */
  readonly porVender = computed(() => this.bodega().filter((k) => k.kgDisponibles > 0.004));
  /** Se vendió más de lo cosechado (ventas de antes de anotar la cosecha) */
  readonly sobrevendidas = computed(() =>
    this.bodega().filter((k) => (k.kgSinCosecha ?? 0) > 0.004),
  );

  readonly nombreBodega = nombreBodega;
}
