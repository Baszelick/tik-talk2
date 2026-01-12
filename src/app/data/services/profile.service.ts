import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Profile} from '../interfaces/profile.interface';
import {API_ENDPOINTS} from '../../constants';



@Injectable({
  providedIn: 'root'
})
export class ProfileService {

  http = inject(HttpClient);

  getTestAccounts(){
    return this.http.get<Profile[]>(API_ENDPOINTS.TEST)
  }

  getMe() {
    return this.http.get<Profile>(API_ENDPOINTS.ME)
  }




}
