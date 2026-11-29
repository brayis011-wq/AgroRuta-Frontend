import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { LanguageService } from '../../../../core/services/language.service';
import { Pendiente } from '../../../../core/offline/offline-store';
import { formatoNumero, localeDe } from '../../../../shared/format';
import { TimelineItem } from './planting-timeline';

export type FiltroHistorial = 'todo' | 'actividad' | 'fumigacion' | 'cosecha';

/**
 * Historial de la temporada en la ficha de la siembra: los registros (con su filtro) y lo anotado sin
 * señal que aún no llega al servidor. Solo muestra y avisa; editar y borrar los hace la ficha.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-historial-siembra',
  standalone: true,
  imports: [RouterLink, TranslatePipe],
  templateUrl: './planting-history.html',
  // Mismos estilos de la ficha: el historial se ve igual que antes de separarlo
  styleUrls: ['../../crop-ui.css', '../../crop-blocks.css', './planting-detail.css'],
})
export class HistorialSiembraComponent {
  private readonly lang = inject(LanguageService);

  readonly siembraId = input<number | null>(null);
  /** Registros ya filtrados, del más reciente al más antiguo */
  readonly items = input<TimelineItem[]>([]);
  /** Cuántos registros hay sin filtro (para el mensaje de "sin registros") */
  readonly total = input(0);
  readonly pendientes = input<Pendiente[]>([]);
  readonly filtro = input<FiltroHistorial>('todo');
  /** "tipo-id" del registro recién guardado, que se resalta un momento */
  readonly resaltar = input<string | null>(null);
  /** Kilos que quedan por vender de cada cosecha (0: vendida) */
  readonly quedan = input<Map<number, number>>(new Map());

  readonly filtroCambio = output<FiltroHistorial>();
  readonly editar = output<TimelineItem>();
  readonly eliminar = output<TimelineItem>();

  /** null: no se sabe todavía (se muestra Vender); 0: vendida; otro: los kilos que quedan */
  quedanDe(item: TimelineItem): number | null {
    return item.tipo === 'cosecha' && this.quedan().has(item.id)
      ? this.quedan().get(item.id)!
      : null;
  }

  icono(tipo: TimelineItem['tipo']): string {
    return { actividad: 'ti-clipboard-list', fumigacion: 'ti-spray', cosecha: 'ti-basket' }[tipo];
  }

  num(v: number | null | undefined, dec = 0): string {
    return formatoNumero(v, this.lang.current(), dec);
  }

  /** Las fechas "yyyy-MM-dd" se leen como fecha local (evita que se corra un día) */
  fmtFecha(v: string | undefined | null): string {
    if (!v) return '';
    const fecha = /^\d{4}-\d{2}-\d{2}$/.test(v) ? new Date(v + 'T00:00:00') : new Date(v);
    return new Intl.DateTimeFormat(localeDe(this.lang.current()), {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(fecha);
  }

  fechaPendiente(p: Pendiente): string {
    const f = (p.cuerpo as { fecha?: unknown } | null)?.fecha;
    return typeof f === 'string' ? f : p.creadoEn.slice(0, 10);
  }
}
