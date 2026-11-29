import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { AdminUsuariosComponent } from './admin-users';
import { AdminService } from '../data/admin.service';
import { AuthService } from '../../../core/services/auth.service';
import { UsuarioAdmin } from '../../../core/models/admin.model';

const u = (
  id: number,
  nombre: string,
  rol: any,
  activo = true,
  emailVerificado = true,
): UsuarioAdmin => ({
  id,
  nombre,
  email: `${nombre.toLowerCase()}@agroruta.com`,
  rol,
  activo,
  telefono: null,
  fechaCreacion: '2026-01-10T10:00:00',
  emailVerificado,
});

describe('AdminUsuariosComponent', () => {
  let fixture: ComponentFixture<AdminUsuariosComponent>;
  let component: AdminUsuariosComponent;
  let adminSvc: any;

  const lista = [
    u(1, 'Admin', 'Administrador'),
    u(3, 'Ana', 'Agricultor'),
    u(4, 'Luis', 'Trabajador', false),
  ];

  beforeEach(async () => {
    adminSvc = {
      usuarios: vi.fn().mockReturnValue(of(lista)),
      cambiarEstado: vi.fn(),
      cambiarRol: vi.fn(),
      bloqueadas: vi
        .fn()
        .mockReturnValue(
          of([{ email: 'beto@agroruta.com', fallos: 10, hasta: '2026-11-28T21:30:00Z' }]),
        ),
      desbloquear: vi.fn().mockReturnValue(of(undefined)),
      sesiones: vi.fn().mockReturnValue(
        of([
          {
            id: 9,
            dispositivo: 'Chrome · Windows',
            iniciadaEn: null,
            ultimoUso: '2026-11-28T20:00:00Z',
          },
        ]),
      ),
      cerrarSesiones: vi.fn().mockReturnValue(of({ cerradas: 1 })),
      enviarRestablecimiento: vi
        .fn()
        .mockReturnValue(of({ id: 3, nombre: 'Ana', email: 'ana@agroruta.com' })),
      reenviarVerificacion: vi
        .fn()
        .mockReturnValue(of({ id: 3, nombre: 'Ana', email: 'ana@agroruta.com' })),
    };
    await TestBed.configureTestingModule({
      imports: [AdminUsuariosComponent],
      providers: [
        { provide: AdminService, useValue: adminSvc },
        { provide: AuthService, useValue: { getUsuario: () => ({ id: 1, rol: 'Administrador' }) } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(AdminUsuariosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('loads all users', () => {
    expect(component.usuarios.length).toBe(3);
    expect(component.cargando).toBe(false);
  });

  it('filters by text, role and status', () => {
    component.busqueda = 'an';
    expect(component.filtrados.map((x) => x.id)).toEqual([3]);
    component.busqueda = '';
    component.filtroRol = 'Trabajador';
    expect(component.filtrados.map((x) => x.id)).toEqual([4]);
    component.filtroRol = '';
    component.filtroEstado = 'activos';
    expect(component.filtrados.map((x) => x.id)).toEqual([1, 3]);
  });

  it('recognizes the logged-in admin', () => {
    expect(component.esYo(lista[0])).toBe(true);
    expect(component.esYo(lista[1])).toBe(false);
  });

  it('asks for confirmation before changing a role and keeps the select unchanged', () => {
    const select = { value: 'Trabajador' } as HTMLSelectElement;
    component.pedirCambioRol(lista[1], 'Trabajador', select);
    expect(select.value).toBe('Agricultor');
    expect(component.pendiente).toEqual({ usuario: lista[1], tipo: 'rol', rol: 'Trabajador' });
    expect(adminSvc.cambiarRol).not.toHaveBeenCalled();
  });

  it('saves the role after confirming and updates the row', () => {
    adminSvc.cambiarRol.mockReturnValue(of({ ...lista[1], rol: 'Trabajador' }));
    component.pedirCambioRol(lista[1], 'Trabajador', { value: '' } as HTMLSelectElement);
    component.confirmar();
    expect(adminSvc.cambiarRol).toHaveBeenCalledWith(3, 'Trabajador');
    expect(component.usuarios.find((x) => x.id === 3)!.rol).toBe('Trabajador');
    expect(component.pendiente).toBeNull();
    expect(component.mensaje?.tipo).toBe('ok');
  });

  it('toggles the status after confirming', () => {
    adminSvc.cambiarEstado.mockReturnValue(of({ ...lista[2], activo: true }));
    component.pedirCambioEstado(lista[2]);
    component.confirmar();
    expect(adminSvc.cambiarEstado).toHaveBeenCalledWith(4, true);
    expect(component.usuarios.find((x) => x.id === 4)!.activo).toBe(true);
  });

  it('shows the backend message when the change is rejected', () => {
    adminSvc.cambiarEstado.mockReturnValue(
      throwError(() => ({
        status: 422,
        error: { message: 'Debe quedar al menos un administrador activo.' },
      })),
    );
    component.pedirCambioEstado(lista[1]);
    component.confirmar();
    expect(component.mensaje).toEqual({
      tipo: 'error',
      texto: 'Debe quedar al menos un administrador activo.',
    });
  });

  it('cancel closes the dialog without saving', () => {
    component.pedirCambioEstado(lista[1]);
    component.cancelar();
    expect(component.pendiente).toBeNull();
    expect(adminSvc.cambiarEstado).not.toHaveBeenCalled();
  });

  it('lists locked accounts and unlocks them', () => {
    expect(component.bloqueadas.length).toBe(1);
    component.desbloquear(component.bloqueadas[0]);
    expect(adminSvc.desbloquear).toHaveBeenCalledWith('beto@agroruta.com');
    expect(component.bloqueadas.length).toBe(0);
    expect(component.mensaje?.tipo).toBe('ok');
  });

  it('opens the tools of a user with their sessions and closes them', () => {
    component.abrirHerramientas(lista[1]);
    expect(adminSvc.sesiones).toHaveBeenCalledWith(3);
    expect(component.herramientas?.sesiones?.length).toBe(1);

    component.cerrarSesiones(lista[1]);
    expect(adminSvc.cerrarSesiones).toHaveBeenCalledWith(3);
    expect(component.herramientas?.sesiones).toEqual([]);

    component.enviarRestablecimiento(lista[1]);
    expect(adminSvc.enviarRestablecimiento).toHaveBeenCalledWith(3);
    expect(component.mensaje?.tipo).toBe('ok');
  });

  it('does not offer to close your own sessions', () => {
    component.abrirHerramientas(lista[0]);
    fixture.detectChanges();
    const texto = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(component.esYo(lista[0])).toBe(true);
    expect(texto).not.toContain('admin.users.tools.closeAll');
  });
});
