import { TestBed } from '@angular/core/testing';
import { KilosEnBodega } from '../../../core/models/finance.model';
import { BodegaVentasComponent } from './sales-stock';

const kilos = (siembraId: number, disponibles: number, sinCosecha: number): KilosEnBodega =>
  ({
    siembraId,
    cultivo: 'Café',
    variedad: 'Castillo',
    lote: 'Lote ' + siembraId,
    finca: 'La Esperanza',
    kgCosechados: 100,
    kgVendidos: 100 - disponibles + sinCosecha,
    kgDisponibles: disponibles,
    kgSinCosecha: sinCosecha,
    ultimaCosecha: '2026-11-01',
    finalizada: false,
  }) as KilosEnBodega;

describe('BodegaVentasComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [BodegaVentasComponent] });
  });

  it('separa lo que queda por vender de lo que se vendió de más y avisa al vender', () => {
    const fixture = TestBed.createComponent(BodegaVentasComponent);
    fixture.componentRef.setInput('bodega', [kilos(10, 0, 75), kilos(34, 260, 0)]);
    fixture.detectChanges();
    const c = fixture.componentInstance;

    expect(c.porVender().map((k) => k.siembraId)).toEqual([34]);
    expect(c.sobrevendidas().map((k) => k.siembraId)).toEqual([10]);
    expect(c.nombreBodega(c.porVender()[0])).toBe('Café Castillo');

    let vendida: KilosEnBodega | undefined;
    c.vender.subscribe((k) => (vendida = k));
    (fixture.nativeElement.querySelector('.kilos button') as HTMLButtonElement).click();
    expect(vendida?.siembraId).toBe(34);
  });
});
