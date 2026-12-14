import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, ElementRef, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AppointmentService } from './appointment.service';
import Swal from 'sweetalert2';
import 'select2';
import { appointmentModel } from './appointment.models';
declare var $: any;
@Component({
  selector: 'app-appointment',
  imports: [CommonModule, FormsModule],
  templateUrl: './appointment.component.html',
})
export class AppointmentComponent implements OnInit, AfterViewInit {
  //variable start
  isLoading: boolean = false;

  selectedAppointmentStatus: number | null = null;

  showAppointmentPopup: boolean = false;
  appointmentData: any = {};

  appointmentList: any[] = [];
  filterAppointmentList: any[] = [];
  paginatedAppointment: any[] = [];

  searchTerm: string = '';
  appointmentPerPage: number = 25;
  currentPage: number = 1;

  //variable end
  constructor(
    public service: AppointmentService,

    private router: Router,
    private toastr: ToastrService,
    private el: ElementRef,
  ) {}

  ngOnInit(): void {
    this.fetchAppointmentList();
  }

  ngAfterViewInit(): void {}

  // ==========================================
  // SELECT2 INITIALIZATION & SYNCING
  // ==========================================
  private initSelect2Events(): void {
    const $selects = $(this.el.nativeElement).find('.select2');
    $selects.select2();
  }

  public openAppointmentPopup(ID: number): void {
    this.showAppointmentPopup = true;
    setTimeout(() => {
      this.initSelect2Events();
    }, 150);
    this.getAppointmentById(ID);
  }

  public closeAppointmentPopup(): void {
    this.showAppointmentPopup = false;
  }

  fetchAppointmentList() {
    this.isLoading = true;
    this.service.getAllApointment().subscribe({
      next: (res: any) => {
        this.appointmentList = res.data;
        this.isLoading = false;
        this.applyFilters();
      },
      error: (err: any) => {
        console.error(err);
        this.isLoading = false;
      },
    });
  }

  // ==========================================
  // SEARCH & PAGINATION
  // ==========================================
  public onSearch(event: any): void {
    this.searchTerm = event.target.value?.trim().toLowerCase() || '';
    this.currentPage = 1;
    this.applyFilters();
  }

  public applyFilters(): void {
    if (this.searchTerm) {
      this.filterAppointmentList = this.appointmentList.filter(
        (item) =>
          item.ownerName?.toLowerCase().includes(this.searchTerm) ||
          item.address?.toLowerCase().includes(this.searchTerm) ||
          item.petName?.toLowerCase().includes(this.searchTerm) ||
          item.age?.toLowerCase().includes(this.searchTerm) ||
          item.Breed?.toLowerCase().includes(this.searchTerm),
      );
    } else {
      this.filterAppointmentList = [...this.appointmentList];
    }
    this.updatePaginatedProducts();
  }

  public updatePaginatedProducts(): void {
    const startIndex = (this.currentPage - 1) * this.appointmentPerPage;
    const endIndex = startIndex + this.appointmentPerPage;
    this.paginatedAppointment = this.filterAppointmentList.slice(
      startIndex,
      endIndex,
    );
  }

  get totalPages(): number {
    return (
      Math.ceil(this.filterAppointmentList.length / this.appointmentPerPage) ||
      1
    );
  }

  public getPagesArray(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  public changePage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.updatePaginatedProducts();
  }

    // ==========================================
  // SEARCH & PAGINATION  END
  // ==========================================

  getAppointmentById(ID: number) {
    this.isLoading = true;

    this.service.getAppointById(ID).subscribe({
      next: (res: any) => {
        const data = res.data;
        this.selectedAppointmentStatus = data.appointmentStatus;
        this.appointmentData = res.data;
        this.isLoading = false;
      },
      error: (err: any) => {
        console.error('Failed to get Appointment:', err);
        this.toastr.error('Something went wrong!');
        this.isLoading = false;
      },
    });
  }

  updateAppointment(ID: number) {
    let payload = {
      appointmentId: ID,
      appointmentStatus: Number($('#status').val()),
      updatedBy: 0,
    };

    this.isLoading = true;

    this.service.changeAppointStatus(payload).subscribe({
      next: (res: any) => {
        this.toastr.success('Appointment updated successfully');
        this.isLoading = false;
        this.closeAppointmentPopup();
        this.fetchAppointmentList();
        this.reset();
      },
      error: (err: any) => {
        console.error('Failed to update status:', err);
        this.toastr.error('Something went wrong!');
        this.isLoading = false;
      },
    });
  }

  // canceAppointment(data: any) {
  //   const appointmentId = data.appointmentId;
  //   const updatedBy = data.updatedBy;
  //   this.isLoading = true;

  //   this.service.cancelAppointStatus(appointmentId, updatedBy).subscribe({
  //     next: (res: any) => {
  //       this.toastr.success('Appointment cancel successfully');
  //       this.isLoading = false;
  //       this.closeAppointmentPopup();
  //       this.fetchAppointmentList();
  //     },
  //     error: (err: any) => {
  //       console.error('Failed to cancel appointment:', err);
  //       this.toastr.error('Something went wrong!');
  //       this.isLoading = false;
  //     },
  //   });
  // }

  reset() {
    this.service.appointmentModel = new appointmentModel();
  }

  canceAppointment(data: any) {
    const appointmentId = data.appointmentId;
    // const updatedBy = data.updatedBy ;

    Swal.fire({
      title: 'Cancel Appointment ?',
      text: 'Are you sure you want to Cancel this Appointment ?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, Cancel',
      cancelButtonText: 'Cancel',
      reverseButtons: true,
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c757d',
    }).then((result) => {
      if (result.isConfirmed) {
        this.isLoading = true;

        this.service.cancelAppointStatus(appointmentId).subscribe({
          next: (res: any) => {
            this.toastr.success('Appointment cancel successfully');
            this.isLoading = false;
            this.closeAppointmentPopup();
            this.fetchAppointmentList();
          },
          error: (err: any) => {
            console.error('Failed to cancel appointment:', err);
            this.toastr.error('Something went wrong!');
            this.isLoading = false;
          },
        });
      } else if (result.dismiss === Swal.DismissReason.cancel) {
        this.toastr.error('Delete cancelled');
      }
    });
  }
}
