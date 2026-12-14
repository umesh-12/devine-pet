import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  Component,
  HostListener,
  OnInit,
  OnDestroy,
  ElementRef,
  NgZone,
} from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import {
  NgbTooltipModule,
  NgbDropdownModule,
} from '@ng-bootstrap/ng-bootstrap';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { OneSignal } from 'onesignal-ngx';

import 'select2';
import * as jquery from 'jquery';

import { CartSidebarComponent } from '../components/cart-sidebar/cart-sidebar.component';
import { ShopCommonService } from '../common/service/shop-common.service';
import { CartEventService } from '../common/service/cart-event.service';
import { loginService } from '../user-admin/core/auth/login/login.service';
import { HeaderService } from './header.service';
import { AuthService } from '../shared-services/authService/auth.service';
import { appointModel } from './header.models';
import { OneSignalService } from '../shared-services/oneSignal/one-signal.service';
import { environment } from '../../environments/environment';
import { AiChatbotComponent } from '../components/ai-chatbot/ai-chatbot.component';

declare var jQuery: any;
declare var $: any;

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    NgbTooltipModule,
    CartSidebarComponent,
    NgbDropdownModule,
  ],
  templateUrl: './header.component.html',
})
export class HeaderComponent implements AfterViewInit, OnInit, OnDestroy {
  isLoading: boolean = false;
  categoryList: any[] = [];
  isLogin: boolean = false;
  cartCount: number = 0;
  customerId: number | null = null;
  branchList: any[] = [];
  promotionList: any[] = [];
  branchObj: any = {};
  selectedBranchId: number | null = null;
  todayDate: string = '';

  private cartSubscription!: Subscription;
  private notifSubscription!: Subscription; // ➕ THAPAPAKO: Subscription reference memory leak रोक्न

  catFoodCategory: any;
  catTreatsCategory: any;
  dogFoodCategory: any;
  dogTreatsCategory: any;

  userData: any;

  showAppointPopup: boolean = false;

  // Notification State Variables
  notifications: any[] = [];
  unreadNotificationCount: number = 0;

  isSticky: boolean = false;

  baseurl = environment.apiBaseUrl;

  constructor(
    private authService: AuthService,
    public service: ShopCommonService,
    public headerService: HeaderService,
    private loginService: loginService,
    private toastr: ToastrService,
    private router: Router,
    private el: ElementRef,
    private cartEventService: CartEventService,
    private oneSignalService: OneSignalService, // ➕ THAPAPAKO: OneSignal Service Inject
    private oneSignal: OneSignal, // ➕ THAPAPAKO: OneSignal Instance
    private ngZone: NgZone, // ➕ THAPAPAKO: UI Sync गराउन
  ) {}

  // ---------- Festival offer popup ----------
  showOffer = false;

  closeOffer() {
    this.showOffer = false;
    sessionStorage.setItem('offerSeen', '1');
  }

  @HostListener('document:keydown.escape')
  onEsc() {
    if (this.showOffer) this.closeOffer();
  }

  async ngOnInit(): Promise<void> {
    this.fetchBranchList();

    if (!sessionStorage.getItem('offerSeen')) {
      setTimeout(() => (this.showOffer = true), 1000);
    }

    this.isLogin = this.authService.isLoggedIn();
    this.customerId = this.authService.getCustomerId();

    if (this.customerId !== null) {
      this.getCustomerNameById(this.customerId);

      // Initial notification load for Customer
      this.fetchNotification(this.customerId);

      // ➕ THAPAPAKO: Customer Login in OneSignal (External User ID)
      if (this.oneSignalService.loginCustomer) {
        await this.oneSignalService.loginCustomer(this.customerId);
      }
    }

    // ➕ THAPAPAKO: REAL-TIME PUSH LISTENER (Instant Notification Updates)
    this.notifSubscription =
      this.oneSignalService.onNotificationReceived$.subscribe((notif) => {
        console.log(
          '[HeaderComponent] Instant push notification received:',
          notif,
        );

        if (this.customerId !== null) {
          this.ngZone.run(() => {
            this.fetchNotification(this.customerId);
          });
        }
      });

    if (!this.authService.isLoggedIn()) {
      return;
    }

    this.cartSubscription = this.cartEventService.cartUpdated$.subscribe(
      (updated: any) => {
        if (updated !== null && updated !== undefined) {
          if (Array.isArray(updated)) {
            this.calculateCountFromList(updated);
          } else {
            this.loadCartCount();
          }
        } else {
          this.loadCartCount();
        }
      },
    );
    this.dateDisabled();
  }

