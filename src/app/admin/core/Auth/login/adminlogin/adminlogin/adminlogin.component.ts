import {
  AfterViewInit,
  Component,
  ElementRef,
  OnInit,
  OnDestroy,
  ChangeDetectorRef,
  NgZone
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { HttpClientModule } from '@angular/common/http';

import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
  FormsModule,
} from '@angular/forms';

import { AdminloginService } from './adminlogin.service';
import { AuthService } from '../../../../../../shared-services/authService/auth.service';
import { EncryptionService } from '../../../../../../shared-services/encryptionservice/encryption.service';
import { OneSignalService } from '../../../../../../shared-services/oneSignal/one-signal.service';
import { Subscription } from 'rxjs';

declare var $: any;
import 'select2';

@Component({
  selector: 'app-adminlogin',
  standalone: true,
  imports: [CommonModule, HttpClientModule, ReactiveFormsModule, FormsModule],
  templateUrl: './adminlogin.component.html',
})
export class AdminloginComponent implements OnInit, AfterViewInit, OnDestroy {
  private notifSubscription!: Subscription;

  constructor(
    private fb: FormBuilder,
    private toastr: ToastrService,
    private router: Router,
    private encrypt: EncryptionService,
    public service: AdminloginService,
    private el: ElementRef,
    private authService: AuthService,
    private oneSignalService: OneSignalService,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone
  ) {}

  // =========================================================
  // POPUP STATES
  // =========================================================

  showPopup: boolean = false;
  showChangePswPopup: boolean = false;
  showRegisterPopup: boolean = false;

  // =========================================================
  // LOADING STATES
  // =========================================================

  isLoading: boolean = false;
  isLoginLoading: boolean = false;
  isRegisterLoading: boolean = false;

  // =========================================================
  // NOTIFICATION STATE
  // =========================================================

  notifications: any[] = [];
  unreadNotificationCount: number = 0;

  // =========================================================
  // FORGOT PASSWORD POPUP
  // =========================================================

  openPopup() {
    this.showPopup = true;
  }

  closePopup() {
    this.showPopup = false;
    this.status = null;
    this.model.email = '';
  }

  // =========================================================
  // CHANGE PASSWORD POPUP
  // =========================================================

  closeChangePswPopup() {
    this.showChangePswPopup = false;

    this.service.changePswModel.email = '';
    this.service.changePswModel.otp = '';
    this.service.changePswModel.newPassword = '';
  }

  // =========================================================
  // REGISTER POPUP
  // =========================================================

  openRegisterPopup() {
    const selectEl = $('#isActive');

    selectEl.select2();

    this.showRegisterPopup = true;
  }

  closeRegisterPopup() {
    this.showRegisterPopup = false;

    this.resetRegister();
  }

  // =========================================================
  // LOGIN FORM
  // =========================================================

  loginForm: FormGroup = new FormGroup({});

  ngOnInit() {
    this.loginForm = this.fb.group({
      userId: [0],
      username: ['', Validators.required],
      password: ['', Validators.required],
      role: [' '],
    });

    this.initOneSignalListener();
  }

  // =========================================================
  // ONESIGNAL REAL-TIME NOTIFICATION LISTENER
  // =========================================================

  initOneSignalListener(): void {
    this.notifSubscription = this.oneSignalService.onNotificationReceived$.subscribe((notificationData: any) => {
      if (notificationData) {
        this.ngZone.run(() => {
          const newNotif = {
            id: notificationData.notificationId || Date.now(),
            title: notificationData.title || 'Admin Alert',
            message: notificationData.body || 'New notification received.',
            createdDate: new Date(),
            isRead: false,
          };

          this.notifications.unshift(newNotif);
          this.unreadNotificationCount++;
          this.cdr.detectChanges();
        });
      }
    });
  }

  // =========================================================
  // LOGIN
  // =========================================================

