
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

import { Endpoint } from './company-Urls';
import { companyModel } from './company.models';
import { environment } from '../../../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class companyService {
  private baseurl = environment.apiBaseUrl;

  // अब एउटै साझा 'productsModel' मात्र राख्ने
  companyModel: companyModel = new companyModel();

  constructor(private http: HttpClient) { }

  getCompanyList() {
    return this.http.get(`${this.baseurl}${Endpoint.companyList}`);
  }

  postCompany(data: any) {
    return this.http.post(`${this.baseurl}${Endpoint.postCompany}`, data);
  }

  getCompanyById(id: number) {
    return this.http.get(`${this.baseurl}${Endpoint.companyById}${id}`);
  }

  deleteCompany(id: number) {
    return this.http.delete(`${this.baseurl}${Endpoint.deleteCompany}${id}`);
  }


}

