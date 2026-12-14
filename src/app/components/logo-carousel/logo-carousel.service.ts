
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
  import { Endpoint } from './logo-carousel-Urls';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class LogoCarouselService {
  private baseurl = environment.apiBaseUrl;


  constructor(private http: HttpClient) {}

  getAllBrands() {
    return this.http.get(`${this.baseurl}${Endpoint.getAll}`);
  }

  getBrandById(id: number) {
    return this.http.get(`${this.baseurl}${Endpoint.getbyid}${id}`);
  }


}
