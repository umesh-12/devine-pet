import { AfterViewInit, Component, ElementRef, OnInit } from '@angular/core';
import { CategoryService } from './category.service';
import { ToastrService } from 'ngx-toastr';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
declare var $: any;
import 'select2';
import Swal from 'sweetalert2';
export class categoryModel {
  id: number = 0;
  categoryId: number = 0;
  categoryName: string = '';
  description: string = '';
  isActive: boolean = true;
  createdDate: any;
}

@Component({
  selector: 'app-category',
  imports: [CommonModule, FormsModule],
  templateUrl: './category.component.html',
})
export class CategoryComponent implements OnInit, AfterViewInit {
  isLoading: boolean = false;
  searchTerm: string = '';
  // Track selected category ID for editing
  selectedCategoryId: number | null = null;

  saveData: string = 'Save Category';
  updateData: string = 'Update Category ';

  categoryList: any[] = []; // ओरिजिनल डाटा राख्न
  filteredCategoryList: any[] = []; // फिल्टर भएको डाटा

  // ==========================================
  // PAGINATION VARIABLES
  // ==========================================
  currentPage: number = 1; // हालको पेज नम्बर
  pageSize: number = 25; // एउटा पेजमा देखिने रो (Rows) को संख्या

  constructor(
    public service: CategoryService,
    private toastr: ToastrService,
    private el: ElementRef,
  ) {}

  ngOnInit(): void {
    this.fetchcategoryList();
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      $('#isActive').select2();
    }, 200);
  }

  // Fetch category List
  fetchcategoryList() {
    this.isLoading = true;
    this.service.getCategories().subscribe({
      next: (res: any) => {
        this.categoryList = res.data;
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
      this.filteredCategoryList = this.categoryList;
    } else {
      const search = this.searchTerm.toLowerCase().trim();
      this.filteredCategoryList = this.categoryList.filter((item) => {
        const matchName =
          item.categoryName && item.categoryName.toLowerCase().includes(search);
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
    return this.filteredCategoryList.slice(
      startIndex,
      startIndex + this.pageSize,
    );
  }
  // २. जम्मा कति वटा पेजहरू बन्छन् भनेर निकाल्ने
  get totalPages(): number {
    return Math.ceil(this.filteredCategoryList.length / this.pageSize);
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

  // getCategoryId
  getCategoryById(ID: number) {
    this.isLoading = true;
    this.selectedCategoryId = ID;

    this.service.getCategoryById(ID).subscribe({
      next: (res: any) => {
        this.service.categoryModel = {
          categoryId: res.data.categoryId ?? 0,
          categoryName: res.data.categoryName ?? '',
          description: res.data.description ?? '',
          isActive: res.data.isActive,
          createdDate: res.data.createdDate
            ? res.data.createdDate.split('T')[0]
            : '',
          createdBy: res.data.createdBy ?? 0,
          updatedDate: res.data.updatedDate
            ? res.data.updatedDate.split('T')[0]
            : '',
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
    const model = this.service.categoryModel;

    if (!model.categoryName || model.categoryName.trim() === '') {
      this.toastr.error('Category Name is required.');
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
      this.toastr.error('Please select if the category is active.');
      return false;
    }

    const isDuplicate = this.categoryList.some((item) => {
      const sameName =
        item.categoryName?.toLowerCase().trim() ===
        model.categoryName?.toLowerCase().trim();
      if (model.categoryId === 0) {
        return sameName;
      } else {
        return sameName && item.categoryId !== model.categoryId;
      }
    });
    if (isDuplicate) {
      this.toastr.error(
        'This Category Name already exists!',
        'Duplicate Entry',
      );
      return false;
    }

    return true;
  }

  saveCategory() {
    if (!this.validateForm()) {
      return;
    }

    this.isLoading = true;
    let payload = {
      categoryId: this.service.categoryModel.categoryId,
      categoryName: this.service.categoryModel.categoryName,
      description: this.service.categoryModel.description,
      isActive: $('#isActive').val() === 'true' ? true : false,
      createdDate: new Date().toISOString(),
      createdBy: this.service.categoryModel.createdBy || 0,
      updatedDate: new Date().toISOString(),
      updatedBy: this.service.categoryModel.updatedBy || 0,
    };

    if (this.service.categoryModel.categoryId === 0) {
      this.service.postCategory(payload).subscribe({
        next: (res: any) => {
          this.toastr.success('Category added successfully');
          this.fetchcategoryList();
          this.reset();
          this.isLoading = false;
        },
        error: (err: any) => {
          console.error(err);
          this.isLoading = false;
        },
      });
    } else {
      if (this.service.categoryModel.categoryId !== 0) {
        this.service.updateCategory(payload).subscribe({
          next: (res: any) => {
            this.toastr.success('Category updated successfully');
            this.fetchcategoryList();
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

  // deleteCategory
  // deleteCategory(ID: number) {
  //   if (!confirm('Are you sure you want to delete this Category ?')) return;

  //   this.isLoading = true;
  //   this.service.deleteCategory(ID).subscribe({
  //     next: (res: any) => {
  //       this.toastr.success('Item removed from Category');
  //       this.fetchcategoryList();
  //       this.isLoading = false;
  //     },
  //     error: (err: any) => {
  //       console.error(err);
  //       this.isLoading = false;
  //     }
  //   });
  // }

  deleteCategory(ID: number) {
    Swal.fire({
      title: 'Delete Category?',
      text: 'Are you sure you want to delete this category Item?',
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

        this.service.deleteCategory(ID).subscribe({
          next: (res: any) => {
            this.toastr.success('Item removed from Category');
            this.fetchcategoryList();
            this.isLoading = false;
          },
          error: (err: any) => {
            console.error(err);
            this.toastr.error('Failed to delete Category');
            this.isLoading = false;
          },
        });
      } else if (result.dismiss === Swal.DismissReason.cancel) {
        this.toastr.error('Delete cancelled');
      }
    });
  }

  reset() {
    this.service.categoryModel = {
      categoryId: 0,
      categoryName: '',
      description: '',
      isActive: true,
      createdDate: new Date(),
      createdBy: 0,
      updatedDate: new Date(),
      updatedBy: 0,
    };
    // Reset गरेपछि Select2 UI लाई पनि 'true' (Default) मा फर्काउने
    setTimeout(() => {
      $('#isActive').val(' ').trigger('change.select2');
    }, 50);
  }
}
