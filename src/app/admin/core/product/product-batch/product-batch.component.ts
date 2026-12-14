import { AfterViewInit, Component, ElementRef, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
declare var $: any;
import 'select2';
import Swal from 'sweetalert2';
import { environment } from '../../../../../environments/environment';
import { ProductBatchService } from './product-batch.service';
import { productBatchModel } from './product-batch.models';

@Component({
  selector: 'app-product-batch',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './product-batch.component.html',
})
export class ProductBatchComponent implements OnInit, AfterViewInit {
  isLoading: boolean = false;
  searchTerm: string = '';
  baseurl = environment.apiBaseUrl;

  selectedProductBatchId: number | null = null;
  getProductItem: any = null;
  selectedBatch: boolean = false;
  selectedImported: boolean = false;
  selectedPriceLocked: boolean = false;
  isSelected: boolean = false;

  // INR disable/enable नियन्त्रण गर्ने variable
  isInrDisabled: boolean = false;

  saveData: string = 'Save Batch';
  updateData: string = 'Update Batch';

  productBatchList: any[] = [];
  filterProductBatchList: any[] = [];
  productList: any[] = [];

  // Pagination Variables
  currentPage: number = 1;
  pageSize: number = 25;

  showPopup: boolean = false;
  branchList: any[] = [];
  fiscalYearList: any[] = [];

  get todayDate(): string {
    return new Date().toISOString().split('T')[0];
  }

  constructor(
    public service: ProductBatchService,
    private toastr: ToastrService,
    private el: ElementRef,
  ) {}

  ngOnInit(): void {
    this.fetchProductBatchList();
    this.getProductList();
    this.fetchBranchList();
    this.fetchFiscalYearList();
  }

  ngAfterViewInit(): void {}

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

  // Fetch fiscal year List
  fetchFiscalYearList() {

    this.isLoading = true;
    this.service.getFiscalYearList().subscribe({
      next: (res: any) => {
        const list = res?.data || [];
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

  // Quantity Change Handlers (Mutual Exclusion)
  onPurchaseQtyChange(value: number) {
    if (value && value > 0) {
      this.service.productBatchModel.openingQty = 0;
    }
  }

  onOpeningQtyChange(value: number) {
    if (value && value > 0) {
      this.service.productBatchModel.purchaseQty = 0;
    }
  }

  openPopup(id: number = 0) {
    this.showPopup = true;

    if (!id || id === 0) {
      this.reset();
      this.selectedBatch = false;
      this.isSelected = false;
    } else {
      this.getProductBatchById(id);
      this.isSelected = true;
      this.selectedBatch = false;
    }

    setTimeout(() => {
      $('#productId').select2();
      $('#isActive').select2();
      $('#branch-id').select2();
      $('#fiscalYearId').select2();

      // Event listener for Product Select change
      $('#productId').on('change', (e: any) => {
        const selectedId = Number($(e.target).val());
        this.service.productBatchModel.productId = selectedId || 0;
        if (selectedId) {
          this.getProductById(selectedId);
        }
      });

      // Event listeners to sync Select2 values directly to Model
      $('#branch-id').on('change', (e: any) => {
        this.service.productBatchModel.branchId = Number($(e.target).val());
      });

      $('#fiscalYearId').on('change', (e: any) => {
        this.service.productBatchModel.fiscalYearId = Number($(e.target).val());
      });

      $('#isActive').on('change', (e: any) => {
        this.service.productBatchModel.isActive = $(e.target).val() === 'true';
      });
    }, 200);
  }

  closePopup() {
    this.showPopup = false;
    this.selectedBatch = false;
  }

  fetchProductBatchList() {
    this.isLoading = true;
    this.service.getProductBatchList().subscribe({
      next: (res: any) => {
        this.productBatchList = res.data || res;
        this.isLoading = false;
        this.filterProductBatch();
      },
      error: (err: any) => {
        console.error(err);
        this.isLoading = false;
      },
    });
  }

  getProductById(ID: number) {
    this.service.getProductById(ID).subscribe({
      next: (res: any) => {
        this.getProductItem = res.data || res;

        // Check product settings
        this.selectedBatch = Boolean(res.data?.isBatchWise);
        this.selectedImported = Boolean(res.data?.isImported);
        this.selectedPriceLocked = Boolean(res.data?.isPriceLocked);

        if (!this.selectedBatch) {
          this.toastr.error(
            'Batch creation is not allowed for this selected product.',
          );
        }
      },
      error: (err: any) => console.error(err),
    });
  }

  getProductList() {
    this.service.getProductsList().subscribe({
      next: (res: any) => {
        this.productList = res.data || res;
      },
      error: (err: any) => console.error(err),
    });
  }

  filterProductBatch() {
    this.currentPage = 1;
    if (!this.searchTerm || this.searchTerm.trim() === '') {
      this.filterProductBatchList = this.productBatchList;
    } else {
      const search = this.searchTerm.toLowerCase().trim();
      this.filterProductBatchList = this.productBatchList.filter((item) => {
        const matchBatch =
          item.batchNo && item.batchNo.toLowerCase().includes(search);
        const matchProduct =
          item.productName && item.productName.toLowerCase().includes(search);
        const matchCode =
          item.productCode && item.productCode.toLowerCase().includes(search);
        return matchBatch || matchProduct || matchCode;
      });
    }
  }


  // INR मा परिवर्तन हुँदा चल्ने Method (INR -> NPR)
onInrChange() {
  const inr = Number(this.service.productBatchModel.purchasePriceINR);

  if (inr && inr > 0) {
    this.service.productBatchModel.exchangeRate = 1.6;
    // INR * 1.6 = NPR
    this.service.productBatchModel.purchasePriceNPR = Number(
      (inr * 1.6).toFixed(2)
    );
  }
}

// NPR मा परिवर्तन हुँदा चल्ने Method (NPR -> INR)
onNprChange() {
  const npr = Number(this.service.productBatchModel.purchasePriceNPR);

  if (npr && npr > 0) {
    this.service.productBatchModel.exchangeRate = 1.6;
    // NPR / 1.6 = INR
    this.service.productBatchModel.purchasePriceINR = Number(
      (npr / 1.6).toFixed(2)
    );
  }
}
  onRateChange() {
    this.onInrChange();
  }

  // Pagination Methods
  get paginatedItems(): productBatchModel[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.filterProductBatchList.slice(
      startIndex,
      startIndex + this.pageSize,
    );
  }

  get totalPages(): number {
    return Math.ceil(this.filterProductBatchList.length / this.pageSize) || 1;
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

  getProductBatchById(id: number) {
    this.isLoading = true;
    this.selectedProductBatchId = id;

    this.service.getProductBatchById(id).subscribe({
      next: (res: any) => {
        const data = res.data || res;
        this.selectedBatch = true;

        this.service.productBatchModel = {
          productBatchId: data.productBatchId || 0,
          productId: data.productId || 0,
          batchNo: data.batchNo || '',
          branchId: data.branchId || null,
          fiscalYearId: data.fiscalYearId || null,
          manufactureDate: data.manufactureDate
            ? data.manufactureDate.split('T')[0]
            : '',
          expiryDate: data.expiryDate ? data.expiryDate.split('T')[0] : '',
          purchaseQty: data.purchaseQty || 0,
          openingQty: data.openingQty || 0,
          purchasePriceNPR: data.purchasePriceNPR || 0,
          purchasePriceINR: data.purchasePriceINR || 0,
          exchangeRate: data.exchangeRate || 0,
          salesPrice: data.salesPrice || 0,
          mrp: data.mrp || 0,
          isActive: data.isActive ?? true,
          createdDate: data.createdDate ? data.createdDate.split('T')[0] : '',
          createdBy: data.createdBy || 0,
          updatedDate: data.updatedDate || new Date().toISOString(),
          updatedBy: data.updatedBy || 0,
          productName: data.productName || '',
          productCode: data.productCode || '',
        };

        if (data.productId) {
          this.getProductById(data.productId);
        }

        // Edit गर्दा NPR मात्र रहेछ भने INR लाई disable गर्ने
        if (
          data.purchasePriceNPR > 0 &&
          (!data.purchasePriceINR || data.purchasePriceINR === 0)
        ) {
          this.isInrDisabled = true;
        } else {
          this.isInrDisabled = false;
        }

        // Select2 Dropdowns sync with actual data
        setTimeout(() => {
          $('#productId')
            .val(String(this.service.productBatchModel.productId))
            .trigger('change.select2');
          $('#isActive')
            .val(String(this.service.productBatchModel.isActive))
            .trigger('change.select2');
          if (data.branchId) {
            $('#branch-id')
              .val(String(data.branchId))
              .trigger('change.select2');
          }
          if (data.fiscalYearId) {
            $('#fiscalYearId')
              .val(String(data.fiscalYearId))
              .trigger('change.select2');
          }
        }, 100);

        this.isLoading = false;
      },
      error: (err: any) => {
        console.error('Error fetching product batch:', err);
        this.toastr.error('Failed to load batch details');
        this.isLoading = false;
      },
    });
  }

  validateForm(): boolean {
    const model = this.service.productBatchModel;
    const selectedProduct = Number($('#productId').val() || model.productId);
    const selectedBranch = Number($('#branch-id').val() || model.branchId);
    const selectedFiscalYear = Number(
      $('#fiscalYearId').val() || model.fiscalYearId,
    );

    // १. Product selection validation
    if (!selectedProduct || selectedProduct === 0 || isNaN(selectedProduct)) {
      this.toastr.error('Please select a Product.');
      return false;
    }

    // २. Batch Enabled Validation
    if (!this.selectedBatch) {
      this.toastr.error('Batch creation is disabled for this product.');
      return false;
    }

    // ३. Batch Number Validation
    if (!model.batchNo || model.batchNo.trim() === '') {
      this.toastr.error('Batch Number is required.');
      return false;
    }

    // ४. Branch Selection Validation
    if (!selectedBranch || selectedBranch === 0 || isNaN(selectedBranch)) {
      this.toastr.error('Please select a Branch.');
      return false;
    }

    // ५. Fiscal Year Selection Validation
    if (
      !selectedFiscalYear ||
      selectedFiscalYear === 0 ||
      isNaN(selectedFiscalYear)
    ) {
      this.toastr.error('Please select a Fiscal Year.');
      return false;
    }

    // ६. Expiry Date > Manufacture Date Validation
    if (model.manufactureDate && model.expiryDate) {
      const mfg = new Date(model.manufactureDate);
      const exp = new Date(model.expiryDate);

      if (exp <= mfg) {
        this.toastr.error('Expiry Date must be greater than Manufacture Date.');
        return false;
      }
    }

    // ७. Price Negative Validation
    if (
      (model.purchasePriceNPR ?? 0) < 0 ||
      (model.purchasePriceINR ?? 0) < 0 ||
      (model.salesPrice ?? 0) < 0 ||
      (model.mrp ?? 0) < 0
    ) {
      this.toastr.error('Prices cannot be negative.');
      return false;
    }

    // ८. Quantity Negative Validation
    if ((model.purchaseQty ?? 0) < 0 || (model.openingQty ?? 0) < 0) {
      this.toastr.error('Quantities cannot be negative.');
      return false;
    }

    // ९. Duplicate Batch Number Validation
    const currentBatchId = Number(
      this.selectedProductBatchId || model.productBatchId || 0,
    );
    const inputBatchNo = model.batchNo.trim().toLowerCase();

    const isDuplicateBatch = this.productBatchList.some((item) => {
      const itemId = Number(item.productBatchId ?? item.id ?? 0);
      const itemProductId = Number(item.productId ?? item.ProductId ?? 0);

      return (
        (currentBatchId === 0 || itemId !== currentBatchId) &&
        itemProductId === selectedProduct &&
        item.batchNo?.trim().toLowerCase() === inputBatchNo
      );
    });

    if (isDuplicateBatch) {
      this.toastr.error(
        `Batch No '${model.batchNo}' already exists for this product!`,
      );
      return false;
    }

    return true;
  }

  saveProductBatch() {
    if (!this.validateForm()) {
      return;
    }

    this.isLoading = true;
    const model = this.service.productBatchModel;

    // Direct Sync values from Select2 UI elements safely
    model.productId = Number($('#productId').val()) || model.productId || 0;
    model.branchId = Number($('#branch-id').val());
    model.fiscalYearId = Number($('#fiscalYearId').val());
    model.isActive = $('#isActive').val() === 'true';

    if (!model.productBatchId || model.productBatchId === 0) {
      this.service.saveProductBatch(model).subscribe({
        next: () => {
          this.toastr.success('Product batch added successfully');
          this.fetchProductBatchList();
          this.reset();
          this.closePopup();
          this.isLoading = false;
        },
        error: (err: any) => {
          console.error(err);
          this.toastr.error('Failed to add Product Batch');
          this.isLoading = false;
        },
      });
    } else {
      this.service.updateProductBatch(model).subscribe({
        next: () => {
          this.toastr.success('Product batch updated successfully');
          this.fetchProductBatchList();
          this.reset();
          this.closePopup();
          this.isLoading = false;
        },
        error: (err: any) => {
          console.error(err);
          this.toastr.error('Failed to update Product Batch');
          this.isLoading = false;
        },
      });
    }
  }

  deleteProductBatch(id: number) {
    Swal.fire({
      title: 'Delete Product Batch?',
      text: 'Are you sure you want to delete this Batch record?',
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
        this.service.deleteProductBatch(id).subscribe({
          next: () => {
            this.toastr.success('Product Batch deleted successfully');
            this.fetchProductBatchList();
            this.isLoading = false;
          },
          error: (err: any) => {
            console.error(err);
            this.toastr.error('Failed to delete Product Batch');
            this.isLoading = false;
          },
        });
      }
    });
  }

  reset() {
    this.selectedBatch = true;
    this.selectedProductBatchId = null;
    this.isInrDisabled = false;
    this.service.productBatchModel = new productBatchModel();

    setTimeout(() => {
      $('#productId').val('0').trigger('change.select2');
      $('#isActive').val('true').trigger('change.select2');
      $('#branch-id').val('').trigger('change.select2');
      $('#fiscalYearId').val('').trigger('change.select2');
    }, 50);
  }
}
