import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';

import { stockLedgerModel } from './stock-ledger.models';
import { Endpoint } from './stock-ledger-Urls';
import { environment } from '../../../../../environments/environment';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class StockLedgerService {
  private apiBaseUrlForProduct = environment.apiBaseUrlForProduct;
  private baseurl = environment.apiBaseUrl;

  stockLedgerModel: stockLedgerModel = new stockLedgerModel();

  constructor(private http: HttpClient) {}

  getStockLedger(filter?: stockLedgerModel): Observable<any> {
    let params = new HttpParams();

    if (filter?.branchId)
      params = params.set('branchId', filter.branchId.toString());
    if (filter?.fiscalYearId)
      params = params.set('fiscalYearId', filter.fiscalYearId.toString());
    if (filter?.productId)
      params = params.set('productId', filter.productId.toString());
    if (filter?.productVariantId)
      params = params.set(
        'productVariantId',
        filter.productVariantId.toString(),
      );
    if (filter?.productBatchId)
      params = params.set('productBatchId', filter.productBatchId.toString());

    // Date parameter haru thapidiyeko chha
    if (filter?.fromDate) params = params.set('fromDate', filter.fromDate);
    if (filter?.toDate) params = params.set('toDate', filter.toDate);

    return this.http.get(
      `${this.apiBaseUrlForProduct}${Endpoint.getStockLedger}`,
      { params },
    );
  }

  getBranchList() {
    return this.http.get(`${this.baseurl}${Endpoint.branchList}`);
  }

  getFiscalYearList() {
    return this.http.get(`${this.baseurl}${Endpoint.getall}`);
  }

  getProductsList() {
    return this.http.get(`${this.apiBaseUrlForProduct}${Endpoint.products}`);
  }

  getProductVariant() {
    return this.http.get(
      `${this.apiBaseUrlForProduct}${Endpoint.productVariantList}`,
    );
  }

  getProductBatchList() {
    return this.http.get(
      `${this.apiBaseUrlForProduct}${Endpoint.getProductBatchList}`,
    );
  }
}