  loginsubmit() {
    this.isLoginLoading = true;

    const userName = this.loginForm.value.username;
    const password = this.loginForm.value.password;

    // ---------------------------------------------------------
    // Validate username
    // ---------------------------------------------------------

    if (!userName) {
      this.toastr.error('Username Required');
      this.isLoginLoading = false;
      return;
    }

    // ---------------------------------------------------------
    // Validate password
    // ---------------------------------------------------------

    if (!password) {
      this.toastr.error('Password Required');
      this.isLoginLoading = false;
      return;
    }

    // ---------------------------------------------------------
    // Login payload
    // ---------------------------------------------------------

    const payload = {
      userId: 0,
      username: userName,
      password: password,
      role: 'Admin',
    };

    // ---------------------------------------------------------
    // API LOGIN
    // ---------------------------------------------------------

    this.service.loginUser(payload).subscribe({
      next: async (response: any) => {
        // -----------------------------------------------------
        // Make sure only Admin can login
        // -----------------------------------------------------

        if (response.role !== 'Admin') {
          this.toastr.error('Only Admin can login.');
          this.isLoginLoading = false;
          return;
        }

        // -----------------------------------------------------
        // Successful login
        // -----------------------------------------------------

        if (response?.token) {
          this.isLoginLoading = false;

          // SAVE ADMIN AUTHENTICATION
          this.authService.setAdminToken(response.token);
          this.authService.setUserId(response.userId);

          // ONESIGNAL ADMIN LOGIN
          await this.oneSignalService.loginAdmin(response.userId);

          // SUCCESS MESSAGE
          this.toastr.success('Login successful');

          // NAVIGATE TO ADMIN APPLICATION
          this.router.navigate(['/company-detail/company']);

          // RESET LOGIN FORM
          this.loginForm.reset();
        } else {
          this.toastr.error('Invalid login');
        }
      },

      error: (err: any) => {
        console.error('Admin login error:', err);

        if (err.status === 401 || err.status === 400) {
          this.toastr.error('Invalid username or password');
        } else {
          this.toastr.error('Server error');
        }

        this.isLoginLoading = false;
      },

      complete: () => {
        this.isLoginLoading = false;
      },
    });
  }

  // =========================================================
  // PASSWORD TOGGLE
  // =========================================================

  isPasswordVisible = false;

  togglePasswordVisibility() {
    this.isPasswordVisible = !this.isPasswordVisible;
  }

  // =========================================================
  // AFTER VIEW INIT
  // =========================================================

  ngAfterViewInit(): void {
    $('#companyCode').on('change keyup', (event: any) => {
      const upperVal = event.target.value.toUpperCase();
      $(event.target).val(upperVal);
    });
  }

  // =========================================================
  // BUTTON CLICK ANIMATION
  // =========================================================

  clicked = false;

  onClickBtn() {
    this.clicked = true;
    setTimeout(() => (this.clicked = false), 300);
  }

  // =========================================================
  // LOGOUT
  // =========================================================

  async logout() {
    try {
      await this.oneSignalService.logout();
    } catch (error) {
      console.error('OneSignal logout error:', error);
    }

    localStorage.removeItem('token');
    this.router.navigate(['/login']);
  }

  // =========================================================
  // ENTER KEY HANDLER
  // =========================================================

  event(e: any, recinput: any, nextinput: any) {
    if (e.key === 'Enter') {
      if (
        (recinput.id === 'companyCode' && recinput.value === '') ||
        recinput.value === undefined
      ) {
        recinput.focus();
        this.toastr.error('Code Required!');
      }

      if (
        (recinput.id === 'userName' && recinput.value === '') ||
        recinput.value === undefined
      ) {
        recinput.focus();
        this.toastr.error('Username Required');
      } else if (
        (recinput.id === 'password' && recinput.value === '') ||
        recinput.value === undefined
      ) {
        recinput.focus();
        this.toastr.error('Password Required!');
      } else {
        nextinput.focus();
      }
    }
  }

  // =========================================================
  // FORGOT PASSWORD
  // =========================================================

  status: 'success' | 'error' | 'empty' | null = null;

  model = {
    email: '',
  };

  message: any = '';

  forgotPassword() {
    this.status = null;
    this.isLoading = true;

    if (!this.model.email) {
      this.message = 'Email is required';
      this.status = 'empty';
      this.isLoading = false;
      return;
    }

    this.service.forgotPassword(this.model.email).subscribe({
      next: (response: any) => {
        this.message = response;
        this.status = 'success';
        this.toastr.success('OTP has sent to Email');
        this.showChangePswPopup = true;
        this.isLoading = false;
        this.showPopup = false;
        this.status = null;
        this.model.email = '';
      },
      error: () => {
        this.message = 'Something went wrong';
        this.status = 'error';
        this.isLoading = false;
      },
      complete: () => {
        this.isLoading = false;
      },
    });
  }

