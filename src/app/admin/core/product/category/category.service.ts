import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../../../environments/environment';
import { categoryModel } from './category.models'; // अब एउटै मोडल मात्र चाहिने हुनाले
import { Endpoint } from './category-Urls';

@Injectable({
  providedIn: 'root',
})
export class CategoryService {
  private baseurl = environment.apiBaseUrl;

  // अब एउटै साझा 'productsModel' मात्र राख्ने
  categoryModel: categoryModel = new categoryModel();

  constructor(private http: HttpClient) {}

  getCategories() {
    return this.http.get(`${this.baseurl}${Endpoint.getall}`);
  }

  getCategoryById(id: number) {
    return this.http.get(`${this.baseurl}${Endpoint.getbyid}${id}`);
  }

  postCategory(data: any) {
    return this.http.post(`${this.baseurl}${Endpoint.saveCategory}`, data);
  }

  updateCategory(data: any) {
    return this.http.put(`${this.baseurl}${Endpoint.updateCategory}`, data);
  }

  deleteCategory(id: number) {
    return this.http.delete(`${this.baseurl}${Endpoint.deleteCategory}${id}`);
  }
}
