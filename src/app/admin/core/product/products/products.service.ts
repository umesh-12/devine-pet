import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../../../environments/environment';
import { productsModel, productVariantModel } from './products.models';
import { Endpoint } from './products-Urls';

@Injectable({
  providedIn: 'root',
})
export class ProductsService {
  private baseurl = environment.apiBaseUrl;
  private apiBaseUrlForProduct = environment.apiBaseUrlForProduct;

  productsModel: productsModel = new productsModel();
  productVariantModel: productVariantModel = new productVariantModel();

  constructor(private http: HttpClient) {}

  getProductsList() {
    return this.http.get(`${this.apiBaseUrlForProduct}${Endpoint.products}`);
  }

  postProduct(data: any) {
    return this.http.post(
      `${this.apiBaseUrlForProduct}${Endpoint.postProducts}`,
      data,
    );
  }

  getProductById(id: number) {
    return this.http.get(
      `${this.apiBaseUrlForProduct}${Endpoint.productById}${id}`,
    );
  }

  updateProduct(product: any) {
    return this.http.put(
      `${this.apiBaseUrlForProduct}${Endpoint.updateProduct}`,
      product,
    );
  }

  deleteProduct(id: number) {
    return this.http.delete(
      `${this.apiBaseUrlForProduct}${Endpoint.deleteProduct}/${id}`,
    );
  }

  //new

  getCategoryList() {
    return this.http.get(`${this.baseurl}${Endpoint.getCategoryList}`);
  }

  getPetTypeList() {
    return this.http.get(`${this.baseurl}${Endpoint.getall}`);
  }

  getCompanyList() {
    return this.http.get(`${this.baseurl}${Endpoint.companyList}`);
  }

  getProductTypeList() {
    return this.http.get(`${this.baseurl}${Endpoint.getProductTypeList}`);
  }

  getAllBrands() {
    return this.http.get(`${this.baseurl}${Endpoint.getAllBrannds}`);
  }

  getUnitList() {
    return this.http.get(`${this.baseurl}${Endpoint.getallUnits}`);
  }


  //productVariant

  postProductVariant(data: any) {
    return this.http.post(
      `${this.apiBaseUrlForProduct}${Endpoint.productVariant}`,
      data,
    );
  }


  getProductVariant() {
    return this.http.get(`${this.apiBaseUrlForProduct}${Endpoint.productVariantList}`);
  }

  getProductVariantById(id: number) {
    return this.http.get(
      `${this.apiBaseUrlForProduct}${Endpoint.productVariantById}/${id}`,
    );
  }

  updateProductVariant(data: any, id:number) {
    return this.http.put(
      `${this.apiBaseUrlForProduct}${Endpoint.updateproductVariant}/${id}`,
      data,
    );
  }
}
