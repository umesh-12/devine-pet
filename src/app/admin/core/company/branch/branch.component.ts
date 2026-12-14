import { AfterViewInit, Component, ElementRef, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
declare var $: any;
import 'select2';
import Swal from 'sweetalert2';
import { BranchService } from './branch.service';
import { environment } from '../../../../../environments/environment';

export class branchModel {
  branchId: number = 0;
  companyId: number = 0;
  branchCode: string = '';
  branchName: string = '';
  contactPerson: string = '';
  phone: string = '';
  email: string = '';
  address: string = '';
  isHeadOffice: boolean = true;
  isActive: boolean = true;
  createdBy: number = 0;
  updatedBy: number = 0;
  companyName: string = '';
}

@Component({
  selector: 'app-branch',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './branch.component.html',
})
export class BranchComponent implements OnInit, AfterViewInit {
  isLoading: boolean = false;
  searchTerm: string = '';
  baseurl = environment.apiBaseUrl;

  selectedBranchId: number | null = null;

  saveData: string = 'Save Branch';
  updateData: string = 'Update Branch';

  branchList: any[] = [];
  filteredBranchList: any[] = [];

  // ==========================================
  // PAGINATION VARIABLES
  // ==========================================
  currentPage: number = 1;
  pageSize: number = 7;

  companyCategory: any[] = [];

  showPopup: boolean = false;
  showPopupStatus: boolean = false;

  // Updated openPopup method
  openPopup(ID: any = 0) {
    this.showPopup = true;

    setTimeout(() => {
      const selectIsActive = $('#isActive');
      const selectCompany = $('#companyId');
      selectIsActive.select2();
      selectCompany.select2();
    }, 200);

    if (!ID || ID === 0) {
      this.reset(); // Naya form kholne par fields clear aur reset ho jayengi
    } else {
      this.getBranchId(ID); // Edit ke case me data fetch hoga
    }
  }

  closePopup() {
    this.showPopup = false;
  }

  constructor(
    public service: BranchService,
    private toastr: ToastrService,
    private el: ElementRef,
  ) {}

  ngOnInit(): void {
    this.fetchBranchList();
  }

  ngAfterViewInit(): void {}

  fetchBranchList() {
    this.isLoading = true;
    this.service.getBranchList().subscribe({
      next: (res: any) => {
        this.branchList = res.data || res;
        this.isLoading = false;
        this.filterBranches();
      },
      error: (err: any) => {
        console.error(err);
        this.isLoading = false;
      },
    });
  }

  filterBranches() {
    this.currentPage = 1;
    if (!this.searchTerm || this.searchTerm.trim() === '') {
      this.filteredBranchList = this.branchList;
    } else {
      const search = this.searchTerm.toLowerCase().trim();
      this.filteredBranchList = this.branchList.filter((item) => {
        const matchName =
          item.branchName && item.branchName.toLowerCase().includes(search);
        const matchCode =
          item.branchCode && item.branchCode.toLowerCase().includes(search);
        const matchEmail =
          item.email && item.email.toLowerCase().includes(search);
        const matchCompany =
          item.companyName && item.companyName.toLowerCase().includes(search);
        return matchName || matchCode || matchEmail || matchCompany;
      });
    }
  }

  // ==========================================
  // PAGINATION METHODS
  // ==========================================
  get paginatedItems(): any[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.filteredBranchList.slice(
      startIndex,
      startIndex + this.pageSize,
    );
  }

  get totalPages(): number {
    return Math.ceil(this.filteredBranchList.length / this.pageSize) || 1;
  }

  get pageNumbers(): number[] {
    const total = this.totalPages;
    const current = this.currentPage;
    const maxButtons = 8;
    let startPage: number;
    let endPage: number;

    if (total <= maxButtons) {
      startPage = 1;
      endPage = total;
    } else {
      const half = Math.floor(maxButtons / 2);
      if (current <= half) {
        startPage = 1;
        endPage = maxButtons;
      } else if (current + (maxButtons - half - 1) >= total) {
        startPage = total - maxButtons + 1;
        endPage = total;
      } else {
        startPage = current - half;
        endPage = current + (maxButtons - half - 1);
      }
    }

    const pages = [];
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    return pages;
  }

  setPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  mathMin(val1: number, val2: number): number {
    return Math.min(val1, val2);
  }
  // ==========================================

  getBranchId(ID: number) {
    this.isLoading = true;
    this.selectedBranchId = ID;

    this.service.getBranchById(ID).subscribe({
      next: (res: any) => {
        const data = res.data || res;
        this.service.branchModel = {
          branchId: data.branchId ?? 0,
          companyId: data.companyId ?? 1,
          branchCode: data.branchCode ?? '',
          branchName: data.branchName ?? '',
          contactPerson: data.contactPerson ?? '',
          phone: data.phone ?? '',
          email: data.email ?? '',
          address: data.address ?? '',
          isHeadOffice: data.isHeadOffice ?? true,
          isActive: data.isActive ?? true,
          createdBy: data.createdBy ?? 0,
          updatedBy: data.updatedBy ?? 0,
          companyName: data.companyName ?? '',
        };

        setTimeout(() => {
          const activeStatus = String(data.isActive);
          $('#isActive').val(activeStatus).trigger('change');
          $('#companyId')
            .val(String(data.companyId ?? 1))
            .trigger('change');
        }, 50);

        this.isLoading = false;
      },
      error: (err: any) => {
        console.error(err);
        this.isLoading = false;
      },
    });
  }

  // ==========================================
  // COMPLETE FORM VALIDATION
  // ==========================================
  validateForm(): boolean {
    const model = this.service.branchModel;
    const selectedCompany = $('#companyId').val();

    if (!model.branchName || model.branchName.trim() === '') {
      this.toastr.error('Branch Name is required.');
      return false;
    }

    if (!model.branchCode || model.branchCode.trim() === '') {
      this.toastr.error('Branch Code is required.');
      return false;
    }

    if (
      !selectedCompany ||
      selectedCompany === 'Select' ||
      selectedCompany === '0'
    ) {
      this.toastr.error('Please select a Company.');
      return false;
    }

    if (!model.contactPerson || model.contactPerson.trim() === '') {
      this.toastr.error('Contact Person name is required.');
      return false;
    }

    if (!model.email || model.email.trim() === '') {
      this.toastr.error('Email is required.');
      return false;
    }

    // Valid Email Format Check
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/;
    if (!emailPattern.test(model.email.trim())) {
      this.toastr.error('Please enter a valid Email address.');
      return false;
    }

    if (!model.phone || model.phone.trim() === '') {
      this.toastr.error('Phone number is required.');
      return false;
    }

    // // Phone Number Digit & Length Check (7 to 15 digits)
    // const phonePattern = /^[0-9+\-\s]{7,15}$/;
    // if (!phonePattern.test(model.phone.trim())) {
    //   this.toastr.error('Please enter a valid Phone number.');
    //   return false;
    // }

    if (!model.address || model.address.trim() === '') {
      this.toastr.error('Address is required.');
      return false;
    }

    const isDuplicateName = this.branchList.some((item) => {
      const sameName =
        item.branchName?.toLowerCase().trim() ===
        model.branchName?.toLowerCase().trim();

      if (this.selectedBranchId === null || this.selectedBranchId === 0) {
        return sameName;
      } else {
        return sameName && item.branchId !== this.selectedBranchId;
      }
    });

    if (isDuplicateName) {
      this.toastr.error(
        'Branch with this name already exists!',
        'Duplicate Entry',
      );
      return false;
    }

    return true;
  }

  saveBranch() {
    if (!this.validateForm()) {
      return;
    }

    this.isLoading = true;

    let payload = {
      branchId: this.service.branchModel.branchId,
      companyId: Number($('#companyId').val()) || 1,
      branchCode: this.service.branchModel.branchCode,
      branchName: this.service.branchModel.branchName,
      contactPerson: this.service.branchModel.contactPerson,
      phone: this.service.branchModel.phone,
      email: this.service.branchModel.email,
      address: this.service.branchModel.address,
      isHeadOffice: this.service.branchModel.isHeadOffice,
      isActive: $('#isActive').val() === 'true' ? true : false,
      createdBy: this.service.branchModel.createdBy,
      updatedBy: this.service.branchModel.updatedBy,
      companyName: this.service.branchModel.companyName,
    };

    if (this.service.branchModel.branchId === 0) {
      this.service.saveBranch(payload).subscribe({
        next: (res: any) => {
          this.toastr.success('Branch added successfully');
          this.fetchBranchList();
          this.reset();
          this.closePopup();
          this.isLoading = false;
        },
        error: (err: any) => {
          console.error(err);
          this.toastr.error('Failed to add branch');
          this.isLoading = false;
        },
      });
    } else {
      this.service.updateBranch(payload).subscribe({
        next: (res: any) => {
          this.toastr.success('Branch updated successfully');
          this.fetchBranchList();
          this.reset();
          this.closePopup();
          this.isLoading = false;
        },
        error: (err: any) => {
          console.error(err);
          this.toastr.error('Failed to update branch');
          this.isLoading = false;
        },
      });
    }
  }

  deleteBranch(ID: number) {
    Swal.fire({
      title: 'Delete Branch?',
      text: 'Are you sure you want to delete this branch?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, Delete',
      cancelButtonText: 'Cancel',
      reverseButtons: true,
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c757d',
    }).then((result) => {
      if (result.isConfirmed) {
        this.isLoading = true;

        this.service.deleteBranch(ID).subscribe({
          next: (res: any) => {
            this.toastr.success('Branch removed successfully');
            this.fetchBranchList();
            this.isLoading = false;
          },
          error: (err: any) => {
            console.error(err);
            this.toastr.error('Failed to delete branch');
            this.isLoading = false;
          },
        });
      }
    });
  }

  reset() {
    this.selectedBranchId = null;
    this.service.branchModel = {
      branchId: 0,
      companyId: 0,
      branchCode: '',
      branchName: '',
      contactPerson: '',
      phone: '',
      email: '',
      address: '',
      isHeadOffice: true,
      isActive: true,
      createdBy: 0,
      updatedBy: 0,
      companyName: '',
    };

    setTimeout(() => {
      $('#isActive').val('true').trigger('change');
      $('#companyId').val('Select').trigger('change');
    }, 50);
  }
}
