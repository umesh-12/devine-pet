import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { newPromotionModel } from './new-promotion.models';
import { Endpoint } from './/new-promotion-Urls';

@Injectable({
  providedIn: 'root',
})
export class NewPromotionService {
  private apiBaseUrlForProduct = environment.apiBaseUrlForProduct;

  newPromotionModel: newPromotionModel = new newPromotionModel();

  constructor(private http: HttpClient) {}

  saveNewPromotion(data: any) {
    return this.http.post(
      `${this.apiBaseUrlForProduct}${Endpoint.saveNewPromotion}`,
      data,
    );
  }

  getNewPromotionList() {
    return this.http.get(
      `${this.apiBaseUrlForProduct}${Endpoint.getNewPromotionList}`,
    );
  }

  updateNewPromotionList(promotionId: number, data: any) {
    return this.http.put(
      `${this.apiBaseUrlForProduct}${Endpoint.updateNewPromotionList}/${promotionId}`,
      data,
    );
  }

  getById(promotionId: number,) {
    return this.http.get(
      `${this.apiBaseUrlForProduct}${Endpoint.updateNewPromotionList}/${promotionId}`,

    );
  }

  // changeOrdersStatus(data: any) {
  //   return this.http.put(`${this.apiBaseUrlForProduct}${Endpoint.changeStatus}`, data);
  // }
}
