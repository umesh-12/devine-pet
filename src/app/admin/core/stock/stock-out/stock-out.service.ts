import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';

import { stockOutModel } from './stock-out.models';
import { Endpoint } from './stock-out-Urls';
import { environment } from '../../../../../environments/environment';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class StockOutService {
  private baseurl = environment.apiBaseUrl;

  stockOutModel: stockOutModel = new stockOutModel();

  constructor(private http: HttpClient) {}

  saveStockOut(data: any) {
    return this.http.post(`${this.baseurl}${Endpoint.saveStockOut}`, data);
  }

  getStockOutList(branchId: number, fiscalYearId: number) {
    return this.http.get(
      `${this.baseurl}${Endpoint.getStockOutList}?branchId=${branchId}&fiscalYearId=${fiscalYearId}`,
    );
  }

  getStockById(stockOutId: number) {
    return this.http.get(
      `${this.baseurl}${Endpoint.getStockOutList}/${stockOutId}`,
    );
  }

  getStockOutReason() {
    return this.http.get(`${this.baseurl}${Endpoint.getStockOutReason}`);
  }

  getBranchList() {
    return this.http.get(`${this.baseurl}${Endpoint.branchList}`);
  }

  getFiscalYearList() {
    return this.http.get(`${this.baseurl}${Endpoint.getall}`);
  }

  getProductsList() {
    return this.http.get(`${this.baseurl}${Endpoint.products}`);
  }

  getProductVariant() {
    return this.http.get(`${this.baseurl}${Endpoint.productVariantList}`);
  }

  getProductBatchList() {
    return this.http.get(`${this.baseurl}${Endpoint.getProductBatchList}`);
  }

  availablebatchproduct(productId: number, branchId:number, fiscalYearId: number) {
    return this.http.get(
      `${this.baseurl}${Endpoint.availablebatchproduct}/${productId}?branchId=${branchId}&fiscalYearId=${fiscalYearId}`,
    );
  }
}
