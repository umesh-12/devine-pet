import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../../../environments/environment';
import { Endpoint } from './product-batch-Urls';
import { productBatchModel } from './product-batch.models';

@Injectable({
  providedIn: 'root',
})
export class ProductBatchService {
  private baseurl = environment.apiBaseUrl;
  private apiBaseUrlForProduct = environment.apiBaseUrlForProduct;

  productBatchModel: productBatchModel = new productBatchModel();

  constructor(private http: HttpClient) {}

  getProductBatchList() {
    return this.http.get(`${this.apiBaseUrlForProduct}${Endpoint.getall}`);
  }

  saveProductBatch(data: any) {
    return this.http.post(
      `${this.apiBaseUrlForProduct}${Endpoint.saveProductBatch}`,
      data,
    );
  }

  getProductBatchById(id: number) {
    return this.http.get(
      `${this.apiBaseUrlForProduct}${Endpoint.getbyid}/${id}`,
    );
  }

  deleteProductBatch(id: number) {
    return this.http.delete(
      `${this.apiBaseUrlForProduct}${Endpoint.deleteProductBatch}${id}`,
    );
  }

  updateProductBatch(data: any) {
    return this.http.put(
      `${this.apiBaseUrlForProduct}${Endpoint.updateProductBatch}`,
      data,
    );
  }

  updateProductBatchStatus(id: number, isActive: boolean) {
    return this.http.put(
      `${this.apiBaseUrlForProduct}${Endpoint.updateStatus}${id}`,
      {
        isActive,
      },
    );
  }

  getProductsList() {
    return this.http.get(`${this.apiBaseUrlForProduct}${Endpoint.products}`);
  }

  getProductById(id: number) {
    return this.http.get(
      `${this.apiBaseUrlForProduct}${Endpoint.productById}${id}`,
    );
  }

  //Branch list

  getBranchList() {
    return this.http.get(`${this.baseurl}${Endpoint.branchList}`);
  }

  //Fiscal year list
  getFiscalYearList() {
    return this.http.get(`${this.baseurl}${Endpoint.getAllFiscalYear}`);
  }
}
