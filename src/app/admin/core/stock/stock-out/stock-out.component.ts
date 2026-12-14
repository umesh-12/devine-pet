import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  NgZone,
  OnInit,
} from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
declare var $: any;
import 'select2';
import Swal from 'sweetalert2';
import { StockOutService } from './stock-out.service';
import { AuthService } from '../../../../shared-services/authService/auth.service';
import { stockOutModel } from './stock-out.models';

@Component({
  selector: 'app-stock-out',
  imports: [CommonModule, FormsModule],
  templateUrl: './stock-out.component.html',
})
export class StockOutComponent {
  isLoading: boolean = false;
  StockOutReasonList: any[] = [];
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
  stockOutPerPage: number = 25; // एउटा पेजमा देखिने रो (Rows) को संख्या

  stockOutList: any[] = []; // ओरिजिनल डाटा राख्न
  filteredStockOutList: any[] = []; // फिल्टर भएको डाटा
  paginatedStockOut: any[] = [];
  userId: number | null = null;

  constructor(
    public service: StockOutService,
    private toastr: ToastrService,
    private authService: AuthService,
    private zone: NgZone,
    private el: ElementRef,
  ) {}

  private initSelect2Events(): void {
    const $selects = $(this.el.nativeElement).find('.select2');
    $selects.select2();
  }

