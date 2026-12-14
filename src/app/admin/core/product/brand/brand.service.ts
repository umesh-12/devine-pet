import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../../../environments/environment';
import { brandModel } from './brand.models';
import { Endpoint } from './brand-Urls';

@Injectable({
  providedIn: 'root',
})
export class BrandService {
  private baseurl = environment.apiBaseUrl;

  brandModel: brandModel = new brandModel();

  constructor(private http: HttpClient) {}

  getAllBrands() {
    return this.http.get(`${this.baseurl}${Endpoint.getAll}`);
  }

  getBrandById(id: number) {
    return this.http.get(`${this.baseurl}${Endpoint.getbyid}${id}`);
  }

  postBrand(data: any) {
    return this.http.post(`${this.baseurl}${Endpoint.postBrand}`, data);
  }

  updateBrand(brand: any) {
    // brand भित्र नै id छ (उदा: { brandId: 1, name: 'Dog' })
    return this.http.put(`${this.baseurl}${Endpoint.updateBrand}`, brand);
  }

  deleteBrand(id: number) {
    return this.http.delete(`${this.baseurl}${Endpoint.deleteBrand}${id}`);
  }
}
