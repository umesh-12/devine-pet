
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

import { Endpoint } from './dashboard-Urls';
import {  dasboardModel } from './dashboard.models';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class DashboardService {
  private baseurl = environment.apiBaseUrl;
  private apiBaseUrlForProduct = environment.apiBaseUrlForProduct;

  dasboardModel: dasboardModel = new dasboardModel();

  constructor(private http: HttpClient) { }

  getDashboard() {
    return this.http.get(`${this.apiBaseUrlForProduct}${Endpoint.Dashboard}`);
  }


}

