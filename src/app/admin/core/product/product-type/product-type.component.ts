import { AfterViewInit, Component, ElementRef, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
declare var $: any;
import 'select2';
import Swal from 'sweetalert2';
import { ProductTypeService } from './product-type.service';

@Component({
  selector: 'app-product-type',
  imports: [CommonModule, FormsModule],
  templateUrl: './product-type.component.html',
})
export class ProductTypeComponent implements OnInit, AfterViewInit {
  isLoading: boolean = false;
  searchTerm: string = '';

  // Track selected Product type ID for editing
  selectedProductTypeId: number | null = null;

  saveData: string = 'Save Product';
  updateData: string = 'Update Product ';

  productTypeList: any[] = []; // ओरिजिनल डाटा राख्न
  filteredProductTypeList: any[] = []; // फिल्टर भएको डाटा

  // ==========================================
  // PAGINATION VARIABLES
  // ==========================================
  currentPage: number = 1; // हालको पेज नम्बर
  pageSize: number = 25; // एउटा पेजमा देखिने रो (Rows) को संख्या

  constructor(
    public service: ProductTypeService,
    private toastr: ToastrService,
    private el: ElementRef,
  ) {}

  ngOnInit(): void {
    this.fetchproductTypeList();
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      $('#isActive').select2();
    }, 200);
  }

  // Fetch Product type List
  fetchproductTypeList() {
    this.isLoading = true;
    this.service.getProductTypeList().subscribe({
      next: (res: any) => {
        this.productTypeList = res.data;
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
      this.filteredProductTypeList = this.productTypeList;
    } else {
      const search = this.searchTerm.toLowerCase().trim();
      this.filteredProductTypeList = this.productTypeList.filter((item) => {
        const matchName =
          item.productTypeName &&
          item.productTypeName.toLowerCase().includes(search);
        const matchDescription =
          item.description && item.description.toLowerCase().includes(search);
        return matchName || matchDescription;
      });
    }
  }

  // ==========================================
  // PAGINATION METHODS
  // ==========================================
  // १. हालको पेजका लागि सिमित आइटमहरू मात्र काट्ने (Slice गर्ने)`

  get paginatedItems(): any[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.filteredProductTypeList.slice(
      startIndex,
      startIndex + this.pageSize,
    );
  }
  // २. जम्मा कति वटा पेजहरू बन्छन् भनेर निकाल्ने
  get totalPages(): number {
    return Math.ceil(this.filteredProductTypeList.length / this.pageSize);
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

  // getProductTypeId
  getProductTypeId(ID: number) {
    this.isLoading = true;
    this.selectedProductTypeId = ID;

    this.service.getProductTypeById(ID).subscribe({
      next: (res: any) => {
        this.service.productTypeModel = {
          productTypeId: res.data.productTypeId ?? 0,
          productTypeName: res.data.productTypeName ?? '',
          description: res.data.description ?? '',
          isActive: res.data.isActive,
          createdBy: res.data.createdBy,
          updatedBy: res.data.updatedBy,
        };

        // Select2 लाई String भ्यालु दिएर UI अपडेट गर्ने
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

  // 1. Separate Validation Function
  validateForm(): boolean {
    const model = this.service.productTypeModel;

    if (!model.productTypeName || model.productTypeName.trim() === '') {
      this.toastr.error('Product Type Name is required.');
      return false;
    }
    if (!model.description || model.description.trim() === '') {
      this.toastr.error('Description is required.');
      return false;
    }
    if (
      $('#isActive').val() === null ||
      $('#isActive').val() === undefined ||
      ($('#isActive').val() as any) === ''
    ) {
      this.toastr.error('Please select if the Product type is active.');
      return false;
    }

    const isDuplicate = this.productTypeList.some((item) => {
      const sameName =
        item.productTypeName?.toLowerCase().trim() ===
        model.productTypeName?.toLowerCase().trim();
      if (model.productTypeId === 0) {
        return sameName;
      } else {
        return sameName && item.productTypeId !== model.productTypeId;
      }
    });
    if (isDuplicate) {
      this.toastr.error(
        'This Product Type Name already exists!',
        'Duplicate Entry',
      );
      return false;
    }

    return true;
  }

  saveProductType() {
    if (!this.validateForm()) {
      return;
    }

    this.isLoading = true;
    let payload = {
      productTypeId: this.service.productTypeModel.productTypeId,
      productTypeName: this.service.productTypeModel.productTypeName,
      description: this.service.productTypeModel.description,
      isActive: $('#isActive').val() === 'true' ? true : false,
      createdBy: this.service.productTypeModel.createdBy,
      updatedBy: this.service.productTypeModel.updatedBy,
    };

    if (this.service.productTypeModel.productTypeId === 0) {
      this.service.postProductType(payload).subscribe({
        next: (res: any) => {
          this.toastr.success('Product Type added successfully');
          this.fetchproductTypeList();
          this.reset();
          this.isLoading = false;
        },
        error: (err: any) => {
          console.error(err);
          this.isLoading = false;
        },
      });
    } else {
      if (this.service.productTypeModel.productTypeId !== 0) {
        this.service.updateProductType(payload).subscribe({
          next: (res: any) => {
            this.toastr.success('update Product type successfully');
            this.fetchproductTypeList();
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

  // deleteProductType
  // deleteProductType(ID: number) {
  //   if (!confirm('Are you sure you want to delete this Product Type ?')) return;

  //   this.isLoading = true;
  //   this.service.deleteProductType(ID).subscribe({
  //     next: (res: any) => {
  //       this.toastr.success('Item removed from Product Type');
  //       this.fetchproductTypeList();
  //       this.isLoading = false;
  //     },
  //     error: (err: any) => {
  //       console.error(err);
  //       this.isLoading = false;
  //     }
  //   });
  // }

  deleteProductType(ID: number) {
    Swal.fire({
      title: 'Delete Product Type?',
      text: 'Are you sure you want to delete this Product type?',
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

        this.service.deleteProductType(ID).subscribe({
          next: (res: any) => {
            this.toastr.success('Item removed from Product Type');
            this.fetchproductTypeList();
            this.isLoading = false;
          },
          error: (err: any) => {
            console.error(err);
            this.toastr.error('Failed to delete Product type');
            this.isLoading = false;
          },
        });
      } else if (result.dismiss === Swal.DismissReason.cancel) {
        this.toastr.error('Delete cancelled');
      }
    });
  }

  reset() {
    this.service.productTypeModel = {
      productTypeId: 0,
      productTypeName: '',
      description: '',
      isActive: true,
      createdBy: 0,
      updatedBy: 0,
    };
    // Reset गरेपछि Select2 UI लाई पनि 'true' (Default) मा फर्काउने
    setTimeout(() => {
      $('#isActive').val(' ').trigger('change.select2');
    }, 50);
  }
}
