import { ChangeDetectionStrategy, Component, effect, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { MetodoCobro, Venta } from '../../../core/models/finance.model';
import { FechaPipe, PesosPipe } from '../../../shared/format.pipe';
import { hoyIso } from '../../crop/planting/stage-cycle/stage-cycle.logic';

/** Un pago (abono) que se va a anotar a una venta fiada */
export interface AbonoNuevo {
  fecha: string;
  monto: number;
  metodo: MetodoCobro;
  observaciones: string | null;
}

/**
 * Panel para cobrar una venta: lo que se debe, los abonos hechos y el formulario del abono nuevo.
 * Guardar y borrar los hace la pantalla de Ventas (este panel solo avisa).
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-cobro-venta',
  standalone: true,
  imports: [FormsModule, TranslatePipe, PesosPipe, FechaPipe],
  templateUrl: './sales-payment.html',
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
export class CobroVentaComponent {
  readonly venta = input.required<Venta>();
  readonly guardando = input(false);
  /** Clave de traducción del error del último intento, o null */
  readonly error = input<string | null>(null);

  readonly cerrar = output<void>();
  readonly registrar = output<AbonoNuevo>();
  readonly quitar = output<Venta['abonos'][number]>();

  readonly metodos: MetodoCobro[] = ['EFECTIVO', 'TRANSFERENCIA', 'CHEQUE'];
  readonly hoy = hoyIso();
  abono = {
    fecha: this.hoy,
    monto: null as number | null,
    metodo: 'EFECTIVO' as MetodoCobro,
    observaciones: '',
  };

  /** Cada vez que llega la venta (al abrir o tras un abono) se propone pagar el saldo; el método se conserva */
  private readonly alCambiarVenta = effect(() => {
    const v = this.venta();
    this.abono = {
      fecha: this.hoy,
      monto: v.saldo || null,
      metodo: this.abono.metodo,
      observaciones: '',
    };
  });

  enviar(): void {
    if (!this.abono.monto || this.abono.monto <= 0) return;
    this.registrar.emit({
      fecha: this.abono.fecha,
      monto: Number(this.abono.monto),
      metodo: this.abono.metodo,
      observaciones: this.abono.observaciones || null,
    });
  }
}
