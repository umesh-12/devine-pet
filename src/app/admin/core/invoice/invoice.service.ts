import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Endpoint } from './invoice-Urls';
import { Invoice, InvoicePrintRequest } from './invoice.models';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class InvoiceService {
  public baseurl = environment.apiBaseUrl;

  constructor(private http: HttpClient) {}

  getInvoice(invoiceNo: string): Observable<any> {
    // encodeURIComponent ले '/' (slash) लाई '%2F' मा बदलेर URL बिग्रिन दिँदैन
    const encodedInvoiceNo = encodeURIComponent(invoiceNo);

    return this.http.get<any>(
      `${this.baseurl}${Endpoint.GetInvoice}${encodedInvoiceNo}`
    );
  }

  recordPrint(invoiceNo: string, printStatus: number): Observable<any> {
    const request: InvoicePrintRequest = {
      invoiceNo: invoiceNo,
      printStatus: printStatus,
    };

    // baseurl जोडियो
    return this.http.post<any>(`${this.baseurl}${Endpoint.print}`, request);
  }
}
