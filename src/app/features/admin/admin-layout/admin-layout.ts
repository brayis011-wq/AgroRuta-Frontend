import { Component, DestroyRef, inject, signal } from '@angular/core';
import { UpperCasePipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { filter } from 'rxjs';
import { TranslatePipe } from '@ngx-translate/core';
import { AuthService } from '../../../core/services/auth.service';
import { LanguageService } from '../../../core/services/language.service';
import { ProfileService } from '../../../core/data/profile.service';
import { TemaService } from '../../../core/services/theme.service';
import { iniciales as inicialesDe } from '../../../shared/iniciales';

interface NavItem {
  ruta: string;
  icono: string;
  etiqueta: string;
}

interface NavSeccion {
  titulo: string;
  items: NavItem[];
}

const CLAVE_COLAPSADO = 'admin-menu-colapsado';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterModule, TranslatePipe, UpperCasePipe],
  templateUrl: './admin-layout.html',
  styleUrls: ['../../layout/layout.css', '../../layout/layout-movil.css', './admin-layout.css'],
})
export class AdminLayoutComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  readonly perfil = inject(ProfileService);
  readonly tema = inject(TemaService);
  readonly lang = inject(LanguageService);

  readonly usuario = this.authService.getUsuario();
  readonly colapsado = signal(leerColapsado());
  readonly cajonAbierto = signal(false);

  readonly secciones: NavSeccion[] = [
    {
      titulo: 'admin.nav.sections.panel',
      items: [
        { ruta: 'summary', icono: 'ti-layout-dashboard', etiqueta: 'admin.nav.summary' },
        { ruta: 'status', icono: 'ti-heart-rate-monitor', etiqueta: 'admin.nav.status' },
        { ruta: 'usage', icono: 'ti-chart-bar', etiqueta: 'admin.nav.usage' },
      ],
    },
    {
      titulo: 'admin.nav.sections.management',
      items: [
        { ruta: 'users', icono: 'ti-users', etiqueta: 'admin.nav.users' },
        { ruta: 'farmers', icono: 'ti-plant-2', etiqueta: 'admin.nav.farmers' },
        { ruta: 'crops', icono: 'ti-seeding', etiqueta: 'admin.nav.crops' },
        { ruta: 'inputs', icono: 'ti-flask', etiqueta: 'admin.nav.inputs' },
        { ruta: 'announcements', icono: 'ti-speakerphone', etiqueta: 'admin.nav.announcements' },
      ],
    },
    {
      titulo: 'admin.nav.sections.system',
      items: [
        { ruta: 'log', icono: 'ti-history', etiqueta: 'admin.nav.log' },
        { ruta: 'backups', icono: 'ti-database', etiqueta: 'admin.nav.backups' },
        { ruta: 'account', icono: 'ti-user-cog', etiqueta: 'admin.nav.account' },
      ],
    },
  ];

  constructor() {
    this.perfil.cargarFoto();
    // En el celular el menú se cierra solo al cambiar de página
    this.router.events
      .pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(inject(DestroyRef)),
      )
      .subscribe(() => this.cajonAbierto.set(false));
  }

  iniciales(): string {
    return inicialesDe(this.usuario?.nombre);
  }

  alternarColapsado(): void {
    const valor = !this.colapsado();
    this.colapsado.set(valor);
    try {
      localStorage.setItem(CLAVE_COLAPSADO, String(valor));
    } catch {
      /* sin almacenamiento */
    }
  }

  cerrarSesion(): void {
    this.perfil.olvidarFoto();
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }
}

function leerColapsado(): boolean {
  try {
    return localStorage.getItem(CLAVE_COLAPSADO) === 'true';
  } catch {
    return false;
  }
}
