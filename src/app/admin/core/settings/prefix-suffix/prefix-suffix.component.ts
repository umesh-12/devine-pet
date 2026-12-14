import { AfterViewInit, Component, ElementRef, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
declare var $: any;
import 'select2';
import Swal from 'sweetalert2';
import { PrefixSuffixService } from './prefix-suffix.service';
import { environment } from '../../../../../environments/environment';

@Component({
  selector: 'app-prefix-suffix',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './prefix-suffix.component.html',
})
export class PrefixSuffixComponent implements OnInit, AfterViewInit {
  isLoading: boolean = false;
  searchTerm: string = '';
  baseurl = environment.apiBaseUrl;

  selectedPrefixSuffixId: number | null = null;

  saveData: string = 'Save Prefix Suffix';
  updateData: string = 'Update Prefix Suffix';

  prefixSuffixList: any[] = [];
  filterPrefixSuffix: any[] = [];

  voucherTypeList: any[] = [];
  fiscalYearList: any[] = [];
  branchList: any[] = [];

  // Pagination Variables
  currentPage: number = 1;
  pageSize: number = 25;

  showPopup: boolean = false;

  constructor(
    public service: PrefixSuffixService,
    private toastr: ToastrService,
    private el: ElementRef,
  ) {}

  ngOnInit(): void {
    this.fetchprefixSuffixList();
    this.getBranchList();
    this.getVoucherTypes();
    this.getFiscalYears();
  }

  ngAfterViewInit(): void {}

  openPopup(ID: any = 0) {
    this.showPopup = true;

    setTimeout(() => {
      $('#status').select2();
      $('#branchId').select2();
      $('#voucherTypeId').select2();
      $('#fiscalYearId').select2();
    }, 200);

    if (!ID || ID === 0) {
      this.reset();
    } else {
      this.getPrefixSuffixId(ID);
    }
  }

  closePopup() {
    this.showPopup = false;
  }

  fetchprefixSuffixList() {
    this.isLoading = true;
    this.service.getPrefixSuffixList().subscribe({
      next: (res: any) => {
        this.prefixSuffixList = res.data || res;
        this.isLoading = false;
        this.filterPrefixSuffixes();
      },
      error: (err: any) => {
        console.error(err);
        this.isLoading = false;
      },
    });
  }

  getBranchList() {
    this.service.getBranchList().subscribe({
      next: (res: any) => {
        this.branchList = res.data || res;
      },
      error: (err: any) => console.error(err),
    });
  }

  getVoucherTypes() {
    this.service.getVoucherTypeList().subscribe({
      next: (res: any) => {
        this.voucherTypeList = res.data || res;
      },
      error: (err: any) => console.error(err),
    });
  }

  getFiscalYears() {
    this.service.getFiscalYearList().subscribe({
      next: (res: any) => {
        this.fiscalYearList = res.data || res;
      },
      error: (err: any) => console.error(err),
    });
  }

  filterPrefixSuffixes() {
    this.currentPage = 1;
    if (!this.searchTerm || this.searchTerm.trim() === '') {
      this.filterPrefixSuffix = this.prefixSuffixList;
    } else {
      const search = this.searchTerm.toLowerCase().trim();
      this.filterPrefixSuffix = this.prefixSuffixList.filter((item) => {
        const matchPrefix =
          item.prefix && item.prefix.toLowerCase().includes(search);
        const matchSuffix =
          item.suffix && item.suffix.toLowerCase().includes(search);
        const matchVoucher =
          item.voucherName && item.voucherName.toLowerCase().includes(search);
        const matchFiscal =
          item.fiscalYear && item.fiscalYear.toLowerCase().includes(search);
        return matchPrefix || matchSuffix || matchVoucher || matchFiscal;
      });
    }
  }

  // Pagination Methods
  get paginatedItems(): any[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.filterPrefixSuffix.slice(
      startIndex,
      startIndex + this.pageSize,
    );
  }

  get totalPages(): number {
    return Math.ceil(this.filterPrefixSuffix.length / this.pageSize) || 1;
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

  getPrefixSuffixId(ID: number) {
    this.isLoading = true;
    this.selectedPrefixSuffixId = ID;

    this.service.getPrefixSuffixById(ID).subscribe({
      next: (res: any) => {
        const data = res.data || res;
        this.service.prefixSuffixModel = {
          prefixSuffixId: data.prefixSuffixId ?? 0,
          voucherTypeId: data.voucherTypeId ?? 0,
          fiscalYearId: data.fiscalYearId ?? 0,
          startIndex: data.startIndex ?? 0,
          prefix: data.prefix ?? '',
          suffix: data.suffix ?? '',
          updatedIndex: data.updatedIndex ?? 0,
          branchId: data.branchId ?? 0,
          narration: data.narration ?? '',
          status: data.status ?? true,
          createdBy: data.createdBy ?? 0,
          updatedBy: data.updatedBy ?? 0,
          voucherName: data.voucherName ?? '',
          fiscalYear: data.fiscalYear ?? '',
          branchName: data.branchName ?? '',
        };

        setTimeout(() => {
          $('#status').val(String(data.status)).trigger('change');
          $('#branchId').val(String(data.branchId)).trigger('change');
          $('#voucherTypeId')
            .val(String(data.voucherTypeId ?? 0))
            .trigger('change');
          $('#fiscalYearId')
            .val(String(data.fiscalYearId ?? 0))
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

validateForm(): boolean {
    const model = this.service.prefixSuffixModel;
    const branchId = Number($('#branchId').val());
    const selectedVoucher = Number($('#voucherTypeId').val());
    const selectedFiscal = Number($('#fiscalYearId').val());

    // 1. Branch Validation
    if (!branchId || branchId === 0 || isNaN(branchId)) {
      this.toastr.error('Please select a Branch Name.');
      return false;
    }

    // 2. Voucher Type Validation
    if (!selectedVoucher || selectedVoucher === 0 || isNaN(selectedVoucher)) {
      this.toastr.error('Please select a Voucher Type.');
      return false;
    }

    // 3. Fiscal Year Validation
    if (!selectedFiscal || selectedFiscal === 0 || isNaN(selectedFiscal)) {
      this.toastr.error('Please select a Fiscal Year.');
      return false;
    }

    // 4. Prefix Validation (Required)
    if (
      model.prefix === null ||
      model.prefix === undefined ||
      model.prefix.toString().trim() === ''
    ) {
      this.toastr.error('Prefix is required.');
      return false;
    }

    // 5. Suffix Validation (Required)
    if (
      model.suffix === null ||
      model.suffix === undefined ||
      model.suffix.toString().trim() === ''
    ) {
      this.toastr.error('Suffix is required.');
      return false;
    }

    // 6. Start Index Validation (Null/Undefined Check & Non-negative Check)
    if (
      model.startIndex === null ||
      model.startIndex === undefined ||
      model.startIndex === ('' as any)
    ) {
      this.toastr.error('Start Index is required.');
      return false;
    }

    if (Number(model.startIndex) < 0) {
      this.toastr.error('Start Index cannot be negative.');
      return false;
    }

    // 7. Updated Index Validation (Non-negative Check if provided)
    if (
      model.updatedIndex !== null &&
      model.updatedIndex !== undefined &&
      model.updatedIndex !== ('' as any)
    ) {
      if (Number(model.updatedIndex) < 0) {
        this.toastr.error('Updated Index cannot be negative.');
        return false;
      }
    }

    // 8. Duplicate Check
    const isDuplicate = this.prefixSuffixList.some((item) => {
      const sameBranch = Number(item.branchId) === branchId;
      const sameVoucher = Number(item.voucherTypeId) === selectedVoucher;
      const sameFiscal = Number(item.fiscalYearId) === selectedFiscal;

      const isNotSelf = this.selectedPrefixSuffixId
        ? item.prefixSuffixId !== this.selectedPrefixSuffixId // UPDATE (Edit) case
        : true; // POST (Add New) case

      return sameBranch && sameVoucher && sameFiscal && isNotSelf;
    });

    if (isDuplicate) {
      this.toastr.error(
        'Record already exists for this Branch, Voucher Type, and Fiscal Year.',
      );
      return false;
    }

    return true;
  }

  savePrefixSuffix() {
    if (!this.validateForm()) {
      return;
    }

    this.isLoading = true;

    const payload: any = {
      prefixSuffixId: this.service.prefixSuffixModel.prefixSuffixId,
      voucherTypeId: Number($('#voucherTypeId').val()) || 0,
      fiscalYearId: Number($('#fiscalYearId').val()) || 0,
      startIndex: Number(this.service.prefixSuffixModel.startIndex) || 0,
      prefix: this.service.prefixSuffixModel.prefix,
      suffix: this.service.prefixSuffixModel.suffix,
      updatedIndex: Number(this.service.prefixSuffixModel.updatedIndex) || 0,
      branchId: Number($('#branchId').val()),
      narration: this.service.prefixSuffixModel.narration,
      status: $('#status').val() === 'true' ? true : false,
      createdBy: this.service.prefixSuffixModel.createdBy,
      updatedBy: this.service.prefixSuffixModel.updatedBy,
      voucherName: '',
      fiscalYear: '',
      branchName: '',
    };

    if (payload.prefixSuffixId === 0) {
      this.service.savePrefixSuffix(payload).subscribe({
        next: (res: any) => {
          this.toastr.success('Prefix Suffix added successfully');
          this.fetchprefixSuffixList();
          this.reset();
          this.closePopup();
          this.isLoading = false;
        },
        error: (err: any) => {
          console.error(err);
          this.toastr.error('Failed to add Prefix Suffix');
          this.isLoading = false;
        },
      });
    } else {
      this.service.updatePrefixSuffix(payload).subscribe({
        next: (res: any) => {
          this.toastr.success('Prefix Suffix updated successfully');
          this.fetchprefixSuffixList();
          this.reset();
          this.closePopup();
          this.isLoading = false;
        },
        error: (err: any) => {
          console.error(err);
          this.toastr.error('Failed to update Prefix Suffix');
          this.isLoading = false;
        },
      });
    }
  }

  deletePrefixSuffix(ID: number) {
    Swal.fire({
      title: 'Delete Prefix Suffix?',
      text: 'Are you sure you want to delete this Prefix Suffix record?',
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

        this.service.deletePrefixSuffix(ID).subscribe({
          next: (res: any) => {
            this.toastr.success('Prefix Suffix removed successfully');
            this.fetchprefixSuffixList();
            this.isLoading = false;
          },
          error: (err: any) => {
            console.error(err);
            this.toastr.error('Failed to delete Prefix Suffix');
            this.isLoading = false;
          },
        });
      }
    });
  }

  reset() {
    this.selectedPrefixSuffixId = null;
    this.service.prefixSuffixModel = {
      prefixSuffixId: 0,
      voucherTypeId: 0,
      fiscalYearId: 0,
      startIndex: 0,
      prefix: '',
      suffix: '',
      updatedIndex: 0,
      branchId: 0,
      narration: '',
      status: true,
      createdBy: 0,
      updatedBy: 0,
      voucherName: '',
      fiscalYear: '',
      branchName: '',
    };

    setTimeout(() => {
      $('#status').val('true').trigger('change');
      $('#branchId').val('0').trigger('change');
      $('#voucherTypeId').val('0').trigger('change');
      $('#fiscalYearId').val('0').trigger('change');
    }, 50);
  }
}
