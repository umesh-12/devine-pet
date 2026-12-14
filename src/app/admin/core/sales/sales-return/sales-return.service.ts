import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../../../environments/environment';
import { SalesReturnModel } from './sales-return.models';
import { Endpoint } from './sales-return-Urls';

@Injectable({
  providedIn: 'root',
})
export class SalesReturnService {
  private apiBaseUrlForProduct = environment.apiBaseUrlForProduct;
  private baseurl = environment.apiBaseUrl;

  SalesReturnModel: SalesReturnModel = new SalesReturnModel();

  constructor(private http: HttpClient) {}

  saveSalesReturn(data: any) {
    return this.http.post(
      `${this.apiBaseUrlForProduct}${Endpoint.createSalesReturn}`,
      data,
    );
  }
  getMyorders(customerId: any) {
    return this.http.get(
      `${this.apiBaseUrlForProduct}${Endpoint.myorders}${customerId}`,
    );
  }

  getFiscalYearList() {
    return this.http.get(`${this.baseurl}${Endpoint.getallFiscalYear}`);
  }

  getreturnable(invoice: any) {
    return this.http.get(`${this.baseurl}${Endpoint.getreturnable}${invoice}`);
  }
}
