import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { ToastrService } from 'ngx-toastr';

import { HeaderComponent } from '../../../header/header.component';
import { FooterComponent } from '../../../footer/footer.component';
import { ShopCommonService } from '../../../common/service/shop-common.service';
import { CartEventService } from '../../../common/service/cart-event.service';
import { AuthService } from '../../../shared-services/authService/auth.service';
import { CheckoutPayloadModel } from '../../../common/models/checkout-model';
import { environment } from '../../../../environments/environment';
import { OneSignalService } from '../../../shared-services/oneSignal/one-signal.service';

@Component({
  selector: 'app-check-out',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    HeaderComponent,
    FooterComponent,
  ],
  templateUrl: './check-out.component.html',
})
export class CheckOutComponent implements OnInit, OnDestroy {
  isLoading: boolean = false;

  cartList: any[] = [];
  cartTotalPrice: number = 0;
  shippingCharge: number = 0;

  customerId: number | null = null;
  paymentMethod: string = 'cash';

  checkoutModel: CheckoutPayloadModel = new CheckoutPayloadModel();

  private cartSubscription!: Subscription;

  public productImageBase64 = environment.apiBaseUrlForProduct;

  showErrorName: boolean = false;
  showErrorPhone: boolean = false;
  showErrorInvalidPhone: boolean = false;
  showErrorAddress: boolean = false;
  showErrorCity: boolean = false;
  showErrorState: boolean = false;
  showErrorPostalCode: boolean = false;
  showErrorLandmark: boolean = false;
  showErrorPayment: boolean = false;
  showErrorRemarks: boolean = false;

  constructor(
    private router: Router,
    public service: ShopCommonService,
    private toastr: ToastrService,
    private authService: AuthService,
    private cartEventService: CartEventService,
    private oneSignalService: OneSignalService
  ) {}

  ngOnInit(): void {
    this.customerId = this.authService.getCustomerId();

    this.checkoutModel.customerId = Number(this.customerId) || 0;
    this.checkoutModel.createdBy = Number(this.customerId) || 0;

    /*
     * Cart update subscription
     */
    this.cartSubscription = this.cartEventService.cartUpdated$.subscribe(
      (updated: any) => {
        if (Array.isArray(updated)) {
          this.cartList = updated;
          this.calculateTotal();
        } else {
          this.fetchCartList();
        }
      },
    );

    this.fetchCartList();
  }

  /*
   * Get Cart
   */
  fetchCartList(): void {
    if (!this.customerId) {
      return;
    }

    this.isLoading = true;

    this.service.getCartList(this.customerId).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        this.cartList = res?.data?.items || [];
        this.calculateTotal();
      },

