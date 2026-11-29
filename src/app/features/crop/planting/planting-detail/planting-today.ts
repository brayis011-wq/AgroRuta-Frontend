import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { DecimalPipe, TitleCasePipe } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';
import { AyudaComponent } from '../../../../shared/help-tip/help-tip';
import { LanguageService } from '../../../../core/services/language.service';
import { ResumenSiembra } from '../../../../core/models/crop.model';
import { Weather } from '../../../../core/models/weather.model';
import { ConsejoClima } from '../../../../shared/weather';
import { localeDe } from '../../../../shared/format';

/** Qué tan al día van las fumigaciones de la temporada */
export interface EstadoFumigacion {
  nivel: 'verde' | 'ambar' | 'rojo';
  clave: string;
  dias: number;
}

/**
 * Condiciones de hoy en la ficha de la siembra: el clima y lo que decide (fumigar, cosechar, entrar al lote).
 * Solo muestra: la ficha le pasa los datos.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-hoy-siembra',
  standalone: true,
  imports: [DecimalPipe, TitleCasePipe, TranslatePipe, AyudaComponent],
  templateUrl: './planting-today.html',
  styleUrls: ['../../crop-ui.css', '../../crop-blocks.css', './planting-today.css'],
})
export class HoySiembraComponent {
  private readonly lang = inject(LanguageService);

  readonly clima = input<Weather | null>(null);
  readonly consejo = input<ConsejoClima | null>(null);
  /** La temporada sigue en curso (si no, no hay avisos de carencia ni de fumigación) */
  readonly activa = input(false);
  readonly resumen = input<ResumenSiembra | null>(null);
  readonly fumigacion = input<EstadoFumigacion | null>(null);

  /** "jueves 6 nov": para avisos de los próximos días */
  fmtDia(v: string | null | undefined): string {
    if (!v) return '';
    const [y, m, d] = v.split('-').map(Number);
    return new Intl.DateTimeFormat(localeDe(this.lang.current()), {
      weekday: 'long',
      day: 'numeric',
      month: 'short',
    }).format(new Date(y, m - 1, d));
  }
}
