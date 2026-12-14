import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, ElementRef, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { FormsModule } from '@angular/forms';
import { CKEditorModule } from '@ckeditor/ckeditor5-angular';
import Swal from 'sweetalert2';
import {
  ClassicEditor,
  Essentials,
  Bold,
  Italic,
  Paragraph,
  Heading,
  List,
  Link,
  Table,
  TableToolbar,
} from 'ckeditor5';

declare var $: any;
import 'select2';
import { companyService } from './company.service';
import { environment } from '../../../../../environments/environment';


@Component({
  selector: 'app-company',
  imports: [CommonModule, FormsModule, CKEditorModule],
  templateUrl: './company.component.html',
})
export class CompanyComponent implements OnInit, AfterViewInit {
  public baseurl = environment.apiBaseUrl;

  saveData: string = 'Save';
  updateData: string = 'Update';

  // ==========================================
  // LIST & STATE VARIABLES
  // ==========================================
  isLoading: boolean = false;
  searchTerm: string = '';

  companyList: any[] = []; // API बाट आएको full list
  filteredCompanyList: any[] = []; // search पछिको list

  // Image / Logo Upload Variables
  selectedFile: File | null = null;
  imagePreview: string | ArrayBuffer | null = null;

  // Track selected company ID for editing
  selectedCompanyId: number | null = null;

  // Track selected company code for duplicate checking
  selectedCompanyCode: number | null = null;

  // ==========================================
  // PAGINATION VARIABLES
  // ==========================================
  currentPage: number = 1;
  pageSize: number = 7;

  constructor(
    public service: companyService,
    private toastr: ToastrService,
    private el: ElementRef,
  ) {}

  ngOnInit(): void {
    this.fetchCompanyList();
  }

  ngAfterViewInit(): void {
    $(this.el.nativeElement).find('select').select2();
    // const self = this;
    // $(this.el.nativeElement)
    //   .find('select')
    //   .select2()
    //   .on('change', function (e: any) {
    //     const id = $(self).attr('id');
    //     const val = $(self).val();
    //     if (id === 'IsActive') {
    //       self.service.companyModel.IsActive = val === 'true';
    //     }
    //   });
  }

  // ==========================================
  // FETCH COMPANY LIST
  // ==========================================
  fetchCompanyList() {
    this.isLoading = true;
    this.service.getCompanyList().subscribe({
      next: (res: any) => {
        this.companyList = res.data || res; // Handles direct array or response object
        this.isLoading = false;
        this.filterCompanies();
      },
      error: (err: any) => {
        console.error(err);
        this.isLoading = false;
      },
    });
  }

  filterCompanies() {
    this.currentPage = 1;
    if (!this.searchTerm || this.searchTerm.trim() === '') {
      this.filteredCompanyList = this.companyList;
    } else {
      const search = this.searchTerm.toLowerCase().trim();
      this.filteredCompanyList = this.companyList.filter((item) => {
        const matchName =
          item.companyName && item.companyName.toLowerCase().includes(search);
        const matchCode =
          item.companyCode && item.companyCode.toLowerCase().includes(search);
        const matchOwner =
          item.ownerName && item.ownerName.toLowerCase().includes(search);
        const matchEmail =
          item.email && item.email.toLowerCase().includes(search);

        return matchName || matchCode || matchOwner || matchEmail;
      });
    }
  }

  // ==========================================
  // PAGINATION METHODS
  // ==========================================
  get paginatedItems(): any[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.filteredCompanyList.slice(
      startIndex,
      startIndex + this.pageSize,
    );
  }

