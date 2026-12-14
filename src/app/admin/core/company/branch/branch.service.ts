
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

import { Endpoint } from './branch-Urls';
import { branchModel } from './branch.models';
import { environment } from '../../../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class BranchService {
  private baseurl = environment.apiBaseUrl;

  branchModel: branchModel = new branchModel();

  constructor(private http: HttpClient) { }

  getBranchList() {
    return this.http.get(`${this.baseurl}${Endpoint.branchList}`);
  }

  saveBranch(data: any) {
    return this.http.post(`${this.baseurl}${Endpoint.saveBranch}`, data);
  }

  
  updateBranch(data: any) {
    return this.http.put(`${this.baseurl}${Endpoint.updateBranch}`, data);
  }

  getBranchById(id: number) {
    return this.http.get(`${this.baseurl}${Endpoint.branchById}${id}`);
  }

  deleteBranch(id: number) {
    return this.http.delete(`${this.baseurl}${Endpoint.deleteBranch}${id}`);
  }


}

