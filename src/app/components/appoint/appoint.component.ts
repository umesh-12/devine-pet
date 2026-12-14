import { CommonModule } from '@angular/common';
import { Component, AfterViewInit, OnInit, ElementRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
declare var $: any;
import 'select2';
import { AuthService } from '../../shared-services/authService/auth.service';
import { AppointService } from './appoint.service';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { appointModel } from './appoint.models';
@Component({
  selector: 'app-appoint',
  imports: [CommonModule, FormsModule],
  templateUrl: './appoint.component.html',
})
export class AppointComponent implements AfterViewInit, OnInit {
  customerId: number | null = null;
  isLoading: boolean = false;
  constructor(
    public authService: AuthService,

    private router: Router,
    private toastr: ToastrService,
    private el: ElementRef,
    private service: AppointService,
  ) {}

  ngAfterViewInit(): void {}

  ngOnInit(): void {
    this.customerId = this.authService.getCustomerId();
  }

  private initSelect2Events(): void {
    const $selects = $(this.el.nativeElement).find('.select2');
    $selects.select2();
  }

  // saveAppointment(ID: number) {
  //   let payload = {
  //     appointmentId: ID,
  //     appointmentStatus: Number($('#status').val()),
  //     updatedBy: 0,
  //   };

  //   this.isLoading = true;

  //   this.service.saveBookAppointment(payload).subscribe({
  //     next: (res: any) => {
  //       this.toastr.success('Appointment save successfully');
  //       this.isLoading = false;
  //       // this.closeAppointmentPopup();
  //       this.reset();
  //     },
  //     error: (err: any) => {
  //       console.error('Failed to save appointment:', err);
  //       this.toastr.error('Something went wrong!');
  //       this.isLoading = false;
  //     },
  //   });
  // }

  reset() {
    this.service.appointModel = new appointModel();
    // $('#IsVariantPoductActive').val('true').trigger('change.select2');
  }
}
