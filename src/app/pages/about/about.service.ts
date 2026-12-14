import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Endpoint } from './about-Urls';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AboutService {
  private baseurl = environment.apiBaseUrl;
  constructor(private http: HttpClient) {}

  getCategories() {
    return this.http.get(`${this.baseurl}${Endpoint.category}`);
  }
}
