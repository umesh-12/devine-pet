import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { ordersModel } from './orders.models'; // अब एउटै मोडल मात्र चाहिने हुनाले
import { Endpoint } from './orders-Urls';

@Injectable({
  providedIn: 'root',
})
export class OrdersService {
  private baseurl = environment.apiBaseUrl;
  private apiBaseUrlForProduct = environment.apiBaseUrlForProduct;

  ordersModel: ordersModel = new ordersModel();

  constructor(private http: HttpClient) {}

  getProductListById(id: number) {
    return this.http.get(`${this.apiBaseUrlForProduct}${Endpoint.getbyid}${id}`);
  }

  // getAllOrders() {
  //   return this.http.get(`${this.baseurl}${Endpoint.GetAllOrders}`);
  // }

  getAllOrders() {
    return this.http.get(
      `${this.apiBaseUrlForProduct}${Endpoint.GetAllOrders}`,
    );
  }

  changeOrdersStatus(data: any) {
    return this.http.put(`${this.apiBaseUrlForProduct}${Endpoint.changeStatus}`, data);
  }



}