  dateDisabled() {
    // आजको मिति YYYY-MM-DD ढाँचामा निकाल्ने
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');

    this.todayDate = `${year}-${month}-${day}`;
  }

  ngAfterViewInit(): void {
    this.initMobileMenu();
    this.fetchcategoryList();
    this.mainNav();
  }

  ngOnDestroy(): void {
    if (this.cartSubscription) {
      this.cartSubscription.unsubscribe();
    }
    // ➕ THAPAPAKO: Notification Listener Cleanup
    if (this.notifSubscription) {
      this.notifSubscription.unsubscribe();
    }
  }

  private initSelect2Events(): void {
    const $selects = $(this.el.nativeElement).find('.select2');
    $selects.select2();
  }

  public openAppointPopup(): void {
    this.showAppointPopup = true;
    setTimeout(() => {
      this.initSelect2Events();
    }, 150);
  }

  public closeAppointPopup(): void {
    this.showAppointPopup = false;
  }

  // Form Validation Function
  validateAppointment(): boolean {
    const model = this.headerService.appointModel;

    // 1. Pet Name
    if (!model.petName || model.petName.trim() === '') {
      this.toastr.error('Please enter Pet Name');
      return false;
    }

    // 2. Pet Type
    if (!model.petType || model.petType.trim() === '') {
      this.toastr.error('Please enter Pet Type');
      return false;
    }

    // 3. Breed
    if (!model.breed || model.breed.trim() === '') {
      this.toastr.error('Please enter Breed');
      return false;
    }

    // 4. Gender
    if (!model.gender || model.gender.trim() === '') {
      this.toastr.error('Please enter Gender');
      return false;
    }

    // 5. Age
    if (
      model.age === null ||
      model.age === undefined ||
      model.age.toString().trim() === ''
    ) {
      this.toastr.error('Please enter Age');
      return false;
    }

    // 6. Owner Name
    if (!model.ownerName || model.ownerName.trim() === '') {
      this.toastr.error('Please enter Owner Name');
      return false;
    }

    // 7. Phone Number
    if (!model.phoneNumber || model.phoneNumber.trim() === '') {
      this.toastr.error('Please enter Phone Number');
      return false;
    }

    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(model.phoneNumber.trim())) {
      this.toastr.error('Please enter a valid 10-digit Phone Number');
      return false;
    }

    // 8. Address
    if (!model.address || model.address.trim() === '') {
      this.toastr.error('Please enter Address');
      return false;
    }

    // 9. Appointment Date Check
    if (
      !model.appointmentDate ||
      model.appointmentDate.toString().trim() === ''
    ) {
      this.toastr.error('Please select Appointment Date');
      return false;
    }

    // 10. Appointment Time Check
    if (
      !model.appointmentTime ||
      model.appointmentTime.toString().trim() === ''
    ) {
      this.toastr.error('Please select Appointment Time');
      return false;
    }

