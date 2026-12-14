import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, OnInit } from '@angular/core';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { HeaderComponent } from '../../../header/header.component';
import { FooterComponent } from '../../../footer/footer.component';
import { FormsModule } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { ShopCommonService } from '../../../common/service/shop-common.service';
import { CartEventService } from '../../../common/service/cart-event.service';
import { ProductCardComponent } from '../../../components/product-card/product-card.component';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../../../shared-services/authService/auth.service';

declare var $: any;

@Component({
  selector: 'app-shop-categories',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    HeaderComponent,
    FooterComponent,
    ProductCardComponent,
  ],
  templateUrl: './shop-categories.component.html',
})
export class ShopCategoriesComponent implements AfterViewInit, OnInit {
  isCategoryExpanded: boolean = false;
  isBrandExpanded: boolean = false;

  showPopup: boolean = false;
  isLoading: boolean = false;
  isSubmitting: boolean = false;

  showSuccessToast: boolean = false;

  brandList: any[] = [];
  categoryList: any[] = [];
  petTypeList: any[] = []; // Pet Type List
  productTypeList: any[] = []; // नयाँ Product Type List थपिएको

  products: any[] = [];
  filteredProducts: any[] = [];

  salesPrice: number = 0;

  AvailableQty!: number;
  isDisabled: boolean = false;

  // Filter tracking variables
  selectedCategoryId: number = 0;
  selectedPetTypeId: number = 0; // Pet Type Selected Tracker
  selectedProductTypeId: number = 0; // नयाँ Product Type Selected Tracker
  selectedBrandIds: number[] = [];
  searchTerm: string = '';

  // Pagination variables
  productsPerPage = 20;
  currentPage = 1;

  singleProduct: any = '';

  // Add to cart
  quantity: number = 1;
  maxQty!: number;
  productId!: number;

  customerId: number | null = null;

  // DOM Elements for Price Slider
  minRange!: HTMLInputElement;
  maxRange!: HTMLInputElement;
  minInput!: HTMLInputElement;
  maxInput!: HTMLInputElement;
  minPrice!: HTMLElement;
  maxPrice!: HTMLElement;

  public apiBaseUrlForProduct = environment.apiBaseUrlForProduct;

  constructor(
    public service: ShopCommonService,
    private toastr: ToastrService,
    private cartEventService: CartEventService,
    private router: Router,
    private authService: AuthService,
    private route: ActivatedRoute,
  ) {}

  // 🌟 पेज लोड वा रिफ्रेस हुँदा Backend बाट कार्ट अपडेट गर्ने Function
  fetchLatestCartItems() {
    if (this.customerId) {
      this.service.getCartList(this.customerId).subscribe({
        next: (cartRes: any) => {
          const items = cartRes?.data?.items || [];
          this.cartEventService.notifyCartUpdate(items);
        },
        error: (err: any) => {
          console.error('Error fetching cart items on init:', err);
        },
      });
    }
  }

  ngOnInit(): void {
    this.customerId = this.authService.getCustomerId();

    // 🌟 ब्राउजर रिफ्रेस भएपछि पनि Cart को पछिल्लो स्टेट थाहा पाउन API Call गरिएको
    this.fetchLatestCartItems();
    this.getAllBrands();
    this.getCategoryList();
    this.getPetTypeList(); // Pet Type तानेर ल्याउने
    this.getProductTypeList(); // नयाँ Product Type तानेर ल्याउने
    this.fetchProductList();

    // URL को Query Params ट्र्याक गर्ने
    this.route.queryParams.subscribe((params) => {
      if (params['id']) {
        this.selectedCategoryId = Number(params['id']);
      } else {
        this.selectedCategoryId = 0;
      }

      if (params['petTypeId']) {
        this.selectedPetTypeId = Number(params['petTypeId']);
      } else {
        this.selectedPetTypeId = 0;
      }

      if (params['productTypeId']) {
        this.selectedProductTypeId = Number(params['productTypeId']);
      } else {
        this.selectedProductTypeId = 0;
      }

      if (params['brandId']) {
        const bId = Number(params['brandId']);
        if (!this.selectedBrandIds.includes(bId)) {
          this.selectedBrandIds.push(bId);
        }
      }

      this.applyFilters();
    });
  }

