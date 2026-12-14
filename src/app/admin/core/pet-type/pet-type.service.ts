import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { petTypeModel } from './pet-type.models';
import { Endpoint } from './pet-type-Urls';

@Injectable({
  providedIn: 'root',
})
export class PetTypeService {
  private baseurl = environment.apiBaseUrl;

  petTypeModel: petTypeModel = new petTypeModel();

  constructor(private http: HttpClient) {}

  getPetTypeList() {
    return this.http.get(`${this.baseurl}${Endpoint.getall}`);
  }

  postPetType(data: any) {
    return this.http.post(`${this.baseurl}${Endpoint.savePetType}`, data);
  }

  getPetTypeById(id: number) {
    return this.http.get(`${this.baseurl}${Endpoint.getbyid}${id}`);
  }

  deletePetType(id: number) {
    return this.http.delete(`${this.baseurl}${Endpoint.deletePetType}${id}`);
  }

  updatePetType(petType: any){
    // petType भित्र नै id छ (उदा: { petTypeId: 1, name: 'Dog' })
    return this.http.put(`${this.baseurl}${Endpoint.updatePetType}`, petType);
  }

  updatePetTypeStatus(id: number, isActive: boolean) {
    return this.http.put(`${this.baseurl}${Endpoint.updateStatus}${id}`, {
      isActive,
    });
  }
}
