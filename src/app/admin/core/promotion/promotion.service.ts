
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { promotionModel } from './promotion.models';
import { Endpoint } from './promotion-Urls';

@Injectable({
  providedIn: 'root',
})
export class PromotionService {
  private apiBaseUrlForProduct = environment.apiBaseUrlForProduct;

  promotionModel: promotionModel = new promotionModel();

  constructor(private http: HttpClient) {}

  savePromotion(data:any) {
    return this.http.post(`${this.apiBaseUrlForProduct}${Endpoint.promotion}`, data);
  }

}