  ngAfterViewInit(): void {
    this.minRange = document.getElementById('minRange') as HTMLInputElement;
    this.maxRange = document.getElementById('maxRange') as HTMLInputElement;
    this.minInput = document.getElementById('minInput') as HTMLInputElement;
    this.maxInput = document.getElementById('maxInput') as HTMLInputElement;
    this.minPrice = document.getElementById('minPrice') as HTMLElement;
    this.maxPrice = document.getElementById('maxPrice') as HTMLElement;

    if (this.minRange && this.maxRange) {
      this.minRange.addEventListener('input', () => {
        this.updatePrice();
        this.applyFilters();
      });
      this.maxRange.addEventListener('input', () => {
        this.updatePrice();
        this.applyFilters();
      });
    }

    if (this.minInput && this.maxInput) {
      this.minInput.addEventListener('input', () => {
        this.updateInputs();
        this.applyFilters();
      });
      this.maxInput.addEventListener('input', () => {
        this.updateInputs();
        this.applyFilters();
      });
    }

    this.updatePrice();
  }

  toggleCategoryList(): void {
    this.isCategoryExpanded = !this.isCategoryExpanded;
  }

  toggleBrandList(): void {
    this.isBrandExpanded = !this.isBrandExpanded;
  }

  // --- API Calls ---

  getAllBrands() {
    this.isLoading = true;
    this.service.getAllBrands().subscribe({
      next: (res: any) => {
        this.isLoading = false;
        this.brandList = res.data;
        this.brandList = this.brandList.filter(
          (item: any) => item.isActive === true,
        );
      },
      error: () => {
        this.isLoading = false;
      },
    });
  }

  getCategoryList() {
    this.isLoading = true;
    this.service.getCategoryList().subscribe({
      next: (res: any) => {
        this.isLoading = false;
        this.categoryList = res.data;
        this.categoryList = this.categoryList.filter(
          (item: any) => item.isActive === true,
        );
      },
      error: () => {
        this.isLoading = false;
      },
    });
  }

  // Pet Type API Call
  getPetTypeList() {
    this.service.getPetTypeList().subscribe({
      next: (res: any) => {
        this.petTypeList = (res.data || []).filter(
          (item: any) => item.isActive === true,
        );
      },
      error: (err: any) => {
        console.error(err);
      },
    });
  }

  // नयाँ API Call - Product Type
  getProductTypeList() {
    this.service.getProductTypeList().subscribe({
      next: (res: any) => {
        this.productTypeList = (res.data || []).filter(
          (item: any) => item.isActive === true,
        );
      },
      error: (err: any) => {
        console.error(err);
      },
    });
  }

  fetchProductList() {
    this.isLoading = true;
    this.service.getecommerceproducts().subscribe({
      next: (res: any) => {
        this.isLoading = false;
        this.products = res.data;
        this.applyFilters();
      },
      error: () => {
        this.isLoading = false;
      },
      complete: () => {
        this.isLoading = false;
      },
    });
  }

