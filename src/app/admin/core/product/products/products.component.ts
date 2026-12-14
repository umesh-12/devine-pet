import { CommonModule } from '@angular/common';
import {
  Component,
  ElementRef,
  OnInit,
  AfterViewInit,
  OnDestroy,
  ChangeDetectorRef,
  NgZone,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CKEditorModule } from '@ckeditor/ckeditor5-angular';
import { ToastrService } from 'ngx-toastr';
import Swal from 'sweetalert2';
import 'select2';

import { ProductsService } from './products.service';
import { productsModel, productVariantModel } from './products.models';
import { environment } from '../../../../../environments/environment';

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

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, FormsModule, CKEditorModule],
  templateUrl: './products.component.html',
})
export class ProductsComponent implements OnInit, AfterViewInit, OnDestroy {
  public apiBaseUrlForProduct = environment.apiBaseUrlForProduct;
  public Editor = ClassicEditor;
  public text: string = 'Add Product';
  public selectedProductCode: string | null = null;

  // Filter & Pagination
  public searchTerm: string = '';
  public productsPerPage: number = 25;
  public currentPage: number = 1;

  public config = {
    licenseKey: 'GPL',
    plugins: [
      Essentials,
      Bold,
      Italic,
      Paragraph,
      Heading,
      List,
      Link,
      Table,
      TableToolbar,
    ],
    toolbar: [
      'heading',
      '|',
      'bold',
      'italic',
      '|',
      'bulletedList',
      'numberedList',
      '|',
      'link',
      'insertTable',
      '|',
      'undo',
      'redo',
    ],
  };

  // List Variables
  public allProducts: any[] = [];
  public filteredProducts: any[] = [];
  public paginatedProducts: any[] = [];

  // Master Dropdown Lists
  public categoryList: any[] = [];
  public companyList: any[] = [];
  public productTypeList: any[] = [];
  public brandList: any[] = [];
  public unitList: any[] = [];
  public petTypeList: any[] = [];

  public isLoading: boolean = false;

  // Image Upload Variables
  public selectedFile: File | null = null;
  public imagePreview: string | ArrayBuffer | null = null;

  // Selected product ID for edit mode
  public selectedProductId: number | null = null;

  public showPopup: boolean = false;
  public showAccessoryPopup: boolean = false;
  public showVariantPopup: boolean = false;
  public showUpdateVariantPopup: boolean = false;

  public storeProductID: number | null = null;

  constructor(
    public service: ProductsService,
    private toastr: ToastrService,
    private el: ElementRef,
    private zone: NgZone,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    const storedId = localStorage.getItem('productID');
    this.storeProductID = storedId ? Number(storedId) : null;

    this.fetchProductList();
    this.loadAllDropdowns();
    this.fetchProductVariant();
  }

  ngAfterViewInit(): void {
    this.initSelect2Events();
  }

  ngOnDestroy(): void {
    const $selects = $(this.el.nativeElement).find('.select2');
    $selects.off('change');
    $('#product-type').off('select2:select');
  }

  // ==========================================
  // SELECT2 INITIALIZATION & SYNCING
  // ==========================================
  private initSelect2Events(): void {
    const $selects = $(this.el.nativeElement).find('.select2');
    $selects.select2();
  }

  public openPopup(ID: any = 0): void {
    this.showPopup = true;

    setTimeout(() => {
      this.initSelect2Events();

      // Duplicate listener हरू रोक्न .off() प्रयोग गरिएको छ
      $('#product-type')
        .off('select2:select')
        .on('select2:select', (e: any) => {
          const selectedText = $(e.target)
            .find('option:selected')
            .text()
            .trim();
          const selectedValue = e.target.value;

          this.zone.run(() => {
            if (
              selectedText === 'Accessories' ||
              selectedValue === 'Accessories'
            ) {
              this.openAccessoryPopup();
            }
          });
        });
    }, 200);

    if (!ID || ID === 0) {
      this.reset();
    } else {
      this.getProductId(ID);
    }
  }

