import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

import { Endpoint } from './add-promotion-Urls';
import { addPromotionModel } from './add-promotion.models';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AddPromotionService {
  private baseurl = environment.apiBaseUrl;

  addPromotionModel: addPromotionModel = new addPromotionModel();

  constructor(private http: HttpClient) {}

  getBranchList() {
    return this.http.get(`${this.baseurl}${Endpoint.branchList}`);
  }

  savePromotion(data: any) {
    return this.http.post(`${this.baseurl}${Endpoint.savePromotion}`, data);
  }

  getPromotionList() {
    return this.http.get(`${this.baseurl}${Endpoint.getPromotionList}`);
  }

  updatePromotion(id: number, data: any) {
    return this.http.put(
      `${this.baseurl}${Endpoint.updatePromotion}/${id}`,
      data,
    );
  }

  getPromotionById(id: number) {
    return this.http.get(`${this.baseurl}${Endpoint.getPromotionById}/${id}`);
  }

  changePatch(promotionId: number, isActive: boolean, updatedBy: number = 0) {
    return this.http.patch(
      `${this.baseurl}${Endpoint.changeStatus}/${promotionId}/status?isActive=${isActive}&updatedBy=${updatedBy}`,
      null,
    );
  }

  getProductList() {
    return this.http.get(`${this.baseurl}${Endpoint.products}`);
  }

  getVariantByProductId(id: number) {
    return this.http.get(`${this.baseurl}${Endpoint.productVariantById}/${id}`);
  }

  getForAllProductVariant() {
    return this.http.get(`${this.baseurl}${Endpoint.forAllproductVariantList}`);
  }
}