  get totalPages(): number {
    return Math.ceil(this.filteredCompanyList.length / this.pageSize);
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
  // FILE SELECTION & PREVIEW
  // ==========================================
  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreview = reader.result;
      };
      reader.readAsDataURL(file);
    }
  }

  // ==========================================
  // FORM VALIDATION
  // ==========================================
  validateForm(): boolean {
    const model = this.service.companyModel;
    const isActiveRaw = $('#IsActive').val();
    const taxTypeRaw = $('#taxType').val();

    // १. Company Name Check
    if (!model.CompanyName || model.CompanyName.trim() === '') {
      this.toastr.error('Company Name is required.');
      return false;
    }
    if (model.CompanyName.trim().length < 2) {
      this.toastr.error('Company Name must be at least 2 characters long.');
      return false;
    }

    // २. Company Code Check
    if (!model.CompanyCode || model.CompanyCode.trim() === '') {
      this.toastr.error('Company Code is required.');
      return false;
    }

    // ३. Email Validation
    if (!model.Email || model.Email.trim() === '') {
      this.toastr.error('Email is required.');
      return false;
    } else {
      const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/;
      if (!emailPattern.test(model.Email.trim())) {
        this.toastr.error('Please enter a valid Email address.');
        return false;
      }
    }

    // ४. Phone Number Check (Digits & Format)
    if (!model.Phone || model.Phone.trim() === '') {
      this.toastr.error('Phone number is required.');
      return false;
    } else {
      const phonePattern = /^[0-9+\-\s()]{7,15}$/;
      if (!phonePattern.test(model.Phone.trim())) {
        this.toastr.error(
          'Please enter a valid Phone number (7 to 15 digits).',
        );
        return false;
      }
    }

    // ५. Tax Type & Registration No (PAN/VAT) Check
    if (taxTypeRaw && taxTypeRaw !== '0') {
      if (!model.RegistrationNo || model.RegistrationNo.trim() === '') {
        this.toastr.error(
          'Registration No (PAN/VAT No) is required when Tax Type is selected.',
        );
        return false;
      }

      // Nepal PAN/VAT No Validation (Standard 9 Digits)
      const panVatPattern = /^\d{9}$/;
      if (!panVatPattern.test(model.RegistrationNo.trim())) {
        this.toastr.error(
          'Registration No (PAN/VAT) must be exactly 9 digits.',
        );
        return false;
      }
    } else if (model.RegistrationNo && model.RegistrationNo.trim() !== '') {
      this.toastr.error(
        'Please select Tax Type (VAT/PAN) for the entered Registration No.',
      );
      return false;
    }

    // ६. Website URL Check (Optional - यदि भरेको छ भने मात्र चेक हुने)
    if (model.Website && model.Website.trim() !== '') {
      const urlPattern =
        /^(https?:\/\/)?(www\.)?[a-zA-Z0-9-]+(\.[a-zA-Z]{2,})+(\/.*)?$/;
      if (!urlPattern.test(model.Website.trim())) {
        this.toastr.error(
          'Please enter a valid Website URL (e.g. www.example.com).',
        );
        return false;
      }
    }

    // ७. Status (Select2 Dropdown) Check
    if (
      isActiveRaw === null ||
      isActiveRaw === undefined ||
      isActiveRaw === '' ||
      isActiveRaw === 'Select'
    ) {
      this.toastr.error('Please select status (Is Active).');
      return false;
    }

    // Add गर्दा मात्र Image compulsory हो, Edit गर्दा नयाँ नहाले पनि पुरानाे रहन्छ
    if (!this.selectedCompanyId && !this.selectedFile) {
      this.toastr.error('Company Logo is required.');
      return false;
    }

    if (this.selectedFile) {
      // Max File Size Validation (2 MB Limit)
      const maxSizeInMB = 2;
      if (this.selectedFile.size > maxSizeInMB * 1024 * 1024) {
        this.toastr.error(`Logo file size must not exceed ${maxSizeInMB}MB.`);
        return false;
      }
    }

    // ९. Duplicate Company Name Check
    const isDuplicateName = this.companyList.some((item) => {
      const sameName =
        item.companyName?.toLowerCase().trim() ===
        model.CompanyName?.toLowerCase().trim();

      if (this.selectedCompanyId === null || this.selectedCompanyId === 0) {
        return sameName;
      } else {
        return sameName && item.companyId !== this.selectedCompanyId;
      }
    });

    if (isDuplicateName) {
      this.toastr.error(
        'Company with this name already exists!',
        'Duplicate Entry',
      );
      return false;
    }

    // १०. Duplicate Company Code Check
    const isDuplicateCode = this.companyList.some((item) => {
      const sameCode =
        item.companyCode?.toLowerCase().trim() ===
        model.CompanyCode?.toLowerCase().trim();

      if (this.selectedCompanyId === null || this.selectedCompanyId === 0) {
        return sameCode;
      } else {
        return sameCode && item.companyId !== this.selectedCompanyId;
      }
    });

    if (isDuplicateCode) {
      this.toastr.error(
        'Company with this code already exists!',
        'Duplicate Entry',
      );
      return false;
    }

    return true;
  }

  // ==========================================
  // SAVE / UPDATE COMPANY
  // ==========================================
  saveCompany() {
    if (!this.validateForm()) {
      return;
    }

    const formData = new FormData();

    if (this.selectedCompanyId) {
      formData.append('CompanyId', String(this.selectedCompanyId));
    } else {
      formData.append('CompanyId', '0');
    }

    formData.append(
      'CompanyName',
      this.service.companyModel.CompanyName.trim(),
    );
    formData.append(
      'CompanyCode',
      this.service.companyModel.CompanyCode.trim(),
    );
    formData.append(
      'OwnerName',
      this.service.companyModel.OwnerName
        ? this.service.companyModel.OwnerName.trim()
        : '',
    );
    formData.append('TaxType', String($('#taxType').val() || 0));
    formData.append(
      'RegistrationNo',
      this.service.companyModel.RegistrationNo || '',
    );
    formData.append('Email', this.service.companyModel.Email.trim());
    formData.append('Phone', this.service.companyModel.Phone.trim());
    formData.append('Website', this.service.companyModel.Website || '');
    formData.append('Address', this.service.companyModel.Address || '');
    formData.append(
      'IsActive',
      $('#IsActive').val() === 'true' ? 'true' : 'false',
    );

    // यदि नयाँ file छानिएको छ भने file पठाउने,
    // छानिएको छैन भने साविककै logo string (path) पठाउने
    if (this.selectedFile) {
      formData.append('Logo', this.selectedFile);
    } else if (this.service.companyModel.Logo) {
      formData.append('Logo', this.service.companyModel.Logo);
    }

    this.isLoading = true;

    this.service.postCompany(formData).subscribe({
      next: () => {
        const msg = this.selectedCompanyId
          ? 'Company updated successfully'
          : 'Company added successfully';
        this.toastr.success(msg);
        this.fetchCompanyList();
        this.reset();
        this.isLoading = false;
      },
      error: (err: any) => {
        console.error(err);
        this.toastr.error('Operation failed');
        this.isLoading = false;
      },
    });
  }
  // ==========================================
  // EDIT MODE - GET BY ID
  // ==========================================
  getCompanyId(ID: number) {
    this.isLoading = true;
    this.selectedCompanyId = ID;

    this.service.getCompanyById(ID).subscribe({
      next: (res: any) => {
        const data = res.data || res;
        this.selectedCompanyCode = data.companyCode;

        const rawLogo = data.logoUrl || data.LogoUrl || data.logo || '';

        this.service.companyModel = {
          CompanyId: data.companyId ?? data.CompanyId ?? 0,
          CompanyName: data.companyName ?? data.CompanyName ?? '',
          CompanyCode: data.companyCode ?? data.CompanyCode ?? '',
          OwnerName: data.ownerName ?? data.OwnerName ?? '',
          TaxType: data.taxType ?? data.TaxType ?? 0,
          RegistrationNo: data.registrationNo ?? data.RegistrationNo ?? '',
          Email: data.email ?? data.Email ?? '',
          Phone: data.phone ?? data.Phone ?? '',
          Website: data.website ?? data.Website ?? '',
          Address: data.address ?? data.Address ?? '',
          IsActive: data.isActive ?? data.IsActive ?? true,
          Logo: rawLogo,
        };

        // Full URL बनाउने ता कि Preview मा फोटो प्रस्ट देखियोस्
        if (rawLogo) {
          this.imagePreview = rawLogo.startsWith('http')
            ? rawLogo
            : `${this.baseurl}/${rawLogo}`;
        } else {
          this.imagePreview = null;
        }

        this.selectedFile = null;

        // Select2 Sync
        setTimeout(() => {
          const isActiveValue = String(data.isActive ?? data.IsActive);
          $('#IsActive').val(isActiveValue).trigger('change');

          if (data.taxType || data.TaxType) {
            $('#taxType')
              .val(String(data.taxType ?? data.TaxType))
              .trigger('change');
          }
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
  // DELETE COMPANY
  // ==========================================
  deleteCompany(ID: number) {
    Swal.fire({
      title: 'Delete Company?',
      text: 'Are you sure you want to delete this company?',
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

        this.service.deleteCompany(ID).subscribe({
          next: () => {
            this.toastr.success('Company deleted successfully');
            this.fetchCompanyList();
            this.isLoading = false;
          },
          error: (err: any) => {
            console.error(err);
            this.toastr.error('Failed to delete company');
            this.isLoading = false;
          },
        });
      } else if (result.dismiss === Swal.DismissReason.cancel) {
        this.toastr.error('Delete cancelled');
      }
    });
  }

  // ==========================================
  // RESET FORM
  // ==========================================
  reset() {
    this.service.companyModel = {
      CompanyId: 0,
      CompanyName: '',
      CompanyCode: '',
      OwnerName: '',
      TaxType: 0,
      RegistrationNo: '',
      Email: '',
      Phone: '',
      Website: '',
      Address: '',
      IsActive: true,
      Logo: '',
    };

    this.imagePreview = null;
    this.selectedFile = null;
    this.selectedCompanyId = null;

    $('input[type="file"]').val('');
    $('#IsActive').val('true').trigger('change');
    $('#taxType').val('').trigger('change');
  }
}