      error: () => {
        this.isLoading = false;
        this.cartList = [];
        this.calculateTotal();
        this.toastr.error('Failed to load cart.');
      },
    });
  }

  /*
   * Calculate Cart Total
   */
  calculateTotal(): void {
    this.cartTotalPrice = this.cartList.reduce((total: number, item: any) => {
      const price = Number(item.unitPrice) || 0;
      const quantity = Number(item.quantity) || 0;

      return total + price * quantity;
    }, 0);
  }

  /*
   * Total + Shipping
   */
  calculateDeliveryCharge(): number {
    return this.cartTotalPrice + this.shippingCharge;
  }

  /*
   * Checkout Validation with Custom Popup Toast
   */
  validateCheckout(): boolean {
    const m = this.checkoutModel;

    /* Address */
    if (!m.delivery.address?.trim()) {
      this.showErrorAddress = true;
      setTimeout(() => (this.showErrorAddress = false), 800);
      return false;
    }

    /* Phone Number Validation (10 digits) */
    const phone = m.delivery.phone?.trim() || '';
    const phoneRegex = /^[0-9]{10}$/; // Nepal/standard 10-digit mobile number format

    if (!phone) {
      this.toastr.error('Phone number is required!');
      this.showErrorPhone = true;
      setTimeout(() => (this.showErrorPhone = false), 800);
      return false;
    } else if (!phoneRegex.test(phone)) {
      this.toastr.error('Please enter a valid 10-digit phone number!');
      this.showErrorInvalidPhone = true;
      setTimeout(() => (this.showErrorInvalidPhone = false), 800);
      return false;
    }

    /* City */
    if (!m.delivery.city?.trim()) {
      this.showErrorCity = true;
      setTimeout(() => (this.showErrorCity = false), 800);
      return false;
    }

    /* State */
    if (!m.delivery.state?.trim()) {
      this.showErrorState = true;
      setTimeout(() => (this.showErrorState = false), 800);
      return false;
    }

    /* Postal Code Validation */
    const postalCode = m.delivery.postalCode?.trim() || '';
    if (!postalCode || !/^\d+$/.test(postalCode)) {
      this.showErrorPostalCode = true;
      setTimeout(() => (this.showErrorPostalCode = false), 800);
      return false;
    }

    /* Landmark */
    if (!m.delivery.landmark?.trim()) {
      this.showErrorLandmark = true;
      setTimeout(() => (this.showErrorLandmark = false), 800);
      return false;
    }

    /* Payment Method */
    if (!this.paymentMethod) {
      this.showErrorPayment = true;
      setTimeout(() => (this.showErrorPayment = false), 800);
      return false;
    }

    /* Cart Check */
    if (!this.cartList.length) {
      this.toastr.error('Your cart is empty!');
      return false;
    }

    return true;
  }

  /*
   * Checkout
   */
  postCheckOut(form: NgForm): void {
    if (!this.validateCheckout()) {
      return;
    }

    /*
     * Prevent multiple click
     */
    if (this.isLoading) {
      return;
    }

    this.isLoading = true;

    /*
     * ==========================
     * Create Payload
     * ==========================
     */
    const payload: CheckoutPayloadModel = new CheckoutPayloadModel();

    /*
     * Customer Information
     */
    payload.customerId = Number(this.customerId) || 0;
    payload.voucherTypeId = this.checkoutModel.voucherTypeId || 1;
    payload.createdBy = Number(this.customerId) || 0;
    payload.remarks = this.checkoutModel.remarks || '';

    /*
     * Delivery Information
     */
    payload.delivery = {
      address: this.checkoutModel.delivery.address,
      phone: this.checkoutModel.delivery.phone,
      city: this.checkoutModel.delivery.city,
      state: this.checkoutModel.delivery.state,
      postalCode: this.checkoutModel.delivery.postalCode,
      landmark: this.checkoutModel.delivery.landmark,
      deliveryNotes: this.checkoutModel.delivery.deliveryNotes,
    };

    /*
     * Order Details
     */
    payload.details = this.cartList.map((item: any) => ({
      productId: Number(item.productId),
      productVariantId: Number(item.productVariantId),
      productBatchId: Number(item.productBatchId),
      quantity: Number(item.quantity) || 1,
      unitPrice: Number(item.unitPrice) || 0,
      discountAmount: Number(item.discountAmount) || 0,
    }));

    /*
     * ==========================
     * API Call
     * ==========================
     */
    this.service.order(payload).subscribe({
      next: async (res: any) => {
        this.isLoading = false;
        const orderData = res?.data;
        this.toastr.success(
          orderData?.message || res?.message || 'Order placed successfully!',
        );
        debugger

        // OneSignal Ensure User Login for Status Notification
        if (this.customerId) {
          try {
            await this.oneSignalService.loginCustomer(this.customerId);
          } catch (e) {
            console.error('OneSignal checkout sync error:', e);
          }
        }

        this.cartList = [];
        this.cartTotalPrice = 0;

        /*
         * Notify Header / Sidebar / Cart
         */
        this.cartEventService.notifyCartUpdate([]);

        /*
         * Reset Form & Model
         */
        form.resetForm();
        this.checkoutModel = new CheckoutPayloadModel();
        this.checkoutModel.customerId = 0;
        this.checkoutModel.createdBy = 0;

        /*
         * Navigate Confirmation
         */
        this.router.navigate(['shop/confirmation'], {
          queryParams: {
            orderId: res.data.orderId,
            orderNumber: res.data.orderNumber,
            orderStatus: res.data.orderStatus,
            paymentStatus: res.data.paymentStatus,
            transactionReference: res.data.transactionReference,
            totalAmount: res.data.totalAmount,
            message: res.data.message,
          },
        });
      },

      error: (error: any) => {
        console.error('Checkout Error:', error);
        this.isLoading = false;
        this.toastr.error(error?.error?.message || 'Failed to place order.');
      },
    });
  }

  ngOnDestroy(): void {
    if (this.cartSubscription) {
      this.cartSubscription.unsubscribe();
    }
  }
}
