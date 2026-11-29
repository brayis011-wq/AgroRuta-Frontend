import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { AdminService } from './data/admin.service';
import { AdminBitacoraComponent } from './log/admin-log';
import { AdminEstadoComponent } from './status/admin-status';
import { AdminUsoComponent } from './usage/admin-usage';
import { AdminAnunciosComponent } from './announcements/admin-announcements';
import { EstadoSistema, UsoAplicacion } from '../../core/models/admin.model';

const estado: EstadoSistema = {
  copias: {
    cantidad: 3,
    ultima: 'agroruta_auto.sql',
    ultimaEn: '2026-11-28T07:00:00Z',
    ultimaBytes: 2_500_000,
  },
  precios: {
    hayPrecios: true,
    ultimaSemana: '2026-11-17',
    actualizadoEn: '2026-11-24T08:00:00',
    actualizando: false,
    ultimoIntento: null,
    ultimoError: null,
  },
  servicios: { correo: true, clima: false },
  diagnostico: {
    disponible: true,
    porPersona: 15,
    totalDia: 300,
    usadosHoy: 7,
    personalizados: false,
  },
  servidor: {
    versionBaseDatos: '25',
    arrancoEn: '2026-11-28T10:00:00Z',
    memoriaUsadaMb: 210,
    memoriaMaximaMb: 512,
  },
  cuentasBloqueadas: 1,
};

const uso: UsoAplicacion = {
  semanas: [
    { inicio: '2026-11-16', personas: 2 },
    { inicio: '2026-11-23', personas: 4 },
  ],
  registros: [
    { modulo: 'JORNALES', cantidad: 12 },
    { modulo: 'VENTAS', cantidad: 0 },
  ],
  agricultoresInactivos: [{ id: 5, nombre: 'Beto', email: 'beto@x.com', ultimoUso: null }],
  diasInactividad: 30,
};

function armar<T>(componente: Type<T>, servicio: Partial<Record<keyof AdminService, unknown>>) {
  TestBed.configureTestingModule({
    imports: [componente],
    providers: [provideRouter([]), { provide: AdminService, useValue: servicio }],
  });
  const fixture = TestBed.createComponent(componente);
  fixture.detectChanges();
  return fixture;
}

describe('Herramientas del administrador', () => {
  it('la bitácora carga, filtra por acción y pasa de página', () => {
    const svc = {
      accionesBitacora: vi.fn().mockReturnValue(of(['USUARIO_ROL'])),
      bitacora: vi.fn().mockReturnValue(
        of({
          contenido: [
            {
              id: 1,
              usuarioId: 1,
              usuarioNombre: 'Carolina',
              accion: 'USUARIO_ROL',
              detalle: 'Cambió el rol de Ana a Trabajador',
              creadoEn: '2026-11-28T15:00:00',
            },
          ],
          pagina: 0,
          tamano: 20,
          total: 30,
          totalPaginas: 2,
        }),
      ),
    };
    const f = armar(AdminBitacoraComponent, svc);
    expect(f.nativeElement.textContent).toContain('Cambió el rol de Ana a Trabajador');

    f.componentInstance.accion = 'USUARIO_ROL';
    f.componentInstance.filtrar();
    expect(svc.bitacora).toHaveBeenLastCalledWith(0, 'USUARIO_ROL');

    f.componentInstance.irA(1);
    expect(svc.bitacora).toHaveBeenLastCalledWith(1, 'USUARIO_ROL');
  });

  it('el estado muestra cada parte y guarda los límites de la IA solo si son válidos', () => {
    const svc = {
      estado: vi.fn().mockReturnValue(of(estado)),
      cambiarLimitesDiagnostico: vi.fn().mockReturnValue(
        of({
          disponible: true,
          porPersona: 5,
          totalDia: 100,
          usadosHoy: 7,
          personalizados: true,
        }),
      ),
    };
    const f = armar(AdminEstadoComponent, svc);
    const c = f.componentInstance;
    expect(c.porPersona).toBe(15);
    expect(c.tamano(2_500_000)).toContain('MB');

    c.porPersona = 400;
    c.totalDia = 300;
    expect(c.limitesValidos()).toBe(false);
    c.guardarLimites();
    expect(svc.cambiarLimitesDiagnostico).not.toHaveBeenCalled();

    c.porPersona = 5;
    c.totalDia = 100;
    c.guardarLimites();
    expect(svc.cambiarLimitesDiagnostico).toHaveBeenCalledWith(5, 100);
    expect(c.estado()?.diagnostico?.personalizados).toBe(true);
    expect(c.aviso()?.tipo).toBe('ok');
  });

  it('el estado avisa si no se pudo cargar', () => {
    const f = armar(AdminEstadoComponent, {
      estado: vi.fn().mockReturnValue(throwError(() => new Error())),
    });
    expect(f.componentInstance.error()).toBe(true);
  });

  it('el uso dibuja las barras en proporción y lista a quien no ha entrado', () => {
    const f = armar(AdminUsoComponent, { uso: vi.fn().mockReturnValue(of(uso)) });
    const c = f.componentInstance;
    expect(c.maxPersonas()).toBe(4);
    expect(c.ancho(2, 4)).toBe(50);
    expect(c.ancho(0, 4)).toBe(0);
    expect(c.ancho(1, 1000)).toBe(3);
    expect(f.nativeElement.textContent).toContain('Beto');
  });

  it('el anuncio pide confirmación y se manda al rol elegido', () => {
    const svc = { anunciar: vi.fn().mockReturnValue(of({ enviados: 4, rol: 'Agricultor' })) };
    const f = armar(AdminAnunciosComponent, svc);
    const c = f.componentInstance;
    expect(c.listo()).toBe(false);

    c.titulo = 'Mantenimiento';
    c.mensaje = 'El domingo a las 6 a. m. la app estará cerrada una hora.';
    c.rol = 'Agricultor';
    c.pedirConfirmacion();
    expect(c.confirmando()).toBe(true);
    expect(svc.anunciar).not.toHaveBeenCalled();

    c.enviar();
    expect(svc.anunciar).toHaveBeenCalledWith({
      titulo: 'Mantenimiento',
      mensaje: 'El domingo a las 6 a. m. la app estará cerrada una hora.',
      rol: 'Agricultor',
    });
    expect(c.resultado()?.tipo).toBe('ok');
    expect(c.titulo).toBe('');
  });
});
