import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

import { environment } from '../../../../../../../environments/environment';
import { headerModel } from './page-header-model';
import { Observable } from 'rxjs';
// import { Endpoint } from './page-header-Urls';
export class Endpoint {
  static notification = '/api/Notification?userId=';
  static readNotification = '/api/Notification/{notificationId}/read';
  static markAllRead = '/api/Notification/mark-all-read?userId=';
  static unread = '/api/Notification/unread-count?userId=';
}
@Injectable({
  providedIn: 'root',
})
export class PageHeaderService {
  private baseurl = environment.apiBaseUrl;
  private apiBaseUrlForProduct = environment.apiBaseUrlForProduct;

  headerModel: headerModel = new headerModel();

  constructor(private http: HttpClient) {}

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

  // Get unread notification count for a specific user
  getUnreadNotificationCount(userId: number): Observable<any> {
    return this.http.get(
      `${this.apiBaseUrlForProduct}${Endpoint.unread}${userId}`,
    );
  }

}
