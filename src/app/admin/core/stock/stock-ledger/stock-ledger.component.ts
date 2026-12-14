import { AfterViewInit, Component, ElementRef, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
declare var $: any;
import 'select2';
import Swal from 'sweetalert2';
import { StockLedgerService } from './stock-ledger.service';

@Component({
  selector: 'app-stock',
  imports: [CommonModule, FormsModule],
  templateUrl: './stock-ledger.component.html',
})
export class StockLedgerComponent {
  isLoading: boolean = false;

  // Track selected pet type ID for editing
  selectedStockId: number | null = null;

  branchList: any[] = [];
  fiscalYearList: any[] = [];
  allProducts: any[] = [];
  productVariantList: any[] = [];
  productBatchList: any[] = [];

  // ==========================================
  // PAGINATION VARIABLES
  // ==========================================
  searchTerm: string = '';
  currentPage: number = 1; // हालको पेज नम्बर
  stockLedgerPerPage: number = 25; // एउटा पेजमा देखिने रो (Rows) को संख्या

  stockLedgerList: any[] = []; // ओरिजिनल डाटा राख्न
  filteredStockLedgerList: any[] = []; // फिल्टर भएको डाटा
  paginatedStockLedger: any[] = [];

  constructor(
    public service: StockLedgerService,
    private toastr: ToastrService,
    private el: ElementRef,
  ) {}

  private initSelect2Events(): void {
    const $selects = $(this.el.nativeElement).find('.select2');
    $selects.select2();
  }

  ngOnInit(): void {
    this.fetchStockLedgerList();
    this.fetchBranchList();
    this.fetchFiscalYearList();
    this.fetchProductList();
    this.fetchProductVariant();
    this.fetchProductBatchList();
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.initSelect2Events();
    }, 150);
  }

  // ==========================================
  // FETCH STOCK  LIST
  // ==========================================

  fetchStockLedgerList() {
    this.isLoading = true;
    this.service.getStockLedger().subscribe({
      next: (res: any) => {
        this.stockLedgerList = res;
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
  // FETCH BRANCH  LIST
  // ==========================================
  fetchBranchList() {
    this.isLoading = true;
    this.service.getBranchList().subscribe({
      next: (res: any) => {
        this.branchList = res.data || res;
        this.isLoading = false;
      },
      error: (err: any) => {
        console.error(err);
        this.isLoading = false;
      },
    });
  }

  // ==========================================
  // FETCH FISCAL YEAR LIST
  // ==========================================
  fetchFiscalYearList() {
    this.isLoading = true;
    this.service.getFiscalYearList().subscribe({
      next: (res: any) => {
        const list = res?.data;
        this.fiscalYearList = list.filter((item: any) => {
          return item.isActive == true;
        });
        this.isLoading = false;
      },
      error: (err: any) => {
        console.error(err);
        this.isLoading = false;
      },
    });
  }

  // ==========================================
  // FETCH PRODUCTS LIST
  // ==========================================
  public fetchProductList(): void {
    this.isLoading = true;
    this.service.getProductsList().subscribe({
      next: (res: any) => {
        this.allProducts = res.data || [];
        this.isLoading = false;
      },
      error: (err: any) => {
        console.error(err);
        this.isLoading = false;
        this.toastr.error('Failed to load products list');
      },
    });
  }

  // ==========================================
  // FETCH PRODUCT VARIANT  LIST
  // ==========================================
  public fetchProductVariant(): void {
    this.isLoading = true;
    this.service.getProductVariant().subscribe({
      next: (res: any) => {
        this.productVariantList = res.data || [];
        this.isLoading = false;
      },
      error: (err: any) => {
        console.error(err);
        this.isLoading = false;
        this.toastr.error('Failed to load product variant list');
      },
    });
  }

  // ==========================================
  // FETCH PRODUCT BATCH  LIST
  // ==========================================

  fetchProductBatchList() {
    this.isLoading = true;
    this.service.getProductBatchList().subscribe({
      next: (res: any) => {
        this.productBatchList = res.data || res;

        this.isLoading = false;
      },
      error: (err: any) => {
        console.error(err);
        this.isLoading = false;
      },
    });
  }

  getStockLedgerList() {
    let payload = {
      branchId: $('#branchId').val(),
      fiscalYearId: $('#fiscalYearId').val(),
      productId: $('#productId').val(),
      productVariantId: $('#productVariantId').val(),
      productBatchId: $('#productBatchId').val(),
      fromDate: $('#fromDate').val(),
      todate: $('#todate').val(),
    };

    this.isLoading = true;
    this.service.getStockLedger(payload).subscribe({
      next: (res: any) => {
        this.stockLedgerList = res.data || res;

        this.isLoading = false;
        this.resetStock();
      },
      error: (err: any) => {
        console.error(err);
        this.isLoading = false;
      },
    });
  }
  resetStock() {
    $('#branchId').val('').trigger('change.select2');
    $('#fiscalYearId').val('').trigger('change.select2');
    $('#productId').val('').trigger('change.select2');
    $('#productVariantId').val('').trigger('change.select2');
    $('#productBatchId').val('').trigger('change.select2');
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
      this.filteredStockLedgerList = this.stockLedgerList.filter(
        (item) =>
          item.branchName?.toLowerCase().includes(this.searchTerm) ||
          item.productName?.toLowerCase().includes(this.searchTerm),
      );
    } else {
      this.filteredStockLedgerList = [...this.stockLedgerList];
    }
    this.updatePaginatedStocks();
  }

  public updatePaginatedStocks(): void {
    const startIndex = (this.currentPage - 1) * this.stockLedgerPerPage;
    const endIndex = startIndex + this.stockLedgerPerPage;
    this.paginatedStockLedger = this.filteredStockLedgerList.slice(
      startIndex,
      endIndex,
    );
  }

  get totalPages(): number {
    return (
      Math.ceil(
        this.filteredStockLedgerList.length / this.stockLedgerPerPage,
      ) || 1
    );
  }

  public getPagesArray(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  public changePage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.updatePaginatedStocks();
  }
  // ==========================================
  // PAGINATION METHODS END
  // ==========================================
}
