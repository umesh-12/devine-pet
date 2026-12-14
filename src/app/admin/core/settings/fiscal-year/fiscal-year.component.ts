import { AfterViewInit, Component, ElementRef, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
declare var $: any;
import 'select2';
import Swal from 'sweetalert2';
import { FiscalYearService } from './fiscal-year.service';

@Component({
  selector: 'app-fiscal-year',
  imports: [CommonModule, FormsModule],
  templateUrl: './fiscal-year.component.html',
})
export class FiscalYearComponent implements OnInit, AfterViewInit {
  isLoading: boolean = false;
  searchTerm: string = '';
  // Track selected fiscal year ID for editing
  selectedFiscalYearId: number | null = null;

  saveData: string = 'Save ';
  updateData: string = 'Update';

  fiscalYearList: any[] = []; // ओरिजिनल डाटा राख्न
  filteredFiscalYearList: any[] = []; // फिल्टर भएको डाटा

  // ==========================================
  // PAGINATION VARIABLES
  // ==========================================
  currentPage: number = 1; // हालको पेज नम्बर
  pageSize: number = 25; // एउटा पेजमा देखिने रो (Rows) को संख्या

  constructor(
    public service: FiscalYearService,
    private toastr: ToastrService,
    private el: ElementRef,
  ) {}

  ngOnInit(): void {
    this.fetchFiscalYearList();
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      $('#isActive').select2();
    }, 200);
  }

  // Fetch fiscal year List
  fetchFiscalYearList() {
    this.isLoading = true;
    this.service.getFiscalYearList().subscribe({
      next: (res: any) => {
        debugger;
         this.fiscalYearList = res?.data;
        this.isLoading = false;
        this.filterCategories();
      },
      error: (err: any) => {
        console.error(err);
        this.isLoading = false;
      },
    });
  }

  filterCategories() {
    // सर्च गर्दा जहिले पनि पहिलो पेज (Page 1) बाट देखाउनका लागि
    this.currentPage = 1;
    if (!this.searchTerm || this.searchTerm.trim() === '') {
      this.filteredFiscalYearList = this.fiscalYearList;
    } else {
      const search = this.searchTerm.toLowerCase().trim();
      this.filteredFiscalYearList = this.fiscalYearList.filter((item) => {
        const matchName =
          item.fiscalYear && item.fiscalYear.toLowerCase().includes(search);

        const matchToDate =
          item.toDate && item.toDate.toLowerCase().includes(search);
        const matchFromDate =
          item.fromDate && item.fromDate.toLowerCase().includes(search);
        return matchName || matchFromDate || matchToDate;
      });
    }
  }

  // ==========================================
  // PAGINATION METHODS
  // ==========================================
  get paginatedItems(): any[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.filteredFiscalYearList.slice(
      startIndex,
      startIndex + this.pageSize,
    );
  }

  get totalPages(): number {
    return Math.ceil(this.filteredFiscalYearList.length / this.pageSize);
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
  // PAGINATION METHODS END
  // ==========================================

  // getFiscalYearId
  getFiscalYearId(ID: number) {
    this.isLoading = true;
    this.selectedFiscalYearId = ID;

    this.service.getFiscalYearById(ID).subscribe({
      next: (res: any) => {
        this.service.fiscalYearModel = {
          fiscalYearId: res.data.fiscalYearId,
          fiscalYear: res.data.fiscalYear,
          shortDate: res.data.shortDate,
          bookClose: res.data.bookClose,
          isActive: res.data.isActive,
          createdDate: res.data.createdDate
            ? new Date(res.data.createdDate).toISOString().split('T')[0]
            : '',
          createdBy: res.data.createdBy,
          updatedDate: res.data.updatedDate
            ? new Date(res.data.updatedDate).toISOString().split('T')[0]
            : '',
          updatedBy: res.data.updatedBy,
        };

        // jQuery मार्फत Date Input मा Value सेट गर्ने (YYYY-MM-DD ढाँचामा)
        if (res.data.fromDate) {
          $('#fromDate').val(res.data.fromDate.split('T')[0]);
        }
        if (res.data.toDate) {
          $('#toDate').val(res.data.toDate.split('T')[0]);
        }

        // Select2 UI अपडेट गर्ने
        setTimeout(() => {
          const activeStatus = String(res.data.isActive); // 'true' or 'false'
          $('#isActive').val(activeStatus).trigger('change');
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
  // VALIDATION FUNCTION
  // ==========================================
  validateForm(): boolean {
    const model = this.service.fiscalYearModel;
    const fromDateVal = $('#fromDate').val();
    const toDateVal = $('#toDate').val();
    const isActiveVal = $('#isActive').val();

    // १. Fiscal Year Name Field Validation
    if (!model.fiscalYear || model.fiscalYear.trim() === '') {
      this.toastr.error('Fiscal Year is required.');
      return false;
    }

    // २. From Date Field Validation
    if (!fromDateVal || fromDateVal.toString().trim() === '') {
      this.toastr.error('From Date is required.');
      return false;
    }

    // ३. To Date Field Validation
    if (!toDateVal || toDateVal.toString().trim() === '') {
      this.toastr.error('To Date is required.');
      return false;
    }

    // ४. Date Range Logic: From Date भन्दा To Date पछि वा बराबर हुनुपर्छ
    if (new Date(fromDateVal) > new Date(toDateVal)) {
      this.toastr.error('From Date cannot be greater than To Date.');
      return false;
    }

    // ५. Status (Select2) Validation
    if (
      isActiveVal === null ||
      isActiveVal === undefined ||
      isActiveVal === '' ||
      isActiveVal === 'Select'
    ) {
      this.toastr.error('Please select status (Show/Hide).');
      return false;
    }

    // ६. Duplicate Check (नाम दोहोरिएको छ कि छैन जाँच्ने)
    const isDuplicate = this.fiscalYearList.some((item) => {
      const sameName =
        item.fiscalYear?.toLowerCase().trim() ===
        model.fiscalYear?.toLowerCase().trim();

      if (model.fiscalYearId === 0) {
        return sameName; // Save गर्दा
      } else {
        return sameName && item.fiscalYearId !== model.fiscalYearId; // Update गर्दा
      }
    });

    if (isDuplicate) {
      this.toastr.error('This Fiscal Year already exists!', 'Duplicate Entry');
      return false;
    }

    return true;
  }

  saveFiscalYear() {
    // Validation चेक गर्ने, fail भएमा save प्रक्रिया रोक्ने
    if (!this.validateForm()) {
      return;
    }

    this.isLoading = true;
    let payload = {
      fiscalYearId: this.service.fiscalYearModel.fiscalYearId,
      fromDate: $('#fromDate').val(),
      toDate: $('#toDate').val(),
      fiscalYear: this.service.fiscalYearModel.fiscalYear,
      shortDate: this.service.fiscalYearModel.shortDate,
      bookClose: this.service.fiscalYearModel.bookClose,
      isActive: $('#isActive').val() === 'true' ? true : false,
      createdDate: new Date().toISOString(),
      createdBy: this.service.fiscalYearModel.createdBy,
      updatedDate: new Date().toISOString(),
      updatedBy: this.service.fiscalYearModel.updatedBy,
    };

    if (this.service.fiscalYearModel.fiscalYearId === 0) {
      this.service.postFiscalYear(payload).subscribe({
        next: (res: any) => {
          this.toastr.success('Fiscal Year added successfully');
          this.fetchFiscalYearList();
          this.reset();
          this.isLoading = false;
        },
        error: (err: any) => {
          console.error(err);
          this.isLoading = false;
        },
      });
    } else {
      if (this.service.fiscalYearModel.fiscalYearId !== 0) {
        this.service.updateFiscalYear(payload).subscribe({
          next: (res: any) => {
            this.toastr.success('Fiscal Year updated successfully');
            this.fetchFiscalYearList();
            this.reset();
            this.isLoading = false;
          },
          error: (err: any) => {
            console.error(err);
            this.isLoading = false;
          },
        });
      }
    }
  }

  deleteFiscalYear(ID: number) {
    Swal.fire({
      title: 'Delete Fiscal Year?',
      text: 'Are you sure you want to delete this fiscal year?',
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

        this.service.deleteFiscalYear(ID).subscribe({
          next: (res: any) => {
            this.toastr.success('Item removed from Fiscal Year');
            this.fetchFiscalYearList();
            this.isLoading = false;
          },
          error: (err: any) => {
            console.error(err);
            this.toastr.error(
              'Failed to delete fiscal year. Please try again.',
            );
            this.isLoading = false;
          },
        });
      } else if (result.dismiss === Swal.DismissReason.cancel) {
        this.toastr.error('Delete cancelled');
      }
    });
  }

  reset() {
    this.service.fiscalYearModel = {
      fiscalYearId: 0,
      fiscalYear: '',
      shortDate: '',
      bookClose: true,
      isActive: true,
      createdDate: '',
      createdBy: 0,
      updatedDate: '',
      updatedBy: 0,
    };

    // Date Fields र Select2 खाली गराउने
    $('#fromDate').val('');
    $('#toDate').val('');

    setTimeout(() => {
      $('#isActive').val('').trigger('change.select2');
    }, 50);
  }
}
