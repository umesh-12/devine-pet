import { AfterViewInit, Component, ElementRef, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
declare var $: any;
import 'select2';
import Swal from 'sweetalert2';
import { BrandService } from './brand.service';

@Component({
  selector: 'app-brand',
  imports: [CommonModule, FormsModule],
  templateUrl: './brand.component.html',
})
export class BrandComponent implements OnInit, AfterViewInit {
  isLoading: boolean = false;
  brandList: any[] = [];
  searchTerm: string = '';
  // Track selected brand ID for editing
  selectedBrandId: number | null = null;

  saveData: string = 'Save Brand';
  updateData: string = 'Update Brand ';

  menuItemList: any[] = []; // ओरिजिनल डाटा राख्न
  filteredBrandList: any[] = []; // फिल्टर भएको डाटा

  // ==========================================
  // PAGINATION VARIABLES
  // ==========================================
  currentPage: number = 1; // हालको पेज नम्बर
  pageSize: number = 25; // एउटा पेजमा देखिने रो (Rows) को संख्या

  constructor(
    public service: BrandService,
    private toastr: ToastrService,
    private el: ElementRef,
  ) {}

  ngOnInit(): void {
    this.fetchBrandList();
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      $('#isActive').select2();
    }, 200);
  }

  // Fetch brand List
  fetchBrandList() {
    this.isLoading = true;
    this.service.getAllBrands().subscribe({
      next: (res: any) => {
        this.brandList = res.data;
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
      this.filteredBrandList = this.brandList;
    } else {
      const search = this.searchTerm.toLowerCase().trim();
      this.filteredBrandList = this.brandList.filter((item) => {
        const matchName =
          item.brandName && item.brandName.toLowerCase().includes(search);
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
    return this.filteredBrandList.slice(startIndex, startIndex + this.pageSize);
  }
  // २. जम्मा कति वटा पेजहरू बन्छन् भनेर निकाल्ने
  get totalPages(): number {
    return Math.ceil(this.filteredBrandList.length / this.pageSize);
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

  // getBrandId
  getBrandId(ID: number) {
    this.isLoading = true;
    this.selectedBrandId = ID;

    this.service.getBrandById(ID).subscribe({
      next: (res: any) => {
        this.service.brandModel = {
          brandId: res.data.brandId ?? 0,
          brandName: res.data.brandName ?? '',
          description: res.data.description ?? '',
          isActive: res.data.isActive,
          createdDate: res.data.createdDate
            ? res.data.createdDate.split('T')[0]
            : '',
          createdBy: res.data.createdBy ?? 0,
          updatedDate: res.data.updatedDate ?? '',
          updatedBy: res.data.updatedBy ?? 0,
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
    const model = this.service.brandModel;

    if (!model.brandName || model.brandName.trim() === '') {
      this.toastr.error('Brand Name is required.');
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
      this.toastr.error('Please select if the pet type is active.');
      return false;
    }

    const isDuplicate = this.brandList.some((item) => {
      const sameName =
        item.brandName?.toLowerCase().trim() ===
        model.brandName?.toLowerCase().trim();
      if (model.brandId === 0) {
        return sameName;
      } else {
        return sameName && item.brandId !== model.brandId;
      }
    });
    if (isDuplicate) {
      this.toastr.error(
        'This Pet Type Name already exists!',
        'Duplicate Entry',
      );
      return false;
    }

    return true;
  }

  saveBrand() {
    if (!this.validateForm()) {
      return;
    }

    this.isLoading = true;
    let payload = {
      brandId: this.service.brandModel.brandId,
      brandName: this.service.brandModel.brandName,
      description: this.service.brandModel.description,
      isActive: $('#isActive').val() === 'true' ? true : false,
      createdDate: new Date().toISOString(),
    };

    if (this.service.brandModel.brandId === 0) {
      this.service.postBrand(payload).subscribe({
        next: (res: any) => {
          this.toastr.success('Brand added successfully');
          this.fetchBrandList();
          this.reset();
          this.isLoading = false;
        },
        error: (err: any) => {
          console.error(err);
          this.isLoading = false;
        },
      });
    } else {
      if (this.service.brandModel.brandId !== 0) {
        this.service.updateBrand(payload).subscribe({
          next: (res: any) => {
            this.toastr.success('Brand updated successfully');
            this.fetchBrandList();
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

  // deleteBrand
  // deleteBrand(ID: number) {
  //   if (!confirm('Are you sure you want to delete this Brand ?')) return;

  //   this.isLoading = true;
  //   this.service.deleteBrand(ID).subscribe({
  //     next: (res: any) => {
  //       this.toastr.success('Item removed from Brand');
  //       this.fetchBrandList();
  //       this.isLoading = false;
  //     },
  //     error: (err: any) => {
  //       console.error(err);
  //       this.isLoading = false;
  //     }
  //   });
  // }

  deleteBrand(ID: number) {
    Swal.fire({
      title: 'Delete Brand?',
      text: 'Are you sure you want to delete this brand?',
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

        this.service.deleteBrand(ID).subscribe({
          next: (res: any) => {
            this.toastr.success('Item removed from Brand');
            this.fetchBrandList();
            this.isLoading = false;
          },
          error: (err: any) => {
            console.error(err);
            this.toastr.error('Failed to delete brand. Please try again.');
            this.isLoading = false;
          },
        });
      } else if (result.dismiss === Swal.DismissReason.cancel) {
        this.toastr.error('Delete cancelled');
      }
    });
  }

  reset() {
    this.service.brandModel = {
      brandId: 0,
      brandName: '',
      description: '',
      isActive: true,
      createdDate: new Date().toISOString(),
      createdBy: 0,
      updatedDate: '',
      updatedBy: 0,
    };
    // Reset गरेपछि Select2 UI लाई पनि 'true' (Default) मा फर्काउने
    setTimeout(() => {
      $('#isActive').val(' ').trigger('change.select2');
    }, 50);
  }
}