  public closePopup(): void {
    this.showPopup = false;
  }

  public openAccessoryPopup(): void {
    this.showAccessoryPopup = true;
    this.cdr.detectChanges();
    setTimeout(() => {
      this.initSelect2Events();
    }, 150);
  }

  public closeAccessoryPopup(): void {
    this.showAccessoryPopup = false;
    this.cdr.detectChanges();
  }

  public openVariantPopup(): void {
    this.showVariantPopup = true;
    this.cdr.detectChanges();
    setTimeout(() => {
      this.initSelect2Events();
    }, 150);
  }

  public closeVariantPopup(): void {
    this.showVariantPopup = false;
    this.cdr.detectChanges();
  }

  public openUpdateVariantPopup(ID: number): void {
    this.showUpdateVariantPopup = true;
    this.getProductVariantId(ID);
    this.cdr.detectChanges();
    setTimeout(() => {
      this.initSelect2Events();
    }, 150);
  }

  public closeUpdateVariantPopup(): void {
    this.showUpdateVariantPopup = false;
    this.cdr.detectChanges();
  }

  // ==========================================
  // FETCH ALL DROPDOWNS & MASTER DATA
  // ==========================================
  public loadAllDropdowns(): void {
    this.service.getCategoryList().subscribe({
      next: (res: any) => (this.categoryList = res.data || []),
      error: (err) => console.error('Categories load error:', err),
    });

    this.service.getCompanyList().subscribe({
      next: (res: any) => (this.companyList = res.data || []),
      error: (err) => console.error('Company load error:', err),
    });

    this.service.getProductTypeList().subscribe({
      next: (res: any) => (this.productTypeList = res.data || []),
      error: (err) => console.error('ProductType load error:', err),
    });

    this.service.getAllBrands().subscribe({
      next: (res: any) => (this.brandList = res.data || []),
      error: (err) => console.error('Brand load error:', err),
    });

    this.service.getUnitList().subscribe({
      next: (res: any) => (this.unitList = res.data || []),
      error: (err) => console.error('Unit load error:', err),
    });

    this.service.getPetTypeList().subscribe({
      next: (res: any) => (this.petTypeList = res.data || []),
      error: (err) => console.error('PetType load error:', err),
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
        this.applyFilters();
      },
      error: (err: any) => {
        console.error(err);
        this.isLoading = false;
        this.toastr.error('Failed to load products list');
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
      this.filteredProducts = this.allProducts.filter(
        (item) =>
          item.productName?.toLowerCase().includes(this.searchTerm) ||
          item.productCode?.toLowerCase().includes(this.searchTerm) ||
          item.categoryName?.toLowerCase().includes(this.searchTerm) ||
          item.brandName?.toLowerCase().includes(this.searchTerm),
      );
    } else {
      this.filteredProducts = [...this.allProducts];
    }
    this.updatePaginatedProducts();
  }

  public updatePaginatedProducts(): void {
    const startIndex = (this.currentPage - 1) * this.productsPerPage;
    const endIndex = startIndex + this.productsPerPage;
    this.paginatedProducts = this.filteredProducts.slice(startIndex, endIndex);
  }

  get totalPages(): number {
    return Math.ceil(this.filteredProducts.length / this.productsPerPage) || 1;
  }

  public getPagesArray(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  public changePage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.updatePaginatedProducts();
  }

  // Image Selection
  public onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      if (!file.type.match(/image\/(png|jpeg|jpg|webp)/)) {
        this.toastr.error('Only JPG, PNG, WEBP images are allowed');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        this.toastr.error('Image size should not exceed 5MB');
        return;
      }

      this.selectedFile = file;
      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreview = reader.result;
      };
      reader.readAsDataURL(file);
    }
  }

  // ==========================================
  // DUPLICATE CHECK FUNCTIONS
  // ==========================================
  public isDuplicateName(): boolean {
    const name = this.service.productsModel.ProductName?.trim().toLowerCase();
    if (!name) return false;

    const isDuplicate = this.allProducts.some((item) => {
      const itemId = item.id ?? item.productId;
      return (
        itemId !== this.selectedProductId &&
        item.productName?.trim().toLowerCase() === name
      );
    });

    if (isDuplicate) {
      this.toastr.error(
        `Product with name '${this.service.productsModel.ProductName}' already exists!`,
      );
      return true;
    }
    return false;
  }

  public isDuplicateCode(): boolean {
    const code = this.service.productsModel.ProductCode?.trim().toLowerCase();
    if (!code) return false;

    const isDuplicate = this.allProducts.some((item) => {
      const itemId = item.id ?? item.productId;
      return (
        itemId !== this.selectedProductId &&
        item.productCode?.trim().toLowerCase() === code
      );
    });

    if (isDuplicate) {
      this.toastr.error(
        `Product Code '${this.service.productsModel.ProductCode}' already exists!`,
      );
      return true;
    }
    return false;
  }

  public isDuplicateBarcode(): boolean {
    const barcode = this.service.productsModel.Barcode?.trim().toLowerCase();
    if (!barcode) return false;

    const isDuplicate = this.allProducts.some((item) => {
      const itemId = item.id ?? item.productId;
      return (
        itemId !== this.selectedProductId &&
        item.barcode?.trim().toLowerCase() === barcode
      );
    });

    if (isDuplicate) {
      this.toastr.error(
        `Barcode '${this.service.productsModel.Barcode}' already exists!`,
      );
      return true;
    }
    return false;
  }

  public isDuplicateInCategory(): boolean {
    const name = this.service.productsModel.ProductName?.trim().toLowerCase();
    const categoryVal =
      $('#product-category').val() || this.service.productsModel.CategoryId;
    const categoryId = Number(categoryVal);

    if (!name || !categoryId) return false;

    const isDuplicate = this.allProducts.some((item) => {
      const itemId = item.id ?? item.productId;
      const itemCatId = Number(item.categoryId ?? item.CategoryId);
      return (
        itemId !== this.selectedProductId &&
        itemCatId === categoryId &&
        item.productName?.trim().toLowerCase() === name
      );
    });

    if (isDuplicate) {
      this.toastr.error(
        `This product name already exists under the selected Category!`,
      );
      return true;
    }
    return false;
  }

  // ==========================================
  // FORM VALIDATION
  // ==========================================
  public validateProduct(): boolean {
    const model = this.service.productsModel;

    // 1. Product Name Validation
    if (!model.ProductName || !model.ProductName.trim()) {
      this.toastr.error('Product Name is required');
      return false;
    }

    // 2. Category Validation
    const categoryVal = $('#product-category').val() || model.CategoryId;
    const categoryId = Number(categoryVal);
    if (!categoryId || categoryId === 0 || isNaN(categoryId)) {
      this.toastr.error('Please select a valid Category');
      return false;
    }

    // 3. Product Code Validation
    if (!model.ProductCode || !model.ProductCode.trim()) {
      this.toastr.error('Product Code is required');
      return false;
    }

    // 4. Barcode Validation
    // if (!model.Barcode || !model.Barcode.trim()) {
    //   this.toastr.error('Barcode is required');
    //   return false;
    // }

    // 5. Short Name Validation
    if (!model.ShortName || !model.ShortName.trim()) {
      this.toastr.error('Short Name is required');
      return false;
    }

    // 6. Company Validation
    // const companyVal = $('#company-id').val() || model.CompanyId;
    // const companyId = Number(companyVal);
    // if (!companyId || companyId === 0 || isNaN(companyId)) {
    //   this.toastr.error('Please select a valid Company');
    //   return false;
    // }

    // 7. Product Type Validation
    const productTypeVal = $('#product-type').val() || model.ProductTypeId;
    const productTypeId = Number(productTypeVal);
    if (!productTypeId || productTypeId === 0 || isNaN(productTypeId)) {
      this.toastr.error('Please select a valid Product Type');
      return false;
    }

    // 8. Brand Validation
    const brandVal = $('#brand-id').val() || model.BrandId;
    const brandId = Number(brandVal);
    if (!brandId || brandId === 0 || isNaN(brandId)) {
      this.toastr.error('Please select a valid Brand');
      return false;
    }

    // 9. Unit Validation
    const unitVal = $('#unit-id').val() || model.UnitId;
    const unitId = Number(unitVal);
    if (!unitId || unitId === 0 || isNaN(unitId)) {
      this.toastr.error('Please select a valid Unit');
      return false;
    }

    // 10. Pet Type Validation
    const petTypeVal = $('#pet-type').val() || model.PetTypeId;
    const petTypeId = Number(petTypeVal);
    if (!petTypeId || petTypeId === 0 || isNaN(petTypeId)) {
      this.toastr.error('Please select a valid Pet Type');
      return false;
    }

    // 11. Status / IsActive Validation
    const activeVal = $('#IsActive').val();
    if (activeVal === '' || activeVal === null || activeVal === undefined) {
      this.toastr.error('Please select Status (Show / Hide)');
      return false;
    }

    // 12. Description Validation (CKEditor 5)
    const rawDescription = model.Description ? model.Description.trim() : '';
    const strippedText = rawDescription
      .replace(/<[^>]*>/g, '')
      .replace(/&nbsp;/g, '')
      .trim();

    if (
      !rawDescription ||
      rawDescription === '<p>&nbsp;</p>' ||
      rawDescription === '<p></p>' ||
      strippedText === ''
    ) {
      this.toastr.error('Description is required');
      return false;
    }

    // 13. Duplicate Checks
    if (this.isDuplicateName()) return false;
    if (this.isDuplicateCode()) return false;
    if (this.isDuplicateBarcode()) return false;
    if (this.isDuplicateInCategory()) return false;

    return true;
  }

  // ==========================================
  // SAVE / UPDATE PRODUCT
  // ==========================================
  public saveProduct(): void {
    if (!this.validateProduct()) return;

    if (!this.selectedProductId && !this.selectedFile) {
      this.toastr.error('Product Image is required');
      return;
    }

    const formData = new FormData();

    if (this.selectedProductId) {
      formData.append('productId', String(this.selectedProductId));
    }

    formData.append(
      'productName',
      this.service.productsModel.ProductName.trim(),
    );
    formData.append(
      'productCode',
      this.service.productsModel.ProductCode || '',
    );
    formData.append('barcode', this.service.productsModel.Barcode || '');
    formData.append('shortName', this.service.productsModel.ShortName || '');
    formData.append(
      'description',
      this.service.productsModel.Description.trim(),
    );

    formData.append(
      'categoryId',
      String(
        $('#product-category').val() ||
          this.service.productsModel.CategoryId ||
          0,
      ),
    );
    formData.append('companyId', String(1));
    formData.append(
      'productTypeId',
      String(
        $('#product-type').val() ||
          this.service.productsModel.ProductTypeId ||
          0,
      ),
    );
    formData.append(
      'brandId',
      String($('#brand-id').val() || this.service.productsModel.BrandId || 0),
    );
    formData.append(
      'unitId',
      String($('#unit-id').val() || this.service.productsModel.UnitId || 0),
    );
    formData.append(
      'petTypeId',
      String($('#pet-type').val() || this.service.productsModel.PetTypeId || 0),
    );

    const activeVal = $('#IsActive').val();
    const isActiveBool =
      activeVal !== null && activeVal !== undefined
        ? activeVal === 'true' || activeVal === true
        : this.service.productsModel.IsActive;

    formData.append('isActive', String(isActiveBool));
    formData.append(
      'isBatchWise',
      String(this.service.productsModel.IsBatchWise),
    );
    formData.append(
      'isImported',
      String(this.service.productsModel.IsImported),
    );
    formData.append(
      'isPriceLocked',
      String(this.service.productsModel.IsPriceLocked),
    );

    if (this.selectedFile) {
      formData.append('ProductImageFile', this.selectedFile);
    } else if (this.service.productsModel.ProductImage) {
      formData.append(
        'ProductImageFile',
        this.service.productsModel.ProductImage,
      );
    }

    this.isLoading = true;

    // EDIT UPDATE MODE
    if (this.selectedProductId) {
      this.service.updateProduct(formData).subscribe({
        next: () => {
          this.toastr.success('Product updated successfully');
          this.fetchProductList();
          this.reset();
          this.closePopup();
          this.isLoading = false;
        },
        error: (err) => {
          console.error(err);
          this.toastr.error('Failed to update product');
          this.isLoading = false;
        },
      });
      return;
    }

    // CREATE NEW PRODUCT MODE
    this.service.postProduct(formData).subscribe({
      next: (res: any) => {
        this.selectedProductCode = res?.data?.productCode ?? res?.productCode ?? null;
        debugger
        console.log('Product saved successfully. Response:', res);
        const productId = Number(
          res?.data?.productId ?? res?.data?.id ?? res?.productId ?? res?.id,
        );

        if (!productId) {
          this.toastr.error('Product saved but Product ID was not returned!');
          this.isLoading = false;
          return;
        }

        this.storeProductID = productId;
        localStorage.setItem('productID', String(productId));
        this.toastr.success('Product added successfully');
        this.fetchProductList();

        // Check if there is variant data stored in LocalStorage
        const variantDataString = localStorage.getItem('productVariant');
        if (variantDataString) {
          try {
            const variantPayload = JSON.parse(variantDataString);

            // Map the newly generated productId from response
            variantPayload.productId = productId;
            variantPayload.productVariantId = productId;

            // Trigger Variant Post API Call
            this.postProductVariant(variantPayload);
          } catch (error) {
            console.error('Invalid productVariant data:', error);
            this.isLoading = false;
            this.reset();
            this.closePopup();
          }
        } else {
          this.isLoading = false;
          this.reset();
          this.closePopup();
        }
      },
      error: (err: any) => {
        console.error(err);
        this.toastr.error('Failed to add product');
        this.isLoading = false;
      },
    });
  }



  // ==========================================
  // ACCESSORY / VARIANT LOGIC
  // ==========================================
  public saveProductVariant(): void {
    const payload = {
      productVariantId: 0,
      productId: 0, // विलम्ब गरी saveProduct() पछि भरिनेछ
      size: this.service.productVariantModel.size || '',
      color: this.service.productVariantModel.color || '',
      sku: this.service.productVariantModel.sku || '',
      barcode: this.service.productVariantModel.barcode || '',
      purchasePriceNPR: Number(
        this.service.productVariantModel.purchasePriceNPR || 0,
      ),
      salesPrice: Number(this.service.productVariantModel.salesPrice || 0),
      mrp: Number(this.service.productVariantModel.mrp || 0),
      isActive: $('#IsVariantActive').val() === 'true' ? true : false,
      createdDate: this.service.productVariantModel.createdDate || null,
      createdBy: this.service.productVariantModel.createdBy || 0,
      updatedDate: this.service.productVariantModel.updatedDate || null,
      updatedBy: this.service.productVariantModel.updatedBy || 0,
      productName: this.service.productsModel.ProductName || '',
      productCode: this.service.productVariantModel.productCode || '',
    };

    // API Hit नगरी LocalStorage मा मात्र डाटा सुरक्षित गर्ने
    localStorage.setItem('productVariant', JSON.stringify(payload));

    this.showAccessoryPopup = false;
    this.cdr.detectChanges();
    this.toastr.info(
      'Accessories details saved locally. Click Save Product to submit.',
    );
  }

  public postProductVariant(data: any): void {
    if (!data) {
      this.isLoading = false;
      return;
    }

    this.service.postProductVariant(data).subscribe({
      next: () => {
        this.toastr.success('Product variant added successfully');
        this.fetchProductVariant();
        // LocalStorage Cleanup
        localStorage.removeItem('productVariant');
        localStorage.removeItem('productID');
        this.storeProductID = null;

        this.isLoading = false;
        this.reset();
        this.closePopup();
      },
      error: (err: any) => {
        console.error('Variant Save Error:', err);
        this.toastr.error('Product saved, but failed to save variant');
        this.isLoading = false;
        this.reset();
        this.closePopup();
      },
    });
  }

  // ==========================================
  // EDIT MODE (Get Product By ID)
  // ==========================================
  public getProductId(ID: number): void {
    this.isLoading = true;
    this.selectedProductId = ID;
    this.text = 'Update Product';

    this.service.getProductById(ID).subscribe({
      next: (res: any) => {
        const data = res.data || res;
        this.service.productsModel = {
          ProductId: data.id ?? data.productId ?? 0,
          CompanyId: data.companyId ?? 0,
          ProductTypeId: data.productTypeId ?? 0,
          CategoryId: data.categoryId ?? 0,
          BrandId: data.brandId ?? 0,
          UnitId: data.unitId ?? 0,
          PetTypeId: data.petTypeId ?? 0,
          ProductCode: data.productCode ?? '',
          Barcode: data.barcode ?? '',
          ProductName: data.productName ?? '',
          ShortName: data.shortName ?? '',
          Description: data.description ?? '',
          ProductImage: data.productImage ?? data.productImageUrl ?? '',
          ProductImageFile: null,
          ProductImages: [],
          IsBatchWise: data.isBatchWise,
          IsImported: data.isImported ?? true,
          IsPriceLocked: data.isPriceLocked ?? true,
          IsActive: data.isActive ?? true,
          CreatedDate: data.createdDate ?? '',
          CreatedBy: data.createdBy ?? 0,
          UpdatedDate: data.updatedDate ?? '',
          UpdatedBy: data.updatedBy ?? 0,
          CompanyName: data.companyName ?? '',
          ProductTypeName: data.productTypeName ?? '',
          CategoryName: data.categoryName ?? '',
          BrandName: data.brandName ?? '',
          UnitName: data.unitName ?? '',
          PetTypeName: data.petTypeName ?? '',
        };

        const imgPath = data.productImageUrl || data.productImage || '';
        if (imgPath) {
          this.imagePreview = imgPath.startsWith('http')
            ? imgPath
            : `${this.apiBaseUrlForProduct}/${imgPath}`;
        } else {
          this.imagePreview = null;
        }

        setTimeout(() => {
          $('#product-category')
            .val(this.service.productsModel.CategoryId)
            .trigger('change.select2');
          // $('#company-id')
          //   .val(this.service.productsModel.CompanyId)
          //   .trigger('change.select2');
          $('#product-type')
            .val(this.service.productsModel.ProductTypeId)
            .trigger('change.select2');
          $('#brand-id')
            .val(this.service.productsModel.BrandId)
            .trigger('change.select2');
          $('#unit-id')
            .val(this.service.productsModel.UnitId)
            .trigger('change.select2');
          $('#pet-type')
            .val(this.service.productsModel.PetTypeId)
            .trigger('change.select2');
          $('#IsActive')
            .val(String(this.service.productsModel.IsActive))
            .trigger('change.select2');
        }, 150);

        this.isLoading = false;

        const formElement = document.getElementById('product-form-section');
        if (formElement) formElement.scrollIntoView({ behavior: 'smooth' });
      },
      error: (err: any) => {
        console.error(err);
        this.isLoading = false;
        this.toastr.error('Could not fetch product details');
      },
    });
  }

  // ==========================================
  // DELETE PRODUCT
  // ==========================================
  public deleteProduct(ID: number): void {
    Swal.fire({
      title: 'Delete Product?',
      text: 'Are you sure you want to delete this product?',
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
        this.service.deleteProduct(ID).subscribe({
          next: () => {
            this.toastr.success('Product deleted successfully');
            this.fetchProductList();
            this.isLoading = false;
          },
          error: (err: any) => {
            console.error(err);
            this.toastr.error('Failed to delete product');
            this.isLoading = false;
          },
        });
      }
    });
  }

  // ==========================================
  // RESET FORM
  // ==========================================
  public reset(): void {
    this.service.productsModel = new productsModel();

    this.imagePreview = null;
    this.selectedFile = null;
    this.selectedProductId = null;
    this.text = 'Add Product';

    $('input[type="file"]').val('');
    $('#product-category').val('0').trigger('change.select2');
    // $('#company-id').val('0').trigger('change.select2');
    $('#product-type').val('0').trigger('change.select2');
    $('#brand-id').val('0').trigger('change.select2');
    $('#unit-id').val('0').trigger('change.select2');
    $('#pet-type').val('0').trigger('change.select2');
    $('#IsActive').val('true').trigger('change.select2');
  }

  public productVariantList: any[] = [];
  public selectedProductVariantId: number | null = null;
  public chooseproductID: number | null = null;

  // ==========================================
  // FETCH PRODUCTS LIST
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
  // EDIT MODE (Get Product Variant By ID)
  // ==========================================
  public getProductVariantId(ID: number): void {
    this.isLoading = true;
    this.selectedProductVariantId = ID;

    this.service.getProductVariantById(ID).subscribe({
      next: (res: any) => {
        const data = res.data || res;
        this.chooseproductID = data.productId;
        this.service.productVariantModel = {
          productVariantId: data.productVariantId,
          productId: data.productId,
          size: data.size,
          color: data.color,
          sku: data.sku,
          barcode: data.barcode,
          purchasePriceNPR: data.purchasePriceNPR,
          salesPrice: data.salesPrice,
          mrp: data.mrp,
          isActive: data.isActive,
          createdDate: data.createdDate,
          createdBy: data.createdBy,
          updatedDate: data.updatedDate,
          updatedBy: data.updatedBy,
          productName: data.productName,
          productCode: data.productCode,
        };

        setTimeout(() => {
          $('#IsVariantPoductActive')
            .val(String(this.service.productVariantModel.isActive))
            .trigger('change.select2');
        }, 150);

        this.isLoading = false;
      },
      error: (err: any) => {
        console.error(err);
        this.isLoading = false;
        this.toastr.error('Could not fetch product variant details');
      },
    });
  }

  // EDIT UPDATE PRODUCT VARIANT

  updateProductVariant() {
    const payload = {
      productVariantId: this.selectedProductVariantId,
      productId: this.chooseproductID,
      size: this.service.productVariantModel.size || '',
      color: this.service.productVariantModel.color || '',
      sku: this.service.productVariantModel.sku || '',
      barcode: this.service.productVariantModel.barcode || '',
      purchasePriceNPR: Number(
        this.service.productVariantModel.purchasePriceNPR || 0,
      ),
      salesPrice: Number(this.service.productVariantModel.salesPrice || 0),
      mrp: Number(this.service.productVariantModel.mrp || 0),
      isActive: $('#IsVariantPoductActive').val() === 'true' ? true : false,
      createdDate: this.service.productVariantModel.createdDate || null,
      createdBy: this.service.productVariantModel.createdBy || 0,
      updatedDate: this.service.productVariantModel.updatedDate || null,
      updatedBy: this.service.productVariantModel.updatedBy || 0,
      productName: this.service.productsModel.ProductName || '',
      productCode: this.service.productVariantModel.productCode || '',
    };

    if (!this.selectedProductVariantId) return;
    if (!this.chooseproductID) return;

    this.service
      .updateProductVariant(payload, this.selectedProductVariantId)
      .subscribe({
        next: () => {
          this.toastr.success('Product variant updated successfully');
          this.fetchProductVariant();
          this.resetProductVariant();
          this.closePopup();
          this.isLoading = false;
        },
        error: (err) => {
          console.error(err);
          this.toastr.error('Failed to update product variant');
          this.isLoading = false;
        },
      });
  }

  public resetProductVariant(): void {
    this.service.productVariantModel = new productVariantModel();

    $('#IsVariantPoductActive').val('true').trigger('change.select2');
  }
}
