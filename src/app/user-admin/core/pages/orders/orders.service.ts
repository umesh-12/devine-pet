import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../../../environments/environment';
import { Endpoint } from './orders-Urls';
import { SalesReturnModel } from './orders.models';

@Injectable({
  providedIn: 'root',
})
export class OrdersService {
  SalesReturnModel: SalesReturnModel = new SalesReturnModel();

  private baseurl = environment.apiBaseUrl;
  private apiBaseUrlForProduct = environment.apiBaseUrlForProduct;

  constructor(private http: HttpClient) {}

  getMyorders(customerId: any) {
    return this.http.get(
      `${this.apiBaseUrlForProduct}${Endpoint.myorders}${customerId}`,
    );
  }

  getProductListById(id: number) {
    return this.http.get(
      `${this.apiBaseUrlForProduct}${Endpoint.productList}${id}`,
    );
  }

  cancelOrder(orderId: number, updatedBy: number) {
    return this.http.put(
      `${this.apiBaseUrlForProduct}${Endpoint.cancelOrder}?orderId=${orderId}&updatedBy=${updatedBy}`,
      {}, // PUT request मा body नचाहिने वा empty object पठाउन सकिन्छ
    );
  }

  // Order popup

  saveSalesReturn(data: any) {
    return this.http.post(
      `${this.apiBaseUrlForProduct}${Endpoint.createSalesReturn}`,
      data,
    );
  }

  getFiscalYearList() {
    return this.http.get(`${this.baseurl}${Endpoint.getallFiscalYear}`);
  }

  getreturnable(invoice: any) {
    return this.http.get(`${this.baseurl}${Endpoint.getreturnable}${invoice}`);
  }
}
