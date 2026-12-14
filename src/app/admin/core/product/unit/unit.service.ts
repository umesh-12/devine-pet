
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { unitModel } from './unit.models';
import { Endpoint } from './unit-Urls';
import { environment } from '../../../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class UnitService {
  private baseurl = environment.apiBaseUrl;

  unitModel: unitModel = new unitModel();

  constructor(private http: HttpClient) {}

  getUnitList() {
    return this.http.get(`${this.baseurl}${Endpoint.getall}`);
  }

  postUnit(data: any) {
    return this.http.post(`${this.baseurl}${Endpoint.saveUnit}`, data);
  }

  getUnitById(id: number) {
    return this.http.get(`${this.baseurl}${Endpoint.getbyid}${id}`);
  }

  deleteUnit(id: number) {
    return this.http.delete(`${this.baseurl}${Endpoint.deleteUnit}${id}`);
  }

  updateUnit(unit: any){
    // unit भित्र नै id छ (उदा: { unitId: 1, name: 'Unit Name' })
    return this.http.put(`${this.baseurl}${Endpoint.updateUnit}`, unit);
  }

  updateUnitStatus(id: number, isActive: boolean) {
    return this.http.put(`${this.baseurl}${Endpoint.updateStatus}${id}`, {
      isActive,
    });
  }
}
