import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  OnInit,
  Output,
  signal,
} from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { OrdersService } from './orders.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../../shared-services/authService/auth.service';
import { Router, RouterModule } from '@angular/router';
import { CartEventService } from '../../../../common/service/cart-event.service';
import Swal from 'sweetalert2';
import { environment } from '../../../../../environments/environment';
import { SalesReturnModel } from './orders.models';
@Component({
  selector: 'app-orders',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './orders.component.html',
})
export class OrdersComponent implements OnInit, AfterViewInit {
  orderList: any[] = [];
  isLoading: boolean = false;

  apiBaseUrlForProduct = environment.apiBaseUrlForProduct;
  showPopup: boolean = false;
  showPopupStatus: boolean = false;
  productList: any[] = [];
  selectedItem: any;
  selectedStatus: string = ''; // ३. छानिएको स्टेटस राख्न यसलाई प्रयोग गर्ने

  // १. Declare यहाँ गर्ने (ताकि पूरै Class र HTML ले चिन्न सकोस्)
  customerId: number | null = null;
  @Output() addToCartClick = new EventEmitter<any>();
  constructor(
    public service: OrdersService,
    private router: Router,
    private cartEventService: CartEventService,
    public authService: AuthService,
    private toastr: ToastrService,
    private el: ElementRef,
  ) {}

  ngOnInit(): void {
    // २. Assign/Initialize यहाँ गर्ने (Dynamic Data तान्नको लागि)
    this.customerId = this.authService.getCustomerId();
    this.fetchMyOrders();
    this.fetchFiscalYearList();
  }
  ngAfterViewInit(): void {}

  onBasketClick(Id: number) {
    if (!Id) return;
    const selectOrderId = Id;
    this.cartEventService.notifyOrderID(selectOrderId);
  }

  // ----------------------------------------------------
  // Product List को Total Amount (7700 + 990) Sum गर्ने फङ्क्सन
  // ----------------------------------------------------
  calculateGrandTotal(): number {
    if (!this.productList || this.productList.length === 0) {
      return 0;
    }

    return this.productList.reduce((sum, item) => {
      // 1. totalAmount वा total_amount छ कि छैन हेर्ने, नभए (unitPrice * qty) प्रयोग गर्ने
      const rawAmount =
        item.totalAmount ?? item.total_amount ?? item.unitPrice * item.qty;

      // 2. String/Comma आएमा हटाएर Number मा परिणत गर्ने
      const numericAmount =
        typeof rawAmount === 'string'
          ? parseFloat(rawAmount.replace(/,/g, ''))
          : Number(rawAmount);

      // 3. यदि NaN आएमा 0 लिने, नभए numericAmount जोड्ने
      return sum + (isNaN(numericAmount) ? 0 : numericAmount);
    }, 0);
  }

  viewOrderDetails(ID: number) {
    this.isLoading = true;
    this.service.getProductListById(ID).subscribe({
      next: (res: any) => {
        this.productList = res?.data?.details;
        debugger;
        this.isLoading = false;
      },
      error: (err: any) => {
        console.error(err);
        this.isLoading = false;
      },
    });
  }
  openPopup(ID: number) {
    this.showPopup = true;
    this.viewOrderDetails(ID);
  }
  closePopup() {
    this.showPopup = false;
  }

  // Fetch Product List
  fetchMyOrders() {
    if (!this.customerId) return;
    this.isLoading = true;
    this.service.getMyorders(this.customerId).subscribe({
      next: (res: any) => {
        this.orderList = res.data;
        this.isLoading = false;
        console.log(this.orderList, ' this.orderList');
      },
      error: (err: any) => {
        console.error(err);
        this.isLoading = false;
      },
    });
  }

  cancelOrder(item: any) {
    const orderId = item.orderId;
    // const customerId = item.customerId;
    const updatedBy = Number(this.customerId);
    Swal.fire({
      title: 'Cancel Your Order ?',
      text: 'Are you sure you want to cancel your order?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, Cancel',
      cancelButtonText: 'Cancel',
      reverseButtons: true,
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c757d',
    }).then((result) => {
      if (result.isConfirmed) {
        this.isLoading = true;
        this.service.cancelOrder(orderId, updatedBy).subscribe({
          next: () => {
            this.toastr.success('Your Order cancel successfully');
            this.fetchMyOrders();
            this.isLoading = false;
          },
          error: (err: any) => {
            console.error(err);
            this.toastr.error('Failed to cancel Order Product');
            this.isLoading = false;
          },
        });
      }
    });
  }

  // using signal