  scrollToTop() {
    const element = document.getElementById('productSection');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  // --- Filter & Search Logic ---

  onSearch(event: any) {
    this.searchTerm = event.target.value.toLowerCase().trim();
    this.applyFilters();
  }

  filterCategory(id: number) {
    this.selectedCategoryId = id;
    this.applyFilters();
    this.scrollToTop();
  }

  // Pet Type Filter Function
  filterPetType(id: number) {
    this.selectedPetTypeId = id;
    this.applyFilters();
    this.scrollToTop();
  }

  // नयाँ Product Type Filter Function
  filterProductType(id: number) {
    this.selectedProductTypeId = id;
    this.applyFilters();
    this.scrollToTop();
  }

  onBrandChange(event: any, brandId: number) {
    if (event.target.checked) {
      this.selectedBrandIds.push(brandId);
    } else {
      this.selectedBrandIds = this.selectedBrandIds.filter(
        (id) => id !== brandId,
      );
    }
    this.applyFilters();
    this.scrollToTop();
  }

  applyFilters() {
    if (!this.products || this.products.length === 0) {
      this.filteredProducts = [];
      return;
    }

    let tempProducts = [...this.products];

    // 1. Category Filter
    if (this.selectedCategoryId !== 0) {
      tempProducts = tempProducts.filter(
        (product) => product.categoryId === this.selectedCategoryId,
      );
    }

    // 2. Pet Type Filter
    if (this.selectedPetTypeId !== 0) {
      tempProducts = tempProducts.filter(
        (product) => product.petTypeId === this.selectedPetTypeId,
      );
    }

    // 3. Product Type Filter (नयाँ थपिएको)
    if (this.selectedProductTypeId !== 0) {
      tempProducts = tempProducts.filter(
        (product) => product.productTypeId === this.selectedProductTypeId,
      );
    }

    // 4. Brand Filter
    if (this.selectedBrandIds.length > 0) {
      tempProducts = tempProducts.filter((product) =>
        this.selectedBrandIds.includes(product.brandId),
      );
    }

    // 5. Search Text Filter
    if (this.searchTerm !== '') {
      tempProducts = tempProducts.filter((product) =>
        product.productName?.toLowerCase().includes(this.searchTerm),
      );
    }

    // 6. Price Filter
    if (this.minRange && this.maxRange) {
      const minSelectedPrice = parseInt(this.minRange.value) || 0;
      const maxSelectedPrice = parseInt(this.maxRange.value) || Infinity;

      tempProducts = tempProducts.filter((product) => {
        const productPrice = Number(product.salesPrice);
        return (
          productPrice >= minSelectedPrice && productPrice <= maxSelectedPrice
        );
      });
    }

    this.filteredProducts = tempProducts;
    this.currentPage = 1;
  }

  // Count Helpers
  getBrandCount(brandId: number): number {
    if (!this.products) return 0;
    return this.products.filter((p) => p.brandId === brandId).length;
  }

  getCategoryCount(categoryId: number): number {
    if (!this.products) return 0;
    return this.products.filter((p) => p.categoryId === categoryId).length;
  }

  getPetTypeCount(petTypeId: number): number {
    if (!this.products) return 0;
    return this.products.filter((p) => p.petTypeId === petTypeId).length;
  }

  // नयाँ Product Type Count Helper
  getProductTypeCount(productTypeId: number): number {
    if (!this.products) return 0;
    return this.products.filter((p) => p.productTypeId === productTypeId)
      .length;
  }

  // --- Pagination Logic ---

  get paginatedProducts() {
    const startIndex = (this.currentPage - 1) * this.productsPerPage;
    const endIndex = startIndex + this.productsPerPage;
    return this.filteredProducts.slice(startIndex, endIndex);
  }

  get totalPages(): number[] {
    const pageCount = Math.ceil(
      this.filteredProducts.length / this.productsPerPage,
    );
    return Array.from({ length: pageCount }, (_, i) => i + 1);
  }

  changePage(page: number) {
    if (page < 1 || page > this.totalPages.length) return;
    this.currentPage = page;
  }

  updatePrice(): void {
    if (!this.minRange || !this.maxRange) return;

    let minVal = parseInt(this.minRange.value);
    let maxVal = parseInt(this.maxRange.value);

    if (minVal > maxVal) {
      minVal = maxVal;
      this.minRange.value = minVal.toString();
    }
    if (maxVal < minVal) {
      maxVal = minVal;
      this.maxRange.value = maxVal.toString();
    }

    if (this.minInput) this.minInput.value = minVal.toString();
    if (this.maxInput) this.maxInput.value = maxVal.toString();
    if (this.minPrice) this.minPrice.innerText = minVal.toString();
    if (this.maxPrice) this.maxPrice.innerText = maxVal.toLocaleString();
  }

  updateInputs(): void {
    if (!this.minInput || !this.maxInput) return;

    let minVal = parseInt(this.minInput.value);
    let maxVal = parseInt(this.maxInput.value);

    if (minVal > maxVal) {
      minVal = maxVal;
      this.minInput.value = minVal.toString();
    }

    if (this.minRange) this.minRange.value = minVal.toString();
    if (this.maxRange) this.maxRange.value = maxVal.toString();
    if (this.minPrice) this.minPrice.innerText = minVal.toString();
    if (this.maxPrice) this.maxPrice.innerText = maxVal.toLocaleString();
  }

  // --- UI Interactions ---

  openPopup(packet: any) {
    // packet भित्रबाट क्लिक इभेन्ट र प्रोडक्ट डाटा छुट्टाछुट्टै निकाल्ने
    const event = packet.clickEvent;
    const product = packet.productData;

    event.preventDefault();
    event.stopPropagation();

    this.showPopup = true;
    this.singleProduct = product;
    this.salesPrice = product.salesPrice;
    this.productId = product.productId;
    // 1. Quantity reset गर्ने र maxQty मा availableQty set गर्ने
    this.quantity = 1;
    this.maxQty = product.availableQty || 0;
  }
  closePopup() {
    this.showPopup = false;
  }

  filterPrice(): void {
    this.applyFilters();
  }

  decrease() {
    if (this.quantity > 1) {
      this.quantity--;
    }
  }

  increase() {
    if (this.quantity < this.maxQty) {
      this.quantity++;
    } else {
      this.toastr.info(`Maximum available stock (${this.maxQty}) reached.`);
    }
  }

  showStockWarningModal: boolean = false;
  stockWarningMessage: string = '';

  createCart() {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      this.toastr.error('Please login to add products to cart');
      this.isLoading = false;
      this.closePopup();
      return;
    }

    const currentAvailableQty = Number(
      this.maxQty !== undefined
        ? this.maxQty
        : this.singleProduct?.availableQty || 0,
    );

    // १. Stock ० छ भने रोक्ने
    if (currentAvailableQty <= 0) {
      this.toastr.error('This product is currently out of stock.');
      return;
    }

    // २. Cart मा पहिल्यै कति परिमाण छ, तान्ने
    const existingCartItems = this.cartEventService.getCartItems();
    const existingCartItem = existingCartItems.find(
      (item: any) => Number(item.productId) === Number(this.productId),
    );
    const existingCartQty = existingCartItem
      ? Number(existingCartItem.quantity)
      : 0;

    // ३. Existing qty + new requested qty
    const totalRequestedQty = existingCartQty + this.quantity;

    // ४. Stock भन्दा धेरै भएमा warning modal देखाएर रोक्ने
    if (totalRequestedQty > currentAvailableQty) {
      if (existingCartQty > 0) {
        this.stockWarningMessage = `You already have ${existingCartQty} unit(s) in your cart. You cannot add ${this.quantity} more as total exceeds stock limit (${currentAvailableQty}).`;
      } else {
        this.stockWarningMessage = `Quantity added is more than stock quantity (${currentAvailableQty}). Please reduce quantity.`;
      }
      this.showStockWarningModal = true;
      return;
    }

    let payload = {
      customerId: this.customerId,
      productId: this.productId,
      quantity: this.quantity,
      unitPrice: this.salesPrice,
    };

    this.isSubmitting = true;
    this.service.postCart(payload).subscribe({
      next: (res: any) => {
        // Post सफल भएपछि कार्ट लिस्ट पुनः तानेर Sync गर्ने
        if (this.customerId) {
          this.service.getCartList(this.customerId).subscribe({
            next: (cartRes: any) => {
              const items = cartRes?.data?.items || [];
              this.cartEventService.notifyCartUpdate(items);
            },
            error: () => {
              this.cartEventService.notifyCartUpdate(true);
            },
          });
        } else {
          this.cartEventService.notifyCartUpdate(true);
        }

        this.cartEventService.openCartSidebar();
        this.isSubmitting = false;

        this.showSuccessToast = true;
        setTimeout(() => {
          this.showSuccessToast = false;
          this.closePopup();
        }, 800);
      },
      error: (err: any) => {
        this.isSubmitting = false;
      },
      complete: () => {
        this.isSubmitting = false;
      },
    });
  }

