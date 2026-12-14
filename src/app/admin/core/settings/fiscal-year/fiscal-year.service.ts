

import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { FiscalYearModel } from './fiscal-year.models';
import { Endpoint } from './fiscal-year-Urls';
import { environment } from '../../../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class FiscalYearService {
  private baseurl = environment.apiBaseUrl;

  fiscalYearModel: FiscalYearModel = new FiscalYearModel();

  constructor(private http: HttpClient) {}

  getFiscalYearList() {
    return this.http.get(`${this.baseurl}${Endpoint.getall}`);
  }

  postFiscalYear(data: any) {
    return this.http.post(`${this.baseurl}${Endpoint.saveFiscalYear}`, data);
  }

  getFiscalYearById(id: number) {
    return this.http.get(`${this.baseurl}${Endpoint.getbyid}${id}`);
  }

  deleteFiscalYear(id: number) {
    return this.http.delete(`${this.baseurl}${Endpoint.deleteFiscalYear}${id}`);
  }

  updateFiscalYear(data: any){
    return this.http.put(`${this.baseurl}${Endpoint.updateFiscalYear}`, data);
  }

}