  ngOnInit(): void {
    this.userId = this.authService.getUserId();
    this.fetchStockOutList();
    this.fetchBranchList();
    this.fetchFiscalYearList();
    this.fetchProductList();
    this.fetchProductVariant();
    this.fetchProductBatchList();
    this.FetchStockOutReasonList();
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.initSelect2Events();
    }, 150);
    this.selectProductId();
  }

  // ==========================================
  // FETCH STOCK  LIST
  // ==========================================

  fetchStockOutList() {
    this.isLoading = true;
    const branchId = 1;
    const fiscalYearId = 1;
    this.service.getStockOutList(branchId, fiscalYearId).subscribe({
      next: (res: any) => {
        this.stockOutList = res;
        console.log(this.stockOutList, 'this.stockOutList');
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

  // ==========================================
  // FETCH PRODUCT BATCH  LIST
  // ==========================================
  stockOutReasons: { stockOutReasonId: number; reasonName: string }[] = [];

  FetchStockOutReasonList() {
    this.isLoading = true;
    this.service.getStockOutReason().subscribe({
      next: (res: any) => {
        this.StockOutReasonList = res.data || res;
        this.stockOutReasons = res.data || res;
        this.isLoading = false;
      },
      error: (err: any) => {
        console.error(err);
        this.isLoading = false;
      },
    });
  }

  getReasonName(id: number): string {
    return (
      this.stockOutReasons.find((r) => r.stockOutReasonId === id)?.reasonName ??
      '-'
    );
  }

  resetStock() {
    this.service.stockOutModel = new stockOutModel();
    $('#branchId').val('').trigger('change.select2');
    $('#fiscalYearId').val('').trigger('change.select2');
    $('#productId').val('').trigger('change.select2');
    $('#productVariantId').val('').trigger('change.select2');
    $('#productBatchId').val('').trigger('change.select2');
    $('#stockOutReasonId').val('').trigger('change.select2');
  }

  // ==========================================
  // VALIDATE STOCK OUT
  // ==========================================
  private validateStockOut(): boolean {
    const branchId = Number($('#branchId').val());
    const fiscalYearId = Number($('#fiscalYearId').val());
    const productId = Number($('#productId').val());
    const productVariantId = Number($('#productVariantId').val());
    const productBatchId = Number($('#productBatchId').val());
    const stockOutReasonId = Number($('#stockOutReasonId').val());
    const qty = Number(this.service.stockOutModel.quantity);

    if (!branchId) {
      this.toastr.error('Please select Branch');
      return false;
    }
    if (!fiscalYearId) {
      this.toastr.error('Please select Fiscal Year');
      return false;
    }
    if (!productId) {
      this.toastr.error('Please select Product');
      return false;
    }

    // Product Variant required chha bhane yo block rakhnus, navaye hataidinus
    // if (!productVariantId) {
    //   this.toastr.error('Please select Product Variant');
    //   return false;
    // }

    if (!productBatchId) {
      this.toastr.error('Please select Product Batch');
      return false;
    }
    if (!qty || qty <= 0) {
      this.toastr.error('Quantity must be greater than 0');
      return false;
    }
    if (!Number.isInteger(qty)) {
      this.toastr.error('Quantity must be a whole number');
      return false;
    }

    // Selected batch ko available qty, navetiyo bhane overall available qty
    const selectedBatch = this.availablebatchproduct.find(
      (b: any) => Number(b.productBatchId) === productBatchId,
    );
    const maxQty = Number(
      selectedBatch?.availableQty ?? this.selectedAvailableQty ?? 0,
    );


    if (qty > maxQty) {
      this.toastr.error(`Quantity cannot exceed available stock (${maxQty})`);
      return false;
    }

    if (!stockOutReasonId) {
      this.toastr.error('Please select Stock Out Reason');
      return false;
    }

    return true;
  }

  // ==========================================
  //SAVE STOCK OUT
  // ==========================================

  saveStockOut() {
    if (!this.validateStockOut()) {
      return; // validation fail bhayo bhane save hudaina
    }
    const payload = {
      stockOutId: 0,
      branchId: Number($('#branchId').val()),
      fiscalYearId: Number($('#fiscalYearId').val()),
      productId: Number($('#productId').val()),
      productVariantId: Number($('#productVariantId').val()),
      productBatchId: Number($('#productBatchId').val()),
      quantity: Number(this.service.stockOutModel.quantity),
      stockOutReasonId: Number($('#stockOutReasonId').val()),
      remarks: this.service.stockOutModel.remarks,
      createdBy: this.userId, // login gareko user ko id rakhnus
    };

    this.isLoading = true;
    this.service.saveStockOut(payload).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        this.toastr.success('Stock out added successfully');
        this.resetStock();
        this.fetchStockOutList(); // <-- list refresh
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
      this.filteredStockOutList = this.stockOutList.filter(
        (item) =>
          item.branchName?.toLowerCase().includes(this.searchTerm) ||
          item.productName?.toLowerCase().includes(this.searchTerm),
      );
    } else {
      this.filteredStockOutList = [...this.stockOutList];
    }
    this.updatePaginatedStocks();
  }

  public updatePaginatedStocks(): void {
    const startIndex = (this.currentPage - 1) * this.stockOutPerPage;
    const endIndex = startIndex + this.stockOutPerPage;
    this.paginatedStockOut = this.filteredStockOutList.slice(
      startIndex,
      endIndex,
    );
  }

  get totalPages(): number {
    return (
      Math.ceil(this.filteredStockOutList.length / this.stockOutPerPage) || 1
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

  availablebatchproduct: any[] = [];
  selectedAvailableQty: number | null = null;

  private selectProductId(): void {
    $('#productId').on('select2:select', (e: any) => {
      const productId = Number(e.target.value);
      const branchId = 1;
      const fiscalYearId = 1;

      this.service
        .availablebatchproduct(productId, branchId, fiscalYearId)
        .subscribe({
          next: (res: any) => {
            const list = res?.data ?? res;
            this.availablebatchproduct = Array.isArray(list) ? list : [];
            this.selectedAvailableQty =
              this.availablebatchproduct[0]?.availableQty ?? null;

            setTimeout(() => {
              this.availablebatchproduct;
            }, 300);
          },
          error: (err: any) => console.error(err),
        });
    });
  }
  onQuantityChange(value: any, input?: HTMLInputElement): void {
    if (value === null || value === '') {
      this.service.stockOutModel.quantity = value;
      return;
    }

    let qty = Number(value);
    const max = this.selectedAvailableQty ?? 0;
    let clamped = false;

    if (qty < 0) {
      qty = 0;
      clamped = true;
    }
    if (qty > max) {
      qty = max;
      clamped = true;
      this.toastr.error(`Only ${max} available in stock`);
    }
    if (!Number.isInteger(qty)) {
      qty = Math.floor(qty);
      clamped = true;
    }

    this.service.stockOutModel.quantity = qty;

    // screen ko input ma pani value force garne (4 → 3)
    if (clamped && input) {
      input.value = String(qty);
    }
  }

  onQuantityBlur(input: HTMLInputElement): void {
    const max = this.selectedAvailableQty ?? 0;
    if (Number(input.value) > max) {
      input.value = String(max);
      this.service.stockOutModel.quantity = max;
    }
  }
  // minus (-), plus (+) ra 'e' type garna didaina
  blockInvalidKeys(event: KeyboardEvent): void {
    if (['-', '+', 'e', 'E'].includes(event.key)) {
      event.preventDefault();
    }
  }
}
