import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../../../environments/environment';
import { Endpoint } from './sales-return-list-Urls';

@Injectable({
  providedIn: 'root',
})
export class SalesReturnListService {
  private baseurl = environment.apiBaseUrl;

  constructor(private http: HttpClient) {}

  getAllSalesReturn(branchId: number, fiscalYearId: number) {
    return this.http.get(
      `${this.baseurl}${Endpoint.getAllReturn}${branchId}&fiscalYearId=${fiscalYearId}`,
    );
  }

  getById(id: number) {
    return this.http.get(`${this.baseurl}${Endpoint.getById}${id}`);
  }
}