    return true;
  }

  saveAppointment() {
    if (!this.validateAppointment()) {
      return;
    }

    const model = this.headerService.appointModel;

    const rawTime = model.appointmentTime;
    let formattedTime = '00:00:00';

    if (rawTime && rawTime.trim() !== '') {
      formattedTime = rawTime.length === 5 ? `${rawTime}:00` : rawTime;
    }

    let payload = {
      appointmentId: model.appointmentId || 0,
      ownerName: model.ownerName || '',
      phoneNumber: model.phoneNumber || '',
      address: model.address || '',
      petName: model.petName || '',
      petType: model.petType || '',
      breed: model.breed || '',
      gender: model.gender || '',
      age: model.age || '',
      appointmentDate:
        model.appointmentDate || new Date().toISOString().split('T')[0],
      appointmentTime: formattedTime,
      reasonForVisit: model.reasonForVisit || '',
      remarks: model.remarks || '',
      appointmentStatus: model.appointmentStatus || 0,
      statusName: model.statusName || '',
      createdDate: model.createdDate || new Date(),
      createdBy: model.createdBy || 0,
      updatedDate: model.updatedDate || new Date(),
      updatedBy: model.updatedBy || 0,
    };

    this.isLoading = true;

    this.headerService.saveBookAppointment(payload).subscribe({
      next: (res: any) => {
        this.toastr.success('Appointment saved successfully');
        this.isLoading = false;
        this.resetAppointment();
      },
      error: (err: any) => {
        console.error('Failed to save appointment:', err);
        this.toastr.error('Something went wrong!');
        this.isLoading = false;
      },
    });
  }

  resetAppointment() {
    this.headerService.appointModel = new appointModel();
    $('#status').val('').trigger('change.select2');
  }

  openCart(): void {
    this.cartEventService.openCartSidebar();
  }

  fetchcategoryList(): void {
    this.isLoading = true;
    // Category load bhayepachhi menu feri tayar garne
    setTimeout(() => this.mainNav(), 0);

    this.headerService.getCategories().subscribe({
      next: (res: any) => {
        const rawCategories: any[] = res?.data || [];

        this.categoryList = rawCategories.filter(
          (item) => item?.isActive === true,
        );

        this.catFoodCategory = this.categoryList.find(
          (item) => item?.categoryName?.trim().toLowerCase() === 'cat food',
        );

        this.catTreatsCategory = this.categoryList.find(
          (item) => item?.categoryName?.trim().toLowerCase() === 'cat treats',
        );

        this.dogFoodCategory = this.categoryList?.find(
          (item) => item.categoryName?.trim().toLowerCase() === 'dog food',
        );

        this.isLoading = false;
      },
      error: (err: any) => {
        console.error('Error fetching categories:', err);
        this.isLoading = false;
      },
    });
  }

  loadCartCount() {
    if (!this.customerId) return;
    this.service.getCartList(this.customerId).subscribe({
      next: (res: any) => {
        const list = res?.data?.items || res?.data || [];
        this.calculateCountFromList(list);
      },
      error: (err) => {
        console.error('Cart count error:', err);
      },
    });
  }

  calculateCountFromList(list: any[]) {
    if (list && list.length > 0) {
      this.cartCount = list.reduce(
        (total: number, item: any) => total + (Number(item.quantity) || 1),
        0,
      );
    } else {
      this.cartCount = 0;
    }
  }

  private initMobileMenu(): void {
    (function ($) {
      $.fn.thmobilemenu = function (opts: any) {
        const settings = $.extend(
          {
            toggleBtn: '.th-menu-toggle',
            bodyClass: 'th-body-visible',
            submenuClass: 'th-submenu',
            parentClass: 'th-item-has-children',
            activeClass: 'th-active',
            expandIcon: '<span class="th-mean-expand"></span>',
            openClass: 'th-open',
            speed: 300,
          },
          opts,
        );

        return this.each(function (this: HTMLElement) {
          const $menu = $(this);

          $menu.find('li:has(ul)').each(function (this: HTMLElement) {
            const $li = $(this);
            $li.addClass(settings.parentClass);
            $li.children('ul').addClass(settings.submenuClass).hide();
            $li.children('a').append(settings.expandIcon);
          });

          $menu.on(
            'click',
            `.${settings.parentClass} > a`,
            function (this: HTMLElement, e: JQuery.ClickEvent) {
              e.preventDefault();
              const $li = $(this).closest('li');
              $li.toggleClass(settings.activeClass);
              $li
                .children('ul')
                .slideToggle(settings.speed)
                .toggleClass(settings.openClass);
            },
          );

          $(settings.toggleBtn).on('click', (e: JQuery.ClickEvent) => {
            e.stopPropagation();
            $menu.toggleClass(settings.bodyClass);
          });

          $menu.on(
            'click',
            '.th-submenu a, li:not(.th-item-has-children) > a',
            function () {
              $menu.removeClass(settings.bodyClass);

              $menu
                .find(`.${settings.submenuClass}`)
                .slideUp(settings.speed)
                .removeClass(settings.openClass);

              $menu
                .find(`.${settings.parentClass}`)
                .removeClass(settings.activeClass);
            },
          );

          $(document).on('click', () => {
            $menu.removeClass(settings.bodyClass);
            $menu
              .find(`.${settings.submenuClass}`)
              .slideUp(settings.speed)
              .removeClass(settings.openClass);
            $menu
              .find(`.${settings.parentClass}`)
              .removeClass(settings.activeClass);
          });

          $menu.on('click', '.th-menu-area', (e: JQuery.ClickEvent) =>
            e.stopPropagation(),
          );
        });
      };

      $('.th-menu-wrapper').thmobilemenu();
    })(jQuery);
  }

  @HostListener('window:scroll', [])
  onWindowScroll() {
    const scrollTop =
      window.pageYOffset ||
      document.documentElement.scrollTop ||
      document.body.scrollTop ||
      0;
    this.isSticky = scrollTop > 200;
  }

  async logout() {
    await this.oneSignalService.logout();
    this.authService.logout();
    this.isLogin = false;
  }

  getCustomerNameById(customerId: number | null) {
    if (!customerId) return;

    this.loginService.getCustomerbyId(customerId).subscribe({
      next: (res: any) => {
        this.userData = res;
      },
      error: (err: any) => {
        console.log(err);
      },
    });
  }

  fetchNotification(ID: any) {
    if (!ID) return;
    this.isLoading = true;

    this.headerService.getNotification(ID).subscribe({
      next: (res: any) => {
        const fetchedData = res?.data || res || [];
        this.notifications = Array.isArray(fetchedData) ? fetchedData : [];
        console.log('Fetched Notifications:', this.notifications);
        // Count logic: isRead = false/0
        const unreadItems = this.notifications.filter(
          (n) => n.isRead === false || n.isRead === 0 || n.readStatus === false,
        );

        this.unreadNotificationCount =
          unreadItems.length > 0 ||
          this.notifications.some((n) => 'isRead' in n)
            ? unreadItems.length
            : this.notifications.length;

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

      this.headerService.markNotificationAsRead(notificationId).subscribe({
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
    if (!this.customerId) return;

    const hasUnread = this.notifications.some((item) => !item.isRead);
    if (!hasUnread) return;

    // Optimistic UI update
    this.notifications.forEach((item) => (item.isRead = true));
    this.updateUnreadCount();

    // Call the single bulk endpoint using current user ID
    this.headerService.markAllNotificationsRead(this.customerId).subscribe({
      error: (err) => {
        console.error('Failed to mark all notifications as read:', err);
        // Re-sync from server if the backend call fails
        if (this.customerId !== null) {
          this.fetchNotification(this.customerId);
        }
      },
    });
  }
  /*=============================================================
    03. Mobile Menu
  ===============================================================*/
  mainNav(): void {
    const $nav = $('.cs_nav');

    // Mobile menu toggle button (duplicate hudaina)
    if (!$nav.find('.cs_menu_toggle').length) {
      $nav.append('<span class="cs_menu_toggle"><span></span></span>');
    }

    // Dropdown toggle (duplicate hudaina)
    $('.menu-item-has-children').each(function (this: HTMLElement) {
      if (!$(this).find('.cs_menu_dropdown_toggle').length) {
        $(this).append(
          '<span class="cs_menu_dropdown_toggle"><span></span></span>',
        );
      }
    });

    // Purana click event hatayera feri lagaune (duplicate click bata bachna)
    $('.cs_menu_toggle')
      .off('click')
      .on('click', function (this: HTMLElement) {
        $(this)
          .toggleClass('active')
          .siblings('.cs_nav_list_wrapper')
          .toggleClass('active');
        $('.cs_close_nav').toggleClass('active');
      });

    $('.cs_menu_dropdown_toggle')
      .off('click')
      .on('click', function (this: HTMLElement) {
        $(this).toggleClass('active').siblings('ul').slideToggle();
        $(this).parent().toggleClass('active');
      });

    // Header Search Toggle
    $('.cs_search_btn')
      .off('click')
      .on('click', function () {
        $('.cs_header_search').addClass('active');
        $('.cs_user_content').slideUp();
      });

    $('.cs_close, .cs_sidenav_overlay')
      .off('click')
      .on('click', function () {
        $('.cs_sidenav, .cs_header_search').removeClass('active');
      });

    // Side Header Toggle
    $('.cs_close_nav')
      .off('click')
      .on('click', function (this: HTMLElement) {
        $(this)
          .toggleClass('active')
          .parent('.cs_nav_list_wrapper')
          .toggleClass('active');
        $('.cs_menu_toggle').toggleClass('active');
      });
  }

  onSearch(term: string) {
    const q = term.trim();
    this.router.navigate(['/shop'], {
      queryParams: { search: q || null },
      queryParamsHandling: 'merge',
    });
  }

  getBannerUrl(img: string): string {
    if (!img) return '';
    if (img.startsWith('data:image')) return img; // base64
    if (img.startsWith('http')) return img; // full URL
    if (img === 'string') return ''; // Swagger ko test data
    return `${this.baseurl.replace(/\/api\/?$/, '')}/${img.replace(/^\//, '')}`; // server path
  }

  fetchBranchList() {
    this.isLoading = true;
    this.headerService.getBranchList().subscribe({
      next: (res: any) => {
        this.branchList = res.data || res;
        this.findBranchId();
        this.getPromotionById();
        this.isLoading = false;
      },
      error: (err: any) => {
        console.error(err);
        this.isLoading = false;
      },
    });
  }

  findBranchId() {
    const name = 'Divine Pet';
    const branchObj = this.branchList.find((item) => {
      return (
        item.branchName?.toLowerCase().trim() === name.toLowerCase().trim()
      );
    });
    this.selectedBranchId = branchObj.branchId;
    return this.selectedBranchId;
  }
  latestPromotionObj: any = null;
  getPromotionById() {
    this.isLoading = true;

    if (!this.selectedBranchId) return;

    this.headerService.getPromotionById(1).subscribe({
      next: (res: any) => {
        this.promotionList = res ?? [];
        console.log(this.promotionList, ' this.promotionList');
        this.latestPromotionObj = this.latestPromotion();
        this.isLoading = false;
      },
      error: (err: any) => {
        console.error(err);
        this.isLoading = false;
      },
    });
  }

latestPromotion() {
  if (!this.promotionList?.length) return null;

  // Aaja ko date (time 00:00:00)
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // endDate aaja ya tyo bhanda pachhi bhayeko, ra startDate aaja samma shuru bhayeko
  const activeList = this.promotionList.filter((item) => {
    const end = new Date(item.endDate);
    end.setHours(0, 0, 0, 0);
    const start = new Date(item.startDate);
    start.setHours(0, 0, 0, 0);
    return end >= today && start <= today && item.isActive;
  });

  if (!activeList.length) return null;

  return activeList.reduce((latest, item) =>
    new Date(item.endDate) > new Date(latest.endDate) ? item : latest,
  );
}
}
