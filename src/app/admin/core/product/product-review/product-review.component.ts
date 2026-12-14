import { AuthService } from '../../../../shared-services/authService/auth.service';
import { AfterViewInit, Component, ElementRef, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
declare var $: any;
import 'select2';
import Swal from 'sweetalert2';
import { ProductReviewService } from './product-review.service';
export class ProductReviewModel {
  id: number = 0;
  ProductReviewName: string = '';
  description: string = '';
  isActive: boolean = true;
  createdDate: any;
}

@Component({
  selector: 'app-product-review',
  imports: [CommonModule, FormsModule],
  templateUrl: './product-review.component.html',
})
export class ProductReviewComponent implements OnInit, AfterViewInit {
  isLoading: boolean = false;
  searchTerm: string = '';
  // Track selected product ID for editing
  selectedProductId: number | null = null;
  customerId: number | null = null;

  saveData: string = 'Save';
  updateData: string = 'Update';

  ProductReviewList: any[] = []; // ओरिजिनल डाटा राख्न
  filteredProductReviewList: any[] = []; // फिल्टर भएको डाटा

  allProducts: any[] = [];

  // ==========================================
  // PAGINATION VARIABLES
  // ==========================================
  currentPage: number = 1; // हालको पेज नम्बर
  pageSize: number = 25; // एउटा पेजमा देखिने रो (Rows) को संख्या

  constructor(
    public service: ProductReviewService,
    public authService: AuthService,
    private toastr: ToastrService,
    private el: ElementRef,
  ) {}

  ngOnInit(): void {
    this.customerId = this.authService.getUserId();
    this.fetchProductReviewList();
    this.fetchProductList();
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      $('#product').select2();
      $('#isActive').select2();
    }, 200);
  }

  // ==========================================
  // FETCH PRODUCTS LIST
  // ==========================================
  fetchProductList() {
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

  // Fetch Product Review List
  fetchProductReviewList() {
    this.isLoading = true;
    this.service.getProductReviewList().subscribe({
      next: (res: any) => {
        this.ProductReviewList = res.data;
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
      this.filteredProductReviewList = this.ProductReviewList;
    } else {
      const search = this.searchTerm.toLowerCase().trim();
      this.filteredProductReviewList = this.ProductReviewList.filter((item) => {
        const matchProductName =
          item.productName && item.productName.toLowerCase().includes(search);
        const matchcustomerName =
          item.customerName && item.customerName.toLowerCase().includes(search);
        return matchProductName || matchcustomerName;
      });
    }
  }

  // ==========================================
  // PAGINATION METHODS
  // ==========================================
  // १. हालको पेजका लागि सिमित आइटमहरू मात्र काट्ने (Slice गर्ने)`

  get paginatedItems(): any[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.filteredProductReviewList.slice(
      startIndex,
      startIndex + this.pageSize,
    );
  }
  // २. जम्मा कति वटा पेजहरू बन्छन् भनेर निकाल्ने
  get totalPages(): number {
    return Math.ceil(this.filteredProductReviewList.length / this.pageSize);
  }
  // ३. एचटीएमएलमा देखाउनका लागि बढीमा ८ वटा पेज नम्बरहरूको मात्र एरे बनाउने (नयाँ लजिक)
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

  // // getByProductId
  getByProductId(ID: number) {
    this.isLoading = true;
    this.selectedProductId = ID;

    if (!this.selectedProductId) return;

    this.service.getByProductId(this.selectedProductId).subscribe({
      next: (res: any) => {
        const data = res.data;
        this.service.ProductReviewModel = {
          reviewId: data.reviewId,
          productId: data.productId,
          customerId: data.customerId,
          orderId: data.orderId,
          rating: data.rating,
          reviewTitle: data.reviewTitle,
          reviewText: data.reviewText,
        };

        this.isLoading = false;
      },
      error: (err: any) => {
        console.error(err);
        this.isLoading = false;
      },
    });
  }

  // // 1. Separate Validation Function
  // validateForm(): boolean {
  //   const model = this.service.ProductReviewModel;

  //   if (!model.ProductReviewName || model.ProductReviewName.trim() === '') {
  //     this.toastr.error('Pet Type Name is required.');
  //     return false;
  //   }
  //   if (!model.description || model.description.trim() === '') {
  //     this.toastr.error('Description is required.');
  //     return false;
  //   }
  //   if (
  //     $('#isActive').val() === null ||
  //     $('#isActive').val() === undefined ||
  //     ($('#isActive').val() as any) === ''
  //   ) {
  //     this.toastr.error('Please select if the pet type is active.');
  //     return false;
  //   }

  //   const isDuplicate = this.ProductReviewList.some((item) => {
  //     const sameName =
  //       item.ProductReviewName?.toLowerCase().trim() ===
  //       model.ProductReviewName?.toLowerCase().trim();
  //     if (model.id === 0) {
  //       return sameName;
  //     } else {
  //       return sameName && item.id !== model.id;
  //     }
  //   });
  //   if (isDuplicate) {
  //     this.toastr.error(
  //       'This Pet Type Name already exists!',
  //       'Duplicate Entry',
  //     );
  //     return false;
  //   }

  //   return true;
  // }

  saveProductReview() {
    // if (!this.validateForm()) {
    //   return;
    // }

    this.isLoading = true;
    let payload = {
      productId: $('#product').val(),
      customerId: this.customerId,
      orderId: 0,
      rating: this.service.ProductReviewModel.rating,
      reviewTitle: this.service.ProductReviewModel.reviewTitle,
      reviewText: this.service.ProductReviewModel.reviewText,
    };

    if (this.service.ProductReviewModel.reviewId === 0) {
      this.service.postProductReview(payload).subscribe({
        next: (res: any) => {
          this.toastr.success('Product Review added successfully');
          this.fetchProductReviewList();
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

  reset() {
    this.service.ProductReviewModel = {
      reviewId: 0,
      productId: 0,
      customerId: 0,
      orderId: 0,
      rating: 0,
      reviewTitle: '',
      reviewText: '',
    };
  }
}
