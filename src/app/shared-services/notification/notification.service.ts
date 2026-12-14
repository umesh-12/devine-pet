
import { Injectable, NgZone } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { OneSignal } from 'onesignal-ngx';

export interface AppNotification {
  id: string | number;
  title: string;
  message: string;
  createdDate: Date;
  isRead: boolean;
  data?: any;
}

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  private notificationsSubject = new BehaviorSubject<AppNotification[]>([]);
  public notifications$: Observable<AppNotification[]> = this.notificationsSubject.asObservable();

  private unreadCountSubject = new BehaviorSubject<number>(0);
  public unreadCount$: Observable<number> = this.unreadCountSubject.asObservable();

  constructor(
    private oneSignal: OneSignal,
    private ngZone: NgZone
  ) {
    this.initOneSignalForegroundListener();
  }

  // =========================================================
  // ONESIGNAL FOREGROUND REAL-TIME LISTENER
  // =========================================================
  public initOneSignalForegroundListener(): void {
    try {
      this.oneSignal.Notifications.addEventListener('foregroundWillDisplay', (event: any) => {
        const notificationData = event.getNotification();
        if (notificationData) {
          const newNotif: AppNotification = {
            id: notificationData.notificationId || Date.now(),
            title: notificationData.title || 'Notification',
            message: notificationData.body || '',
            createdDate: new Date(),
            isRead: false,
            data: notificationData.additionalData || {}
          };

          // Run inside NgZone to trigger Angular Change Detection instantly without refresh
          this.ngZone.run(() => {
            this.addNotification(newNotif);
          });
        }
      });
    } catch (e) {
      console.log('OneSignal Listener initialize error or not ready:', e);
    }
  }

  // Add notification dynamically (used when OneSignal receives or status changes)
  public addNotification(notification: AppNotification): void {
    const currentList = this.notificationsSubject.getValue();
    const updatedList = [notification, ...currentList];
    this.notificationsSubject.next(updatedList);
    this.updateUnreadCount(updatedList);
  }

  // Set initial list (e.g. fetched from API)
  public setNotifications(list: AppNotification[]): void {
    this.notificationsSubject.next(list);
    this.updateUnreadCount(list);
  }

  // Mark single notification as read
  public markAsRead(id: string | number): void {
    const currentList = this.notificationsSubject.getValue();
    const updated = currentList.map(n => n.id === id ? { ...n, isRead: true } : n);
    this.notificationsSubject.next(updated);
    this.updateUnreadCount(updated);
  }

  // Mark all as read
  public markAllAsRead(): void {
    const currentList = this.notificationsSubject.getValue();
    const updated = currentList.map(n => ({ ...n, isRead: true }));
    this.notificationsSubject.next(updated);
    this.updateUnreadCount(updated);
  }

  private updateUnreadCount(list: AppNotification[]): void {
    const unread = list.filter(n => !n.isRead).length;
    this.unreadCountSubject.next(unread);
  }

  public get currentNotifications(): AppNotification[] {
    return this.notificationsSubject.getValue();
  }
}