  showOrderPopup = signal(false);
  openOrderPopup(ID: number) {
    this.showOrderPopup.set(true);
    this.viewOrderDetails(ID);
  }
  closeOrderPopup() {
    this.showOrderPopup.set(false);
  }

  // ----------------------------------------------------
  // Order Popup
  // ----------------------------------------------------

  fiscalYearList: any[] = [];
  fiscalYearId: number | null = null;

  // getreturnable API ko data (details sahit)
  returnableData: any = null;

  model = { invouceNo: '' };

  // Fiscal year list (active matra)
  fetchFiscalYearList() {
    this.service.getFiscalYearList().subscribe({
      next: (res: any) => {
        const list = res?.data ?? [];
        this.fiscalYearList = list.filter((x: any) => x.isActive == true);

      },
      error: (err: any) => console.error(err),
    });
  }

  // Invoice number le search garne
  returnable() {
    if (!this.model.invouceNo) {
      this.toastr.error('InvoiceNo is required');
      return;
    }

    this.isLoading = true;
    this.service.getreturnable(this.model.invouceNo).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        if (res?.success && res?.data) {
          // har item ma returnQuantity 0 bata suru
          res.data.details = (res.data.details ?? []).map((d: any) => ({
            ...d,
            returnQuantity: 0,
            isSelected: false, // <-- thapne
          }));

          this.returnableData = res.data;
          // console.log(res.data, 'res.data')
          this.toastr.success(res.message);
        } else {
          this.returnableData = null;
          this.toastr.error(res?.message || 'Invoice not found');
        }
      },
      error: () => {
        this.returnableData = null;
        this.isLoading = false;
        this.toastr.error('Something went wrong');
      },
    });
  }

  // Sales return save garne
  saveSalesReturn() {
    if (!this.returnableData) {
      this.toastr.error('Please search an invoice first');
      return;
    }
    if (!this.fiscalYearId) {
      this.toastr.error('Please select a fiscal year');
      return;
    }

    const details: any[] = this.returnableData.details;

    // return quantity bhayeka item matra
    const items = details
      .filter((d) => Number(d.returnQuantity) > 0)
      .map((d) => ({
        orderDetailId: d.orderDetailId,
        quantity: Number(d.returnQuantity),
      }));

    if (items.length === 0) {
      this.toastr.error('Enter return quantity for at least one item');
      return;
    }

    if (details.some((d) => Number(d.returnQuantity) > d.returnableQuantity)) {
      this.toastr.error('Return quantity cannot exceed returnable quantity');
      return;
    }

    const payload = {
      originalInvoiceNo: this.returnableData.originalInvoiceNo,
      branchId: 1,
      fiscalYearId: Number(this.fiscalYearId),
      returnReason: this.service.SalesReturnModel.returnReason,
      remarks: this.service.SalesReturnModel.remarks,
      createdBy: this.customerId,
      items: items,
    };

    this.isLoading = true;
    this.service.saveSalesReturn(payload).subscribe({
      next: () => {
        this.isLoading = false;
        this.toastr.success('Sales return added successfully');
        this.reset();
      },
      error: (err: any) => {
        console.error(err);
        this.isLoading = false;
        this.toastr.error('Failed to save sales return');
      },
    });
  }

  // Check-all ko state: return garna milne sabai item selected cha?
  get allSelected(): boolean {
    const list = (this.returnableData?.details ?? []).filter(
      (d: any) => d.returnableQuantity > 0,
    );
    return list.length > 0 && list.every((d: any) => d.isSelected);
  }

  // Header checkbox
  toggleAll(checked: boolean) {
    debugger
    (this.returnableData?.details ?? []).forEach((d: any) => {
      if (d.returnableQuantity > 0) {
        d.isSelected = checked;
        d.returnQuantity = checked ? d.returnableQuantity : 0;
      }
    });
  }

  // Row checkbox
  toggleItem(d: any, checked: boolean) {

    d.isSelected = checked;
    d.returnQuantity = checked ? d.returnableQuantity : 0;
  }

  // Qty haat le change garda
  onQtyChange(d: any, value: any) {
    let qty = Number(value) || 0;
    if (qty < 0) qty = 0;
    if (qty > d.returnableQuantity) qty = d.returnableQuantity;
    d.returnQuantity = qty;
    d.isSelected = qty > 0;
  }

  reset() {
    this.service.SalesReturnModel = new SalesReturnModel();
    this.returnableData = null;
    this.fiscalYearId = null;
    this.model.invouceNo = '';
  }
}

//Angular मा Component तयार भइसकेपछि variable initialization, state setup, र initial API call हरू गर्न ngOnInit() नै प्रयोग गरिन्छ।
