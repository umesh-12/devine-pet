import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { Endpoint } from './appointment-Urls';
import { appointmentModel } from './appointment.models';

@Injectable({
  providedIn: 'root',
})
export class AppointmentService {
  private baseurl = environment.apiBaseUrl;

  appointmentModel: appointmentModel = new appointmentModel();

  constructor(private http: HttpClient) {}

  getAllApointment() {
    return this.http.get(`${this.baseurl}${Endpoint.getAllApointment}`);
  }

  saveBookAppointment(data: any) {
    return this.http.post(`${this.baseurl}${Endpoint.saveBookAppointment}`, data);
  }


  getAppointById(id:number) {
    return this.http.get(`${this.baseurl}${Endpoint.getAppointById}${id}`);
  }


  changeAppointStatus(data: any) {
    return this.http.put(`${this.baseurl}${Endpoint.changeAppointStatus}`, data);
  }

  cancelAppointStatus(appointmentId: number) {
    return this.http.put(`${this.baseurl}${Endpoint.cancelAppointment}?appointmentId=${appointmentId}`, {});
  }

}
// /localhost:7140/api/Appointment/cancelappointment?appointmentId=1&updatedBy=4'



// https://localhost:7140/api/cancelappointment?appointmentId=1&updatedBy=4
