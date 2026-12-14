import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { prefixSuffixModel } from './prefix-suffix.models';
import { Endpoint } from './prefix-suffix-Urls';
import { environment } from '../../../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class PrefixSuffixService {
  private baseurl = environment.apiBaseUrl;

  prefixSuffixModel: prefixSuffixModel = new prefixSuffixModel();

  constructor(private http: HttpClient) {}

  getPrefixSuffixList() {
    return this.http.get(`${this.baseurl}${Endpoint.getall}`);
  }

  postPrefixSuffix(data: any) {
    return this.http.post(`${this.baseurl}${Endpoint.saverefixSuffix}`, data);
  }

  // Helper alias to prevent missing function error in component
  savePrefixSuffix(data: any) {
    return this.postPrefixSuffix(data);
  }

  getPrefixSuffixById(id: number) {
    return this.http.get(`${this.baseurl}${Endpoint.getbyid}${id}`);
  }

  deletePrefixSuffix(id: number) {
    return this.http.delete(
      `${this.baseurl}${Endpoint.deletePrefixSuffix}${id}`,
    );
  }

  updatePrefixSuffix(PrefixSuffix: any) {
    return this.http.put(
      `${this.baseurl}${Endpoint.updatePrefixSuffix}`,
      PrefixSuffix,
    );
  }

  updatePrefixSuffixStatus(id: number, isActive: boolean) {
    return this.http.put(`${this.baseurl}${Endpoint.updateStatus}${id}`, {
      isActive,
    });
  }

  // Dropdowns

  getBranchList() {
    return this.http.get(`${this.baseurl}${Endpoint.branchList}`);
  }

  getVoucherTypeList() {
    return this.http.get(`${this.baseurl}${Endpoint.getVoucherTypes}`);
  }

  getFiscalYearList() {
    return this.http.get(`${this.baseurl}${Endpoint.getFiscalYears}`);
  }
}
