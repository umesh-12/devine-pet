import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  OnInit,
} from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
declare var $: any;
import 'select2';
import Swal from 'sweetalert2';
import { AddPromotionService } from './add-promotion.service';
import { environment } from '../../../../environments/environment';
import {
  addPromotionModel,
  PromotionProductModel,
} from './add-promotion.models';

@Component({
  selector: 'app-add-promotion',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './add-promotion.component.html',
})
export class AddPromotionComponent implements OnInit, AfterViewInit {
  isLoading: boolean = false;
  searchTerm: string = '';
  baseurl = environment.apiBaseUrl;
  allVariants: any[] = [];

  selectedPromotionId: number = 0;
  selectedBannerFile: File | null = null;

  selectedBranchId: number | null = null;

  saveData: string = 'Save Promotion';
  updateData: string = 'Update Promotion';

  branchList: any[] = [];
  productList: any[] = [];
  variantList: any[] = [];
  promotionList: any[] = [];
  filteredPromotionList: any[] = [];

  // ==========================================
  // PAGINATION VARIABLES
  // ==========================================
  currentPage: number = 1;
  pageSize: number = 7;

  companyCategory: any[] = [];

  showPopup: boolean = false;
  showPopupStatus: boolean = false;

  getBannerUrl(img: string): string {
    if (!img) return '';
    if (img.startsWith('data:image')) return img; // base64
    if (img.startsWith('http')) return img; // full URL
    if (img === 'string') return ''; // Swagger ko test data
    return `${this.baseurl.replace(/\/api\/?$/, '')}/${img.replace(/^\//, '')}`; // server path
  }

  removeBanner() {
    this.service.addPromotionModel.bannerImage = '';
    this.selectedBannerFile = null;
    const fileInput = document.querySelector(
      'input[name="bannerImage"]',
    ) as HTMLInputElement;
    if (fileInput) fileInput.value = '';
  }

  //  openPopup method
  openPopup(ID: any = 0) {
    this.showPopup = true;
    this.selectedPromotionId = ID;
    setTimeout(() => {
      $('#branchId').select2();
      $('#discountType').select2();
      $('#isActive').select2();
      $('#productId').select2();
      $('#productVariantId').select2();

      // Product change huda variant load garne
      $('#productId')
        .off('change.promo')
        .on('change.promo', (e: any) => {
          const productId = Number(e.target.value) || 0;
          this.variantList = this.allVariants.filter(
            (v) => Number(v.productId) === productId,
          );
          this.cdr.detectChanges();
          $('#productVariantId').val('').trigger('change');
        });
    }, 200);

    if (!ID || ID === 0) {
      this.reset(); // Naya form kholne par fields clear aur reset ho jayengi
    } else {
      this.editPromotionById(ID);
    }
  }

  closePopup() {
    this.showPopup = false;
  }

