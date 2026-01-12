import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {API_ENDPOINTS} from '../constants';
import {catchError, tap, throwError} from 'rxjs';
import {TokenResponse} from './auth.interface';
import {CookieService} from 'ngx-cookie-service';
import {Router} from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  http = inject(HttpClient)
  cookieService = inject(CookieService)
  router = inject(Router)

  token: string | null = null;
  refreshToken: string | null = null;

  get isAuth(): boolean {
    if(!this.token){
      this.token = this.cookieService.get('token')
      this.refreshToken = this.cookieService.get('refreshToken')
    }
    return !!this.token
  }

  login(payload: {username: string, password: string}) {
    const fd = new FormData();

    fd.append('username', payload.username);
    fd.append('password', payload.password);

    return this.http.post<TokenResponse>(API_ENDPOINTS.AUTH_TOKEN, fd)
      .pipe(
        tap(value => this.saveTokens(value)
          )
      )
  }

  refreshAuthToken() {
    return this.http.post<TokenResponse>(API_ENDPOINTS.REFRESH_TOKEN,
      {
        refresh_token: this.refreshToken
      }
      ).pipe(
         tap(value => this.saveTokens(value)),
            catchError(err => {
              this.logout()
              return throwError(err)
            })
    )
  }

  logout() {
    this.cookieService.deleteAll()
    this.refreshToken = null;
    this.token = null;

    this.router.navigate(['/login']);

    return this.http.post(API_ENDPOINTS.LOGOUT, {})
  }


  saveTokens(res: TokenResponse) {
    this.token = res.access_token
    this.refreshToken = res.refresh_token

    this.cookieService.set('token', this.token);
    this.cookieService.set('refreshToken', this.refreshToken);
  }

}
