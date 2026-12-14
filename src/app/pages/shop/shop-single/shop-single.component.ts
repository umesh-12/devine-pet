import { Component, AfterViewInit, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import Splide from '@splidejs/splide';
import { HeaderComponent } from '../../../header/header.component';
import { FooterComponent } from '../../../footer/footer.component';
import { FormsModule } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { ShopCommonService } from '../../../common/service/shop-common.service';
import { CartEventService } from '../../../common/service/cart-event.service';
import { ProductCardComponent } from '../../../components/product-card/product-card.component';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../../../shared-services/authService/auth.service';
import { ProductReviewService } from '../../../common/service/product-review-service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-shop-single',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    HeaderComponent,
    FooterComponent,
    ProductCardComponent,
    RouterModule,
  ],
  templateUrl: './shop-single.component.html',
})
export class ShopSingleComponent implements AfterViewInit, OnInit, OnDestroy {
  showErrorRating: boolean = false;
  showErrorTitle: boolean = false;
  showErrorText: boolean = false;
  showAlreadyExist: boolean = false;

  customerId: number | null = null;
  isLoading: boolean = false;
  productId!: number;
  product: any = {};

  showPopup: boolean = false;
  products: any[] = []; // related products
  relatedProducts: any[] = []; // थपिएको: रिलेटेड प्रडक्टहरू मात्र राख्नका लागि
  showSuccessToast = false;
  singleProduct: any = '';
  isSubmitting = false;

  salesPrice: number = 0;
  selectedOrderId: number | null = null;
  //Add to cart
  quantity: number = 1;
  maxQty!: number;

  ProductReviewList: any[] = [];

  selectedProductId: number | null = null;

  public apiBaseUrlForProduct = environment.apiBaseUrlForProduct;

  productImages: any[] = [];

  productImg: any = {};
  // १. Main Image को Default Source Variable (पहिलो फोटो सेट गरियो)
  mainImageSrc: string = this.productImages[0];

  // Active tab track गर्न 'description' वा 'review'
  activeTab: 'description' | 'review' = 'description';