  constructor(
    public service: AddPromotionService,
    private toastr: ToastrService,
    private el: ElementRef,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.fetchPromotionList();
    this.fetchBranchList();
    this.fetchProductList();
    this.fetchAllVariants();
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

  fetchAllVariants() {
    this.service.getForAllProductVariant().subscribe({
      next: (res: any) => {
        this.allVariants = res.data || res || [];
      },
      error: (err: any) => console.error(err),
    });
  }

  fetchProductList() {
    this.service.getProductList().subscribe({
      next: (res: any) => {
        this.productList = res.data || res || [];
      },
      error: (err: any) => console.error(err),
    });
  }

  fetchPromotionList() {
    debugger
    this.isLoading = true;
    this.service.getPromotionList().subscribe({
      next: (res: any) => {
        this.promotionList = res ?? [];
        this.filterPromotion();
        console.log(this.promotionList, ' this.promotionList');

        this.isLoading = false;
      },
      error: (err: any) => {
        console.error(err);
        this.isLoading = false;
      },
    });
  }

  filterPromotion() {
    this.currentPage = 1;
    if (!this.searchTerm || this.searchTerm.trim() === '') {
      this.filteredPromotionList = this.promotionList;
    } else {
      const search = this.searchTerm.toLowerCase().trim();
      this.filteredPromotionList = this.promotionList.filter((item) => {
        const matchName =
          item.promotionName &&
          item.promotionName.toLowerCase().includes(search);
        const matchTitle =
          item.promotionTitle &&
          item.promotionTitle.toLowerCase().includes(search);
        const matchBranch =
          item.branchName && item.branchName.toLowerCase().includes(search);
        const matchType =
          item.discountType && item.discountType.toLowerCase().includes(search);
        return matchName || matchTitle || matchBranch || matchType;
      });
    }
  }

  // ==========================================
  // PAGINATION METHODS
  // ==========================================
  get paginatedItems(): any[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.filteredPromotionList.slice(
      startIndex,
      startIndex + this.pageSize,
    );
  }

  get totalPages(): number {
    return Math.ceil(this.filteredPromotionList.length / this.pageSize) || 1;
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

  // ==========================================
  // PRODUCT ADD / REMOVE
  // ==========================================
  addProduct() {
    const productId = Number($('#productId').val()) || 0;
    const productVariantId = Number($('#productVariantId').val()) || 0;

    if (!productId) {
      this.toastr.warning('Please select a product');
      return;
    }

    const exists = this.service.addPromotionModel.products.some(
      (p) =>
        p.productId === productId && p.productVariantId === productVariantId,
    );
    if (exists) {
      this.toastr.warning('This product is already added');
      return;
    }

    const item = new PromotionProductModel();
    item.productId = productId;
    item.productVariantId = productVariantId;
    // item.productName = $('#productId option:selected').text().trim();
    // item.variantName = productVariantId
    //   ? $('#productVariantId option:selected').text().trim()
    //   : '';

    this.service.addPromotionModel.products.push(item);

    $('#productId').val('').trigger('change');
    $('#productVariantId').val('').trigger('change');
  }

  removeProduct(index: number) {
    this.service.addPromotionModel.products.splice(index, 1);
  }
  // ==========================================

  // Banner select garda base64 string ma convert garera model ma rakhne
  onBannerSelected(event: any): void {
    const file = event.target.files?.[0];
    if (!file) return;

    this.selectedBannerFile = file;
    const reader = new FileReader();
    reader.onload = () => {
      this.service.addPromotionModel.bannerImage = reader.result as string;
    };
    reader.readAsDataURL(file);
  }
  // ==========================================
  // COMPLETE FORM VALIDATION
  // ==========================================
  validateForm(): boolean {
    const m = this.service.addPromotionModel;
    const discountType = $('#discountType').val();
    const discountValue = Number(m.discountValue);

    if (!m.promotionName || m.promotionName.trim() === '') {
      this.toastr.error('Promotion Name is required.');
      return false;
    }

    if (!m.promotionTitle || m.promotionTitle.trim() === '') {
      this.toastr.error('Promotion Title is required.');
      return false;
    }

    if (!discountType) {
      this.toastr.error('Please select a Discount Type.');
      return false;
    }

    if (!m.discountValue || isNaN(discountValue) || discountValue <= 0) {
      this.toastr.error('Discount Value must be greater than 0.');
      return false;
    }

    if (discountType === 'PERCENT' && discountValue > 100) {
      this.toastr.error('Percentage discount cannot be more than 100.');
      return false;
    }

    if (
      m.priority !== null &&
      m.priority !== undefined &&
      Number(m.priority) < 0
    ) {
      this.toastr.error('Priority cannot be negative.');
      return false;
    }

    if (!m.startDate) {
      this.toastr.error('Start Date is required.');
      return false;
    }

    if (!m.endDate) {
      this.toastr.error('End Date is required.');
      return false;
    }

    if (new Date(m.endDate) < new Date(m.startDate)) {
      this.toastr.error('End Date cannot be before Start Date.');
      return false;
    }

    // Banner image (optional) - max 2MB
    // if (
    //   this.selectedBannerFile &&
    //   this.selectedBannerFile.size > 2 * 1024 * 1024
    // ) {
    //   this.toastr.error('Banner image must be less than 2MB.');
    //   return false;
    // }

    if (!m.products || m.products.length === 0) {
      this.toastr.error('At least one product is required.');
      return false;
    }

    // Duplicate promotion name check
    const isDuplicateName = this.promotionList.some((item) => {
      const sameName =
        item.promotionName?.toLowerCase().trim() ===
        m.promotionName?.toLowerCase().trim();

      if (!m.promotionId || m.promotionId === 0) {
        return sameName;
      }
      return sameName && item.promotionId !== m.promotionId;
    });

    if (isDuplicateName) {
      this.toastr.error(
        'Promotion with this name already exists!',
        'Duplicate Entry',
      );
      return false;
    }

    return true;
  }

  savePromotion() {
    const m = this.service.addPromotionModel;
    this.isLoading = true;

    if (!this.validateForm()) return;

    let payload = {
      promotionId: m.promotionId,
      promotionName: m.promotionName,
      promotionTitle: m.promotionTitle,
      description: m.description,
      bannerImage: this.selectedBannerFile ? m.bannerImage : (m.bannerImage || ''),
      discountType: $('#discountType').val() || '',
      discountValue: Number(m.discountValue) || 0,
      startDate: m.startDate ? new Date(m.startDate).toISOString() : null,
      endDate: m.endDate ? new Date(m.endDate).toISOString() : null,
      branchId: Number($('#branchId').val()) || 0,
      priority: Number(m.priority) || 0,
      displayOnHome: m.displayOnHome,
      displayOnProduct: m.displayOnProduct,
      isActive: $('#isActive').val() === 'true' ? true : false,
      createdBy: m.createdBy,
      updatedBy: m.updatedBy,
      // productName / variantName hataera matra backend lai pathaune
      products: m.products.map((p) => ({
        promotionProductId: p.promotionProductId,
        promotionId: m.promotionId,
        productId: p.productId,
        productVariantId: p.productVariantId,
        createdBy: p.createdBy,
        createdDate: p.createdDate || new Date().toISOString(),
      })),
    };
    console.log(
      'SEND len:',
      payload.bannerImage?.length,
      'tail:',
      payload.bannerImage?.slice(-12),
    );
    if (m.promotionId === 0) {
      this.service.savePromotion(payload).subscribe({
        next: (res: any) => {
          this.toastr.success('Promotion added successfully');
          this.fetchPromotionList();
          this.reset();
          this.closePopup();
          this.isLoading = false;
        },
        error: (err: any) => {
          console.error(err);
          this.toastr.error(err?.error?.error || 'Failed to add promotion');
          this.isLoading = false;
        },
      });
    } else {
      if (!this.selectedPromotionId) return;

      this.service
        .updatePromotion(this.selectedPromotionId, payload)
        .subscribe({
          next: (res: any) => {
            this.toastr.success('Promotion updated successfully');
            this.fetchPromotionList();
            this.reset();
            this.closePopup();
            this.isLoading = false;
          },
          error: (err: any) => {
            console.error(err);
            this.toastr.error('Failed to update promotion');
            this.isLoading = false;
          },
        });
      this.isLoading = false;
    }
  }

  editPromotionById(id: number) {
    this.isLoading = true;
    const m = this.service.addPromotionModel;

    this.service.getPromotionById(id).subscribe({
      next: (res: any) => {
        const d = res.data || res;
        console.log(res, 'res data');

        m.promotionId = d.promotionId;
        m.promotionName = d.promotionName;
        m.promotionTitle = d.promotionTitle;
        m.description = d.description;
        m.bannerImage = d.bannerImage;
        m.discountType = d.discountType;
        m.discountValue = d.discountValue;
        m.branchId = d.branchId;
        m.priority = d.priority;
        m.displayOnHome = d.displayOnHome;
        m.displayOnProduct = d.displayOnProduct;
        m.isActive = d.isActive;
        m.createdBy = d.createdBy;
        m.createdDate = d.createdDate;
        m.updatedBy = d.updatedBy ?? 0;
        m.updatedDate = d.updatedDate ?? '';

        // date input ko lagi YYYY-MM-DD format
        m.startDate = d.startDate ? d.startDate.substring(0, 10) : '';
        m.endDate = d.endDate ? d.endDate.substring(0, 10) : '';

        // Products
        m.products = (d.products || []).map((p: any) => {
          const item = new PromotionProductModel();
          item.promotionProductId = p.promotionProductId;
          item.promotionId = p.promotionId;
          item.productId = p.productId;
          item.productVariantId = p.productVariantId;
          item.createdBy = p.createdBy;
          item.createdDate = p.createdDate;
          return item;
        });

        this.selectedPromotionId = d.promotionId;

        // Select2 haru ma value set garne (popup render bhaisakepachi)
        setTimeout(() => {
          $('#branchId').val(String(d.branchId)).trigger('change');
          $('#discountType').val(d.discountType).trigger('change');
          $('#isActive').val(String(d.isActive)).trigger('change');
        }, 300);

        this.cdr.detectChanges();
        this.isLoading = false;
      },
      error: (err: any) => {
        console.error(err);
        this.toastr.error(err?.error?.error || 'Failed to load promotion');
        this.isLoading = false;
      },
    });
  }

  reset() {
    this.service.addPromotionModel = new addPromotionModel();
    this.selectedPromotionId = 0;
    this.selectedBannerFile = null;
    this.variantList = [];

    // Select2 haru reset
    $('#branchId').val('').trigger('change');
    $('#discountType').val('').trigger('change');
    $('#isActive').val('true').trigger('change');
    $('#productId').val('').trigger('change');
    $('#productVariantId').val('').trigger('change');

    // File input clear
    const fileInput = document.querySelector(
      'input[name="bannerImage"]',
    ) as HTMLInputElement;
    if (fileInput) fileInput.value = '';
  }

  deletePromotion(ID: number) {
    Swal.fire({
      title: 'Delete Promotion?',
      text: 'Are you sure you want to delete this promotion?',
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

        const updatedBy = 0; // login user ko id xa bhane tyo rakhnus

        this.service.changePatch(ID, false, updatedBy).subscribe({
          next: (res: any) => {
            this.toastr.success('Promotion removed successfully');
            this.fetchPromotionList();
            this.isLoading = false;
          },
          error: (err: any) => {
            console.error(err);
            this.toastr.error(
              err?.error?.error || 'Failed to delete promotion',
            );
            this.isLoading = false;
          },
        });
      }
    });
  }
}