  closeStockModal() {
    this.showStockWarningModal = false;
  }

  cartAdded(packet: any) {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      this.toastr.error('Please login to add products to cart');
      this.isLoading = false;
      this.closePopup();
      return;
    }

    const event = packet.clickEvent;
    const product = packet.productData;

    const salesPrice = product.salesPrice;
    const productId = product.productId;
    const currentAvailableQty = Number(product.availableQty || 0);

    // १. Stock Available छ/छैन Check गर्ने
    if (currentAvailableQty <= 0) {
      this.toastr.error('This product is currently out of stock.');
      return;
    }

    // २. Cart मा पहिल्यै कति परिमाण छ, तान्ने
    const existingCartItems = this.cartEventService.getCartItems();
    const existingCartItem = existingCartItems.find(
      (item: any) => Number(item.productId) === Number(productId),
    );
    const existingCartQty = existingCartItem
      ? Number(existingCartItem.quantity)
      : 0;

    // ३. Existing qty + new requested qty (Direct Click गर्दा १ वटा थपिन्छ)
    const totalRequestedQty = existingCartQty + 1;

    // ४. Stock Limit भन्दा धेरै भएमा warning modal देखाएर रोक्ने
    if (totalRequestedQty > currentAvailableQty) {
      if (existingCartQty > 0) {
        this.stockWarningMessage = `You already have ${existingCartQty} unit(s) in your cart. You cannot add 1 more as total exceeds stock limit (${currentAvailableQty}).`;
      } else {
        this.stockWarningMessage = `Quantity added is more than stock quantity (${currentAvailableQty}). Please reduce quantity.`;
      }
      this.showStockWarningModal = true;
      return;
    }