  // Tab switch गर्ने फङ्क्सन
  selectTab(tab: 'description' | 'review'): void {
    this.activeTab = tab;
  }

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    public service: ShopCommonService,
    public productReviewService: ProductReviewService,
    private toastr: ToastrService,
    private authService: AuthService,
    private cartEventService: CartEventService,
  ) {}

  ngAfterViewInit(): void {
    const el = document.getElementById('product-thumb-splide');
    if (!el) return;
    new Splide('#product-thumb-splide', {
      perPage: 4,
      gap: '10px',
      pagination: false,
      arrows: true,
      rewind: true,
      breakpoints: {
        768: { perPage: 3 },
        480: { perPage: 2 },
      },
    }).mount();
  }

  openCart(): void {
    this.cartEventService.openCartSidebar();
  }

  // २. Thumbnail click गर्दा main image change गर्ने Function
  changeImage(newSrc: string): void {
    this.mainImageSrc = newSrc.replace('_210x', '_1100x');
  }

  // ३. Hover गर्दा Zoom Effect दिने Logic
  onMouseMove(e: MouseEvent): void {
    const container = e.currentTarget as HTMLElement;
    const img = container.querySelector('.zoom-img') as HTMLElement;
    if (!img) return;

    const rect = container.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / container.clientWidth) * 100;
    const y = ((e.clientY - rect.top) / container.clientHeight) * 100;

    img.style.transformOrigin = `${x}% ${y}%`;
    img.style.transform = 'scale(2)';
  }

  // ४. Mouse बाहिर जाँदा Normal Size मा ल्याउने Logic
  onMouseLeave(e: MouseEvent): void {
    const container = e.currentTarget as HTMLElement;
    const img = container.querySelector('.zoom-img') as HTMLElement;
    if (!img) return;

    img.style.transform = 'scale(1)';
    img.style.transformOrigin = 'center center';
  }

  fetchProductList() {
    this.isLoading = true;
    this.service.getecommerceproducts().subscribe({
      next: (res: any) => {
        this.isLoading = false;
        this.products = res.data;
        this.applyRelatedProductsFilter();
      },
      error: (err: any) => {
        this.isLoading = false;
      },
      complete: () => {
        this.isLoading = false;
      },
    });
  }

  applyRelatedProductsFilter() {
    if (this.products.length > 0 && this.product) {
      this.relatedProducts = this.products.filter(
        (p: any) =>
          p.categoryId === this.product.categoryId &&
          p.productId !== this.product.productId,
      );
    }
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
        }
      });
    }
  }

  private orderSubscription!: Subscription;

  ngOnInit(): void {
    this.customerId = this.authService.getCustomerId();
    this.fetchProductReviewList();

    // 🌟 ब्राउजर रिफ्रेस भएपछि पनि Cart को पछिल्लो स्टेट थाहा पाउन API Call गरिएको
    this.fetchLatestCartItems();

    this.route.queryParams.subscribe((params) => {
      if (params['tab'] === 'review') {
        this.activeTab = 'review';
        this.scrollToReviewSection();
      }
    });

    this.orderSubscription = this.cartEventService.orderUpdated$.subscribe(
      (updated: any) => {
        if (!updated) return;
        this.selectedOrderId = updated;
      },
    );

    this.fetchProductList();

    this.route.paramMap.subscribe((params) => {
      const id = Number(params.get('id'));
      this.productId = id;

      this.service.getecommerceproductdetails(id).subscribe({
        next: (res: any) => {
          const data = res.data;
          debugger
          this.product = data;
          this.productImg = data.productImage;
          this.salesPrice = data.salesPrice;

          this.maxQty = data.availableQty;

          this.formattedDescription = this.formatDescription(res.description);
          this.applyRelatedProductsFilter();
        },
      });
    });
  }

  scrollToReviewSection(): void {
    setTimeout(() => {
      const reviewElement = document.getElementById('review-section');
      if (!reviewElement) return;

      reviewElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 300);
  }

  formattedDescription: any = '';

  private formatDescription(html: string): string {
    if (!html) return '';

    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');

    const container = document.createElement('div');
    container.className = 'product-details';

    let currentColumn: HTMLDivElement | null = null;

    Array.from(doc.body.children).forEach((node) => {
      if (/^H[1-6]$/i.test(node.tagName)) {
        currentColumn = document.createElement('div');
        currentColumn.className = 'detail-column';
        container.appendChild(currentColumn);
      }

      if (!currentColumn) {
        currentColumn = document.createElement('div');
        currentColumn.className = 'detail-column';
        container.appendChild(currentColumn);
      }

      currentColumn.appendChild(node.cloneNode(true));
    });

    return container.outerHTML;
  }

  chatOnWhatsApp(product?: any): void {
    const phone = '9779841643759';

    let messageText = `Hello, I would like to inquire about Smriti Organic Center.`;

    if (product && product.productName) {
      messageText = `Hello, I'm interested in ${product.productName}. Price: Rs. ${product.price}`;
    }

    const message = encodeURIComponent(messageText);

    if (typeof window !== 'undefined') {
      window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
    }
  }

  openPopup(packet: any) {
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
      this.maxQty !== undefined ? this.maxQty : (this.product?.availableQty || 0)
    );

    // १. Stock ० छ भने रोक्ने
    if (currentAvailableQty <= 0) {
      this.toastr.error('This product is currently out of stock.');
      return;
    }

    // २. Cart मा पहिल्यै कति परिमाण छ, तान्ने
    const existingCartItems = this.cartEventService.getCartItems();
    const existingCartItem = existingCartItems.find(
      (item: any) => Number(item.productId) === Number(this.productId)
    );
    const existingCartQty = existingCartItem ? Number(existingCartItem.quantity) : 0;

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
    console.log('Payload for cart:', payload);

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
            }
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

  // ==========================================
  // PRODUCT REVIEW
  // ==========================================

  getByProductId() {
    this.isLoading = true;

    if (!this.selectedProductId) return;

    this.productReviewService.getByProductId(this.selectedProductId).subscribe({
      next: (res: any) => {
        const data = res.data;
        this.productReviewService.ProductReviewModel = {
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

  getStars(rating: number): string {
    const numericRating = Math.round(rating || 0);
    const fullStars = '★'.repeat(numericRating);
    const emptyStars = '☆'.repeat(5 - numericRating);

    return fullStars + emptyStars;
  }

  fetchProductReviewList() {
    this.isLoading = true;
    this.productReviewService.getProductReviewList().subscribe({
      next: (res: any) => {
        this.ProductReviewList = res.data;

        this.ProductReviewList = this.ProductReviewList.filter((review) => {
          return review.productId == this.productId;
        });
        this.isLoading = false;
      },
      error: (err: any) => {
        console.error(err);
        this.isLoading = false;
      },
    });
  }

  setRating(stars: number) {
    this.productReviewService.ProductReviewModel.rating = stars;
  }

  validationReview() {
    const m = this.productReviewService.ProductReviewModel;

    if (!m.rating) {
      this.showErrorRating = true;
      setTimeout(() => (this.showErrorRating = false), 800);
      return;
    }

    if (!m.reviewTitle) {
      this.showErrorTitle = true;
      setTimeout(() => (this.showErrorTitle = false), 800);
      return;
    }

    if (!m.reviewText) {
      this.showErrorText = true;
      setTimeout(() => (this.showErrorText = false), 800);
      return;
    }

    return true;
  }

  saveProductReview() {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      this.toastr.error('Please login to review this product');
      this.isLoading = false;
      this.closePopup();
      return;
    }

    const isAlreadyReviewed = this.ProductReviewList?.some(
      (review: any) =>
        Number(review.customerId) === Number(this.customerId) &&
        Number(review.productId) === Number(this.productId),
    );

    if (isAlreadyReviewed) {
      this.showAlreadyExist = true;
      setTimeout(() => (this.showAlreadyExist = false), 800);
      return;
    }

    if (!this.validationReview()) return;

    this.isLoading = true;
    let payload = {
      productId: this.productId,
      customerId: this.customerId,
      orderId: this.selectedOrderId,
      rating: this.productReviewService.ProductReviewModel.rating,
      reviewTitle: this.productReviewService.ProductReviewModel.reviewTitle,
      reviewText: this.productReviewService.ProductReviewModel.reviewText,
    };

    if (this.productReviewService.ProductReviewModel.reviewId === 0) {
      this.productReviewService.postProductReview(payload).subscribe({
        next: (res: any) => {
          this.isLoading = false;
          this.toastr.success('Product Review added successfully');

          this.fetchProductReviewList();
          this.reset();
          this.closePopup();
        },
        error: (err: any) => {
          this.isLoading = false;
          console.error(err);
          const errorMessage = 'Failed to submit review';
          this.toastr.error(errorMessage);
        },
      });
    }
  }

  reset() {
    this.productReviewService.ProductReviewModel = {
      reviewId: 0,
      productId: 0,
      customerId: 0,
      orderId: 0,
      rating: 0,
      reviewTitle: '',
      reviewText: '',
    };
  }

  ngOnDestroy(): void {
    if (this.orderSubscription) {
      this.orderSubscription.unsubscribe();
    }
  }
}
