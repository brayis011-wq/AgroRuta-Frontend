import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Pagina } from '../../../core/models/page.model';
import { environment } from '../../../../environments/environment';
import {
  AgricultorAdmin,
  AgricultorDetalleAdmin,
  Anuncio,
  BloqueoLogin,
  EnlaceEnviado,
  EstadoSistema,
  LimitesDiagnostico,
  RegistroBitacora,
  ResumenAdmin,
  RolUsuario,
  SesionUsuario,
  UsoAplicacion,
  UsuarioAdmin,
} from '../../../core/models/admin.model';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly http = inject(HttpClient);
  private readonly api = `${environment.apiUrl}/api/admin`;

  resumen(): Observable<ResumenAdmin> {
    return this.http.get<ResumenAdmin>(`${this.api}/summary`);
  }

  usuarios(): Observable<UsuarioAdmin[]> {
    return this.http.get<UsuarioAdmin[]>(`${this.api}/users`);
  }

  cambiarEstado(id: number, activo: boolean): Observable<UsuarioAdmin> {
    return this.http.patch<UsuarioAdmin>(`${this.api}/users/${id}/status`, { activo });
  }

  cambiarRol(id: number, rol: RolUsuario): Observable<UsuarioAdmin> {
    return this.http.patch<UsuarioAdmin>(`${this.api}/users/${id}/role`, { rol });
  }

  agricultores(): Observable<AgricultorAdmin[]> {
    return this.http.get<AgricultorAdmin[]>(`${this.api}/farmers`);
  }

  agricultor(id: number): Observable<AgricultorDetalleAdmin> {
    return this.http.get<AgricultorDetalleAdmin>(`${this.api}/farmers/${id}`);
  }

  // ── Herramientas ──

  bitacora(pagina: number, accion: string | null): Observable<Pagina<RegistroBitacora>> {
    let params = new HttpParams().set('page', pagina);
    if (accion) params = params.set('accion', accion);
    return this.http.get<Pagina<RegistroBitacora>>(`${this.api}/log`, { params });
  }

  accionesBitacora(): Observable<string[]> {
    return this.http.get<string[]>(`${this.api}/log/actions`);
  }

  bloqueadas(): Observable<BloqueoLogin[]> {
    return this.http.get<BloqueoLogin[]>(`${this.api}/locked`);
  }

  desbloquear(email: string): Observable<void> {
    return this.http.delete<void>(`${this.api}/locked`, { params: { email } });
  }

  sesiones(id: number): Observable<SesionUsuario[]> {
    return this.http.get<SesionUsuario[]>(`${this.api}/users/${id}/sessions`);
  }

  cerrarSesiones(id: number): Observable<{ cerradas: number }> {
    return this.http.delete<{ cerradas: number }>(`${this.api}/users/${id}/sessions`);
  }

  enviarRestablecimiento(id: number): Observable<EnlaceEnviado> {
    return this.http.post<EnlaceEnviado>(`${this.api}/users/${id}/password-reset`, {});
  }

  reenviarVerificacion(id: number): Observable<EnlaceEnviado> {
    return this.http.post<EnlaceEnviado>(`${this.api}/users/${id}/verification`, {});
  }

  estado(): Observable<EstadoSistema> {
    return this.http.get<EstadoSistema>(`${this.api}/system`);
  }

  uso(): Observable<UsoAplicacion> {
    return this.http.get<UsoAplicacion>(`${this.api}/usage`);
  }

  anunciar(anuncio: Anuncio): Observable<{ enviados: number; rol: string | null }> {
    return this.http.post<{ enviados: number; rol: string | null }>(
      `${this.api}/announcements`,
      anuncio,
    );
  }

  limitesDiagnostico(): Observable<LimitesDiagnostico> {
    return this.http.get<LimitesDiagnostico>(`${this.api}/diagnosis-limits`);
  }

  cambiarLimitesDiagnostico(porPersona: number, totalDia: number): Observable<LimitesDiagnostico> {
    return this.http.put<LimitesDiagnostico>(`${this.api}/diagnosis-limits`, {
      porPersona,
      totalDia,
    });
  }
}
