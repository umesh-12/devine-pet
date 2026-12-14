import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  OnInit,
  OnDestroy,
} from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs';

import { HeaderComponent } from '../../../header/header.component';
import { FooterComponent } from '../../../footer/footer.component';
import { ShopCommonService } from '../../../common/service/shop-common.service';
import { CartEventService } from '../../../common/service/cart-event.service';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../../../shared-services/authService/auth.service';

@Component({
  selector: 'app-shop-cart',
  standalone: true,
  imports: [CommonModule, RouterModule, HeaderComponent, FooterComponent],
  templateUrl: './shop-cart.component.html',
})
export class ShopCartComponent implements OnInit, OnDestroy {
  isLoading: boolean = false;
  isLocalUpdate: boolean = false;
  isQuantityUpdating: boolean = false;
  cartList: any[] = [];
  cartTotalPrice: number = 0;

  shippingCharge: number = 0;
  private cartSubscription!: Subscription;

  availableQty!: number;
  customerId: number | null = null;

  // 🌟 Stock Warning Modal variables थपिएको
  showStockWarningModal: boolean = false;
  stockWarningMessage: string = '';

  public productImageBase64 = environment.apiBaseUrlForProduct;

  constructor(
    public service: ShopCommonService,
    public authService: AuthService,
    private router: Router,
    private toastr: ToastrService,
    private cartEventService: CartEventService,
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

    // जब अरू कुनै पेज (जस्तै Checkout Page) बाट कार्ट खाली `[]` गरेको अलार्म आउँछ, यसले समात्छ
    this.cartSubscription = this.cartEventService.cartUpdated$.subscribe(
      (updated: any) => {
        if (updated !== undefined && updated !== null) {
          // यदि यो आफ्नै पेजले क्वान्टिटी बढाउँदा वा डिलिट गर्दा बजाएको अलार्म हो भने रोक्ने
          if (this.isLocalUpdate) {
            this.isLocalUpdate = false;
            return;
          }

          // साइडबार वा बाहिरको चेकआउट कम्पोनेन्टबाट नयाँ एरे लिस्ट आयो भने तुरुन्तै सिंक गर्ने
          if (Array.isArray(updated)) {
            this.cartList = updated;
            this.calculateTotal(); // यदि [] आयो भने यसले आफैँ टोटल जिरो बनाउँछ

            //  मुख्य फिक्स: यदि चेकआउट सक्सेस भएर खाली एरे `[]` आएको हो भने ब्याकेन्ड कल (fetch) हुनबाट रोक्ने
            if (updated.length === 0) {
              this.isLoading = false;
              return;
            }
          } else {
            this.fetchCartList();
          }
        } else {
          //  BehaviorSubject को पहिलो 'null' भ्यालु आउँदा वा पहिलो पटक पेज खुल्दा मात्र API कल गर्ने
          this.fetchCartList();
        }
      },
    );
  }

  fetchCartList() {
    if (!this.customerId) return;
    this.isLoading = true;
    this.service.getCartList(this.customerId).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        const data = res.data.items || [];

        this.cartList = data;

        this.calculateTotal();
      },
      error: (err: any) => {
        this.isLoading = false;
      },
    });
  }

  calculateTotal() {
    if (this.cartList && this.cartList.length > 0) {
      this.cartTotalPrice = this.cartList.reduce((total: number, item: any) => {
        const price = Number(item.unitPrice) || 0;
        const qty = Number(item.quantity) || 1;
        return total + price * qty;
      }, 0);
    } else {
      this.cartTotalPrice = 0;
    }
  }

  availableStock!: number;
  updateQuantity(event: Event, item: any, change: number) {
    event.preventDefault();
    event.stopImmediatePropagation();

    if (this.isQuantityUpdating) return;

    const currentQty = Number(item.quantity) || 1;
    const newQty = currentQty + change;

    // १ भन्दा कम गर्न नदिने
    if (newQty < 1) return;

    const productId = item.productId;
    this.isLoading = true;

    // १. पहिले API बाट पछिल्लो Available Quantity ल्याउने
    this.service.getecommerceproductdetails(productId).subscribe({
      next: (res: any) => {
        const data = res.data;
         this.availableStock = Number(data?.availableQty);

        // २. यदि माग गरिएको quantity उपलब्ध stock भन्दा बढी छ भने बन्द गर्ने र Modal देखाउने
        if (newQty > this.availableStock) {
          this.isLoading = false;
          this.stockWarningMessage = `You cannot add more than the available stock limit (${this.availableStock}) for this product.`;
          this.showStockWarningModal = true;
          return; // ब्याकइन्डमा कार्ट अपडेट हुन नदिने
        }

        // ३. यदि स्टक पर्याप्त छ भने मात्र ब्याकइन्ड कार्ट अपडेट (API Call) गर्ने
        this.executeCartUpdate(item, currentQty, newQty);
      },
      error: (err: any) => {
        this.isLoading = false;
        this.toastr.error('Product details load गर्न सकिएन');
      },
    });
  }

  // कार्ट अपडेट गर्ने हेल्पर फिक्सन
  private executeCartUpdate(item: any, currentQty: number, newQty: number) {
    // UI मा तत्काल नयाँ quantity देखाउने (Optimistic update)
    item.quantity = newQty;
    this.calculateTotal();

    this.isQuantityUpdating = true;

    let payload = {
      cartItemId: item.cartItemId,
      quantity: newQty,
    };

    this.service.updateCart(payload).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        this.isQuantityUpdating = false;
        this.isLocalUpdate = true;

        // हेडर र साइडबारलाई कार्ट अपडेट भएको जानकारी दिने
        this.cartEventService.notifyCartUpdate(this.cartList);
      },
      error: (err: any) => {
        this.isLoading = false;
        this.isQuantityUpdating = false;
        this.toastr.error('Quantity अपडेट गर्न सकिएन');

        // API असफल भएमा साविकको भ्यालु फिर्ता ल्याउने (Revert)
        item.quantity = currentQty;
        this.calculateTotal();
      },
    });
  }

  // 🌟 Modal बन्द गर्ने Function
  closeStockModal() {
    this.showStockWarningModal = false;
  }

  deleteProduct(ID: number) {
    this.isLoading = true;
    const payload: any = {
      cartItemId: ID,
    };
    this.service.deleteCart(payload).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        this.toastr.success('Item removed from cart');
        this.isLocalUpdate = true;

        this.cartList = this.cartList.filter((item) => item.cartItemId !== ID);
        this.calculateTotal();

        // साइडबार र हेडरलाई नयाँ लिस्ट पास गर्ने
        this.cartEventService.notifyCartUpdate(this.cartList);
      },
      error: (err: any) => {
        this.isLoading = false;
      },
    });
  }

  proceedToCheckout() {
    if (!this.authService.isLoggedIn()) {
      this.toastr.warning('Please log in to proceed to checkout.');
      this.router.navigate(['/login']);
      return;
    } else if (this.cartList.length === 0) {
      this.toastr.warning(
        'Your cart is empty. Please add items before proceeding to checkout.',
      );
      return;
    } else {
      this.router.navigate(['/shop/checkout']);
    }
  }

  ngOnDestroy(): void {
    if (this.cartSubscription) {
      this.cartSubscription.unsubscribe();
    }
  }
}
