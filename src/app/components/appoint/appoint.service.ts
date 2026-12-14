import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Endpoint } from './appoint-Urls';
import { appointModel } from './appoint.models';

// import { allUsersModel } from './all-users-models';

@Injectable({
  providedIn: 'root',
})
export class AppointService {
  private baseurl = environment.apiBaseUrl;
    appointModel: appointModel = new appointModel();

  constructor(private http: HttpClient) {}

  saveBookAppointment(data: any) {
    return this.http.post(
      `${this.baseurl}${Endpoint.saveBookAppointment}`,
      data,
    );
  }
}
