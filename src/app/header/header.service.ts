import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { appointModel } from './header.models';

export class Endpoint {
  static category = '/api/Category/getall';
  static saveBookAppointment = '/api/Appointment/bookappointment';
  static notification = '/api/Notification?userId=';
  static readNotification = '/api/Notification/{notificationId}/read';
  static markAllRead = '/api/Notification/mark-all-read?userId='; // Added endpoint

  static getPromotionList = '/api/Promotion/home-banners';
  static branchList = '/api/Branch/getall';
}

@Injectable({
  providedIn: 'root',
})
export class HeaderService {
  private baseurl = environment.apiBaseUrl;
  private apiBaseUrlForProduct = environment.apiBaseUrlForProduct;
  appointModel: appointModel = new appointModel();

  constructor(private http: HttpClient) {}

  getCategories(): Observable<any> {
    return this.http.get(`${this.baseurl}${Endpoint.category}`);
  }

  saveBookAppointment(data: any): Observable<any> {
    return this.http.post(
      `${this.baseurl}${Endpoint.saveBookAppointment}`,
      data,
    );
  }

  // Fetch notifications for a specific user
  getNotification(userId: number): Observable<any> {
    return this.http.get(
      `${this.apiBaseUrlForProduct}${Endpoint.notification}${userId}`,
    );
  }

  // Mark a single notification as read on the backend
  markNotificationAsRead(notificationId: number): Observable<any> {
    const url =
      `${this.apiBaseUrlForProduct}${Endpoint.readNotification}`.replace(
        '{notificationId}',
        notificationId.toString(),
      );
    return this.http.post(url, {});
  }

  // Mark all notifications as read for a specific user
  markAllNotificationsRead(userId: number): Observable<any> {
    return this.http.post(
      `${this.apiBaseUrlForProduct}${Endpoint.markAllRead}${userId}`,
      {},
    );
  }

  getPromotionById(branchId: number) {
    return this.http.get(
      `${this.baseurl}${Endpoint.getPromotionList}?branchId=${branchId}`,
    );
  }

  getBranchList() {
    return this.http.get(`${this.baseurl}${Endpoint.branchList}`);
  }
}
