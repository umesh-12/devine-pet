import { Component, EventEmitter, Output, OnInit, OnDestroy, ChangeDetectorRef, NgZone } from '@angular/core';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { Router } from '@angular/router';

import { AdminloginService } from '../../../../Auth/login/adminlogin/adminlogin/adminlogin.service';
import { AuthService } from '../../../../../../shared-services/authService/auth.service';
import { CommonModule } from '@angular/common';
import { PageHeaderService } from './page-header.service';
import { OneSignalService } from '../../../../../../shared-services/oneSignal/one-signal.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-page-header',
  standalone: true,
  imports: [NgbDropdownModule, CommonModule],
  templateUrl: './page-header.component.html',
})
export class PageHeaderComponent implements OnInit, OnDestroy {
  @Output() menuToggle = new EventEmitter<void>();
  userId: number | null = null;
  userData: any;
  isLoading: boolean = false;

  // Notification State Variables
  notifications: any[] = [];
  unreadNotificationCount: number = 0;

  private notifSubscription!: Subscription;

  constructor(
    private router: Router,
    private authService: AuthService,
    private AdminloginService: AdminloginService,
    private pageHeaderService: PageHeaderService,
    private oneSignalService: OneSignalService,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone
  ) {}

  async ngOnInit(): Promise<void> {
    this.userId = this.authService.getUserId();

    if (this.userId !== null) {
      this.getUserNameById(this.userId);

      // Admin Panel मा Admin User (userId) को Notification र Unread Count fetch गर्ने
      this.fetchNotification(this.userId);
      this.fetchUnreadCount(this.userId); // 👈 Unread count API call थपिएको
      await this.oneSignalService.loginAdmin(this.userId);
    }

    // 🔔 REAL-TIME PUSH LISTENER: Customer ले order गर्दा Admin मा Instant Update हुन्छ
    this.notifSubscription = this.oneSignalService.onNotificationReceived$.subscribe((notif) => {
      console.log('[PageHeader] Instant push notification received:', notif);

      if (this.userId !== null) {
        this.ngZone.run(() => {
          this.fetchNotification(this.userId);
          this.fetchUnreadCount(this.userId); // 👈 Instant notification आउँदा count पनि sync हुन्छ
        });
      }
    });
  }

  onHamburgerClick() {
    this.menuToggle.emit();
  }

  async logout() {
    await this.oneSignalService.logout();
    this.authService.logoutAdmin();
  }

  getUserNameById(userId: number | null) {
    if (!userId) return;

    this.AdminloginService.getuserbyId(userId).subscribe({
      next: (res: any) => {
        this.userData = res;
      },
      error: (err: any) => {
        console.log(err);
      },
    });
  }

  // 🆕 Unread Count API बाट fetch गर्ने नयाँ फङ्सन
  fetchUnreadCount(ID: any) {
    if (!ID) return;
    debugger;
    this.pageHeaderService.getUnreadNotificationCount(ID).subscribe({
      next: (res: any) => {
        // Backend ले {"unreadCount": 2} वा सोझै Number वा {data: 2} पठाउँदा सबै केस मिलाइएको छ
        if (typeof res === 'number') {
          this.unreadNotificationCount = res;
        } else if (res && typeof res.unreadCount === 'number') {
          this.unreadNotificationCount = res.unreadCount;
        } else if (res && typeof res.data === 'number') {
          this.unreadNotificationCount = res.data;
        } else if (res && typeof res.count === 'number') {
          this.unreadNotificationCount = res.count;
        } else {
          this.unreadNotificationCount = 0;
        }

        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error('Error fetching unread notification count:', err);
      },
    });
  }

  fetchNotification(ID: any) {
    if (!ID) return;
    this.isLoading = true;

    this.pageHeaderService.getNotification(ID).subscribe({
      next: (res: any) => {
        const fetchedData = res?.data || res || [];
        this.notifications = Array.isArray(fetchedData) ? fetchedData : [];
        console.log('Fetched Notifications:', this.notifications);

        // API Call असफल भएको खण्डमा fallback को रूपमा स्थानीय filter प्रयोग
        if (this.unreadNotificationCount === 0 && this.notifications.length > 0) {
          const unreadItems = this.notifications.filter(
            (n) => n.isRead === false || n.isRead === 0 || n.readStatus === false,
          );
          this.unreadNotificationCount = unreadItems.length;
        }

        this.isLoading = false;
      },
      error: (err: any) => {
        console.error('Notification Error:', err);
        this.isLoading = false;
      },
    });
  }

  clearUnreadCount() {
    this.unreadNotificationCount = 0;
  }

  // 2. Recalculate unread notifications counter
  updateUnreadCount(): void {
    this.unreadNotificationCount = this.notifications.filter(
      (item) => !item.isRead,
    ).length;
  }

  // 3. Mark single notification as read
  markAsRead(notificationId: number): void {

    const item = this.notifications.find(
      (n) => n.notificationId === notificationId,
    );

    if (item && !item.isRead) {
      item.isRead = true; // Optimistic UI update
      this.updateUnreadCount();

      this.pageHeaderService.markNotificationAsRead(notificationId).subscribe({
        next: () => {
          // Backend सँग sync राख्न count पुुनः fetch गरिन्छ
          if (this.userId !== null) {
            this.fetchUnreadCount(this.userId);
          }
        },
        error: (err) => {
          console.error(
            `Failed to mark notification ${notificationId} as read`,
            err,
          );
          item.isRead = false; // Revert UI on failure
          this.updateUnreadCount();
        },
      });
    }
  }

  // 4. Mark all as read locally and via API
  markAllAsRead(): void {
    debugger;
    if (!this.userId) return;

    const hasUnread = this.notifications.some((item) => !item.isRead);
    if (!hasUnread) return;

    // Optimistic UI update
    this.notifications.forEach((item) => (item.isRead = true));
    this.updateUnreadCount();

    // Call the single bulk endpoint using current user ID
    this.pageHeaderService.markAllNotificationsRead(this.userId).subscribe({
      next: () => {
        if (this.userId !== null) {
          this.fetchUnreadCount(this.userId);
        }
      },
      error: (err) => {
        console.error('Failed to mark all notifications as read:', err);
        // Re-sync from server if the backend call fails
        if (this.userId !== null) {
          this.fetchNotification(this.userId);
          this.fetchUnreadCount(this.userId);
        }
      },
    });
  }

  ngOnDestroy(): void {
    if (this.notifSubscription) {
      this.notifSubscription.unsubscribe();
    }
  }
}