    let payload = {
      customerId: this.customerId,
      productId: productId,
      quantity: 1,
      unitPrice: salesPrice,
    };

    this.isSubmitting = true;

    this.service.postCart(payload).subscribe({
      next: (res: any) => {
        // ५. Post सफल भएपछि कार्ट लिस्ट पुनः तानेर Sync गर्ने
        if (this.customerId) {
          this.service.getCartList(this.customerId).subscribe({
            next: (cartRes: any) => {
              const items = cartRes?.data?.items || [];
              this.cartEventService.notifyCartUpdate(items);
            },
            error: () => {
              this.cartEventService.notifyCartUpdate(true);
            },
          });
        } else {
          this.cartEventService.notifyCartUpdate(true);
        }

        this.cartEventService.openCartSidebar();
        this.fetchProductList();
        this.isSubmitting = false;

        // Success Toast
        this.showSuccessToast = true;

        setTimeout(() => {
          this.showSuccessToast = false;
          this.closePopup(); // 1 sec पछि popup पनि बन्द हुन्छ
        }, 800);
      },
      error: (err: any) => {
        this.isSubmitting = false;
      },
      complete: () => {
        this.isSubmitting = false; // unlock button after response
      },
    });
  }

  get selectedCategoryName(): string {
    if (
      this.selectedCategoryId === 0 &&
      this.selectedPetTypeId === 0 &&
      this.selectedProductTypeId === 0
    ) {
      return 'All Products';
    }

    if (this.selectedProductTypeId !== 0) {
      const foundProductType = this.productTypeList.find(
        (pt) =>
          pt.id === this.selectedProductTypeId ||
          pt.productTypeId === this.selectedProductTypeId,
      );
      if (foundProductType) return foundProductType.productTypeName;
    }

    if (this.selectedPetTypeId !== 0) {
      const foundPetType = this.petTypeList.find(
        (pt) =>
          pt.id === this.selectedPetTypeId ||
          pt.petTypeId === this.selectedPetTypeId,
      );
      if (foundPetType) return foundPetType.petTypeName;
    }

    const foundCategory = this.categoryList.find(
      (cat) => cat.categoryId === this.selectedCategoryId,
    );
    return foundCategory ? foundCategory.categoryName : 'Products';
  }
}
