

import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../../../environments/environment';
import { productTypeModel } from './product-type.models';
import { Endpoint } from './product-type-Urls';

@Injectable({
  providedIn: 'root',
})
export class ProductTypeService {
  private baseurl = environment.apiBaseUrl;

  productTypeModel: productTypeModel = new productTypeModel();

  constructor(private http: HttpClient) {}

  getProductTypeList() {
    return this.http.get(`${this.baseurl}${Endpoint.getall}`);
  }

  postProductType(data: any) {
    return this.http.post(`${this.baseurl}${Endpoint.saveProductType}`, data);
  }

  getProductTypeById(id: number) {
    return this.http.get(`${this.baseurl}${Endpoint.getbyid}${id}`);
  }

  deleteProductType(id: number) {
    return this.http.delete(`${this.baseurl}${Endpoint.deleteProductType}${id}`);
  }

  updateProductType(ProductType: any){
    // ProductType भित्र नै id छ (उदा: { ProductTypeId: 1, name: 'Dog' })
    return this.http.put(`${this.baseurl}${Endpoint.updateProductType}`, ProductType);
  }

  updateProductTypeStatus(id: number, isActive: boolean) {
    return this.http.put(`${this.baseurl}${Endpoint.updateStatus}${id}`, {
      isActive,
    });
  }
}