  // =========================================================
  // CHANGE PASSWORD VALIDATION
  // =========================================================

  validateChangePasswordForm(): boolean {
    if (!this.service.changePswModel.otp?.trim()) {
      this.toastr.error('OTP is required');
      return false;
    }

    if (!this.service.changePswModel.email?.trim()) {
      this.toastr.error('Email is required');
      return false;
    }

    if (!this.service.changePswModel.newPassword?.trim()) {
      this.toastr.error('New password is required');
      return false;
    }

    return true;
  }

  // =========================================================
  // CHANGE PASSWORD
  // =========================================================

  changePassword() {
    this.isLoading = true;

    if (!this.validateChangePasswordForm()) {
      this.isLoading = false;
      return;
    }

    const payload = {
      email: this.service.changePswModel.email,
      otp: this.service.changePswModel.otp,
      newPassword: this.service.changePswModel.newPassword,
    };

    this.service.changePassword(payload).subscribe({
      next: (response: any) => {
        this.toastr.success(response);
        this.showChangePswPopup = false;
        this.isLoading = false;
        this.service.changePswModel.email = '';
        this.service.changePswModel.otp = '';
        this.service.changePswModel.newPassword = '';
      },
      error: () => {
        this.toastr.error('error in password reset');
        this.showChangePswPopup = true;
        this.isLoading = false;
      },
      complete: () => {
        this.isLoading = false;
      },
    });
  }

  // =========================================================
  // REGISTER
  // =========================================================

  validateRegisterForm(): boolean {
    if (!this.service.registerModel.username?.trim()) {
      this.toastr.error('Username is required');
      return false;
    }

    if (!this.service.registerModel.password?.trim()) {
      this.toastr.error('Password is required');
      return false;
    }

    if (!this.service.registerModel.email?.trim()) {
      this.toastr.error('Email is required');
      return false;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(this.service.registerModel.email)) {
      this.toastr.error('Invalid email address');
      return false;
    }

    if (!this.service.registerModel.fullName?.trim()) {
      this.toastr.error('Full Name is required');
      return false;
    }

    if (!this.service.registerModel.phone) {
      this.toastr.error('Phone number is required');
      return false;
    }

    const phonePattern = /^[0-9]{10}$/;
    if (!phonePattern.test(this.service.registerModel.phone)) {
      this.toastr.error('Phone number must be 10 digits');
      return false;
    }

    return true;
  }

  // =========================================================
  // REGISTER USER
  // =========================================================

  postRegister() {
    this.isRegisterLoading = true;

    if (!this.validateRegisterForm()) {
      this.isRegisterLoading = false;
      return;
    }

    let payload = {
      userID: this.service.registerModel.userID,
      username: this.service.registerModel.username,
      password: this.service.registerModel.password,
      email: this.service.registerModel.email,
      fullName: this.service.registerModel.fullName,
      phone: this.service.registerModel.phone,
      roleID: this.service.registerModel.roleID,
      hireDate: new Date().toISOString(),
      isActive: this.service.registerModel.isActive,
      companyID: this.service.registerModel.companyID,
      branchID: this.service.registerModel.branchID,
    };

    this.service.postRegister(payload).subscribe({
      next: (res: any) => {
        this.toastr.success('User registered successfully');
        this.resetRegister();
        this.closeRegisterPopup();
        this.isRegisterLoading = false;
      },
      error: (err: any) => {
        console.error(err);
        this.isRegisterLoading = false;
      },
    });
  }

  // =========================================================
  // RESET REGISTER FORM
  // =========================================================

  resetRegister() {
    this.service.registerModel = {
      userID: 0,
      username: '',
      password: '',
      email: '',
      fullName: '',
      phone: '',
      roleID: 0,
      hireDate: '',
      isActive: true,
      companyID: 0,
      branchID: 0,
    };

    setTimeout(() => {
      $('#isActive').val(' ').trigger('change.select2');
    }, 50);
  }

  ngOnDestroy(): void {
    if (this.notifSubscription) {
      this.notifSubscription.unsubscribe();
    }
  }
}
