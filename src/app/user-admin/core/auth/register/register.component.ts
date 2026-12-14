import { Component, ElementRef } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { RegisterService } from './register.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HeaderComponent } from '../../../../header/header.component';
import { FooterComponent } from '../../../../footer/footer.component';

@Component({
  selector: 'app-register',
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    HeaderComponent,
    FooterComponent,
  ],
  templateUrl: './register.component.html',
})
export class RegisterComponent {
  showPopup: boolean = false;
  showChangePswPopup: boolean = false;

  showRegisterPopup: boolean = false;

  isLoading: boolean = false;
  isLoginLoading: boolean = false;

  isRegisterLoading: boolean = false;

  constructor(
    private toastr: ToastrService,
    private router: Router,
    public service: RegisterService,
    private el: ElementRef,
  ) {}

  // ---------------- Register ----------------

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

  postRegister() {
    if (!this.validateRegisterForm()) {
      return;
    }

    this.isRegisterLoading = true;
    let payload = {
      username: this.service.registerModel.username,
      password: this.service.registerModel.password,
      email: this.service.registerModel.email,
      fullName: this.service.registerModel.fullName,
      phone: this.service.registerModel.phone,

      roleID: this.service.registerModel.roleID,
      hireDate: this.service.registerModel.hireDate,
      isActive: this.service.registerModel.isActive,
      companyID: this.service.registerModel.companyID,
      branchID: this.service.registerModel.branchID,
    };

    this.service.postRegister(payload).subscribe({
      next: (res: any) => {
        this.toastr.success('User registered successfully');
        this.resetRegister();
        // this.router.navigate(['/home']);
        this.isRegisterLoading = false;
      },
      error: (err: any) => {
        console.error(err);
        this.isRegisterLoading = false;
      },
    });
  }
  resetRegister() {
    this.service.registerModel = {
      userID: 0,
      username: '',
      password: '',
      email: '',
      fullName: '',
      phone: '',
      roleID: 2,
      hireDate: new Date(),
      isActive: true,
      companyID: 1,
      branchID: 0,
    };
  }
}
