import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { SalesReturnListService } from './sales-return-list.service';

@Component({
  selector: 'app-sales-return-list',
  imports: [CommonModule, FormsModule],
  templateUrl: './sales-return-list.component.html',
})
export class SalesReturnListComponent implements OnInit {
  isLoading = false;
  selectedSalesReturnId: number | null = null;

  showSalesReturnPopup: boolean = false;
  searchTerm: string = '';

  salesReturnList: any[] = []; // ओरिजिनल डाटा राख्न
  filteredSalesReturnList: any[] = []; // फिल्टर भएको डाटा

  salesReturnDetail: any = null; // popup को header info (returnNo, customer आदि)
  salesReturnProduct: any[] = []; // popup को products (data.details)

  // ==========================================
  // PAGINATION VARIABLES
  // ==========================================
  currentPage: number = 1; // हालको पेज नम्बर
  pageSize: number = 25; // एउटा पेजमा देखिने रो (Rows) को संख्या

  constructor(
    private service: SalesReturnListService,
    private toastr: ToastrService,
  ) {}

  ngOnInit(): void {
    this.fetchSalesReturnList();
  }

  // API: GET /api/SalesReturn/getall
  fetchSalesReturnList() {
    const branchId = 1;
    const fiscalYearId = 1;
    this.isLoading = true;
    this.service.getAllSalesReturn(branchId, fiscalYearId).subscribe({
      next: (res: any) => {
        this.salesReturnList = res?.data ?? [];
        this.isLoading = false;
        this.filterSalesReturn();
      },
      error: (err: any) => {
        console.error(err);
        this.toastr.error('Failed to load sales returns');
        this.isLoading = false;
      },
    });
  }

  filterSalesReturn() {
    // सर्च गर्दा जहिले पनि पहिलो पेज (Page 1) बाट देखाउनका लागि
    this.currentPage = 1;
    if (!this.searchTerm || this.searchTerm.trim() === '') {
      this.filteredSalesReturnList = this.salesReturnList;
    } else {
      const search = this.searchTerm.toLowerCase().trim();
      this.filteredSalesReturnList = this.salesReturnList.filter((item) => {
        const returnNo =
          item.returnNo && item.returnNo.toLowerCase().includes(search);
        const originalInvoiceNo =
          item.originalInvoiceNo &&
          item.originalInvoiceNo.toLowerCase().includes(search);
        const orderNumber =
          item.orderNumber && item.orderNumber.toLowerCase().includes(search);
        const customerName =
          item.customerName && item.customerName.toLowerCase().includes(search);
        return returnNo || originalInvoiceNo || orderNumber || customerName;
      });
    }
  }

  // ==========================================
  // PAGINATION METHODS
  // ==========================================
  // १. हालको पेजका लागि सिमित आइटमहरू मात्र काट्ने (Slice गर्ने)
  get paginatedItems(): any[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.filteredSalesReturnList.slice(
      startIndex,
      startIndex + this.pageSize,
    );
  }
  // २. जम्मा कति वटा पेजहरू बन्छन् भनेर निकाल्ने
  get totalPages(): number {
    return Math.ceil(this.filteredSalesReturnList.length / this.pageSize);
  }
  // ३. एचटीएमएलमा देखाउनका लागि बढीमा ८ वटा पेज नम्बरहरूको मात्र एरे बनाउने
  get pageNumbers(): number[] {
    const total = this.totalPages;
    const current = this.currentPage;
    const maxButtons = 8; // एक पटकमा देखाउनुपर्ने बढीमा ८ वटा बटन
    let startPage: number;
    let endPage: number;

    if (total <= maxButtons) {
      // यदि जम्मा पेज संख्या नै ८ वा सोभन्दा कम छ भने सबै पेज देखाउने
      startPage = 1;
      endPage = total;
    } else {
      // यदि ८ भन्दा बढी पेजहरू छन् भने हालको पेजलाई बिच (Center) मा पार्ने लजिक:
      const half = Math.floor(maxButtons / 2); // जस्तै: ४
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

    // प्राप्त स्टार्ट र एन्ड पेजको आधारमा एरे बनाउने
    const pages = [];
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    return pages;
  }

  // ४. पेज परिवर्तन गराउने फङ्सन
  setPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  // ५. Math.min लाई HTML मा सिधै कल गर्न नमिल्ने भएकोले हेल्पर राखिएको
  mathMin(val1: number, val2: number): number {
    return Math.min(val1, val2);
  }
  // ==========================================
  // PAGINATION METHODS END
  // ==========================================

  // ==========================================
  // POPUP (Sales Return Products)
  // ==========================================
  openSalesReturn(ID: number): void {
    this.showSalesReturnPopup = true;
    this.selectedSalesReturnId = ID;
    this.fetchSalesReturnProduct();

  }

  closeSalesReturn(): void {
    this.showSalesReturnPopup = false;
    this.selectedSalesReturnId = null;
    this.salesReturnDetail = null;
    this.salesReturnProduct = [];
  }

  // API: GET /api/SalesReturn/getbyid  ->  data.details ma products hunchhan
  fetchSalesReturnProduct() {
    if (!this.selectedSalesReturnId) return;
    debugger
    this.isLoading = true;
    this.service.getById(this.selectedSalesReturnId).subscribe({

      next: (res: any) => {
            debugger
        this.salesReturnDetail = res?.data ?? null;
        this.salesReturnProduct = res?.data?.details ?? [];
        this.isLoading = false;
      },
      error: (err: any) => {
        console.error(err);
        this.toastr.error('Failed to load sales returns product');
        this.isLoading = false;
      },
    });
  }

  // popup ko table ko jamma return amount
  get totalReturnAmount(): number {
    return this.salesReturnProduct.reduce(
      (sum, p) => sum + (p.returnAmount ?? 0),
      0,
    );
  }
}
