import { CommonModule, SlicePipe } from '@angular/common';
import { Component, AfterViewInit, OnInit } from '@angular/core';
import Splide from '@splidejs/splide';

import { ProductCardComponent } from '../product-card/product-card.component';
import { ShopCommonService } from '../../common/service/shop-common.service';
import { AuthService } from '../../shared-services/authService/auth.service';
import { Router, RouterModule } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { CartEventService } from '../../common/service/cart-event.service';
import { environment } from '../../../environments/environment';
import { FormsModule } from '@angular/forms';

interface Product {
  id: number;
  title: string;
  link: string;
  image1: string;
  image2: string;
  isOnSale: boolean;
  regularPrice: string;
  salesPrice: string;
  comparePrice?: string;
  rating: number;
  reviewsCount: number;
}

@Component({
  selector: 'app-best-selling',
  standalone: true,
  imports: [
    CommonModule,
    ProductCardComponent,
    CommonModule,
    FormsModule,
    RouterModule,
    SlicePipe,
  ],
  templateUrl: './best-selling.component.html',
})
export class BestSellingComponent implements AfterViewInit, OnInit {
  showPopup: boolean = false;
  products: any[] = [];
  featuredProducts: any[] = []; // Yedi featured product chuttai dekhauni ho bhane
  isLoading: boolean = false;
  showSuccessToast = false;
  singleProduct: any = '';
  isSubmitting = false;

  salesPrice: number = 0;

  //Add to cart
  quantity: number = 1;
  maxQty!: number;
  productId!: number;

  customerId: number | null = null;

  public apiBaseUrlForProduct = environment.apiBaseUrlForProduct;

  constructor(
    public service: ShopCommonService,
    public AuthService: AuthService,
    private router: Router,
    private authService: AuthService,
    private toastr: ToastrService,
    private cartEventService: CartEventService,
  ) {}

  ngAfterViewInit(): void {}

  initializedSlider() {
    new Splide('#product-grid-splide', {
      perPage: 6, // स्क्रिनमा ६ वटा Card देखाउन
      gap: '15px', // Cards हरूको बीचको स्पेस
      pagination: false, // Dots indicator हटाउन
      arrows: true, // Next / Prev एरो ल्याउन
      rewind: true,
      breakpoints: {
        1400: { perPage: 4 }, // Laptop मा ४ वटा
        992: { perPage: 3 }, // Tablet मा ३ वटा
        576: { perPage: 1 }, // Mobile मा १ वटा
      },
    }).mount();
  }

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
    this.fetchProductList();
    // 🌟 ब्राउजर रिफ्रेस भएपछि पनि Cart को पछिल्लो स्टेट थाहा पाउन API Call गरिएको
    this.fetchLatestCartItems();
  }

  fetchProductList() {
    this.isLoading = true;
    this.service.getecommerceproducts().subscribe({
      next: (res: any) => {
        this.isLoading = false;
        const data = res.data;
        // 1. Matrai Active bhayeka products dekhauna:
        this.products = data.filter(
          (product: any) => product.isActive === true,
        );

        // 2. Yedi active pani bhayeko ra isFeatured pani true bhayeko chuttai chainxa bhane:
        // this.featuredProducts = res.filter((product: any) => product.isActive && product.isFeatured);
        setTimeout(() => {
          this.initializedSlider();
        }, 100);
      },
      error: (err: any) => {
        this.isLoading = false;
      },
      complete: () => {
        this.isLoading = false;
      },
    });
  }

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
    this.maxQty = product.availableQty;
  }
  closePopup() {
    this.showPopup = false;
  }

  // Add to cart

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
}
