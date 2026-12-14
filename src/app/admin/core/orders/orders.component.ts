import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs';
import { AuthService } from '../../../shared-services/authService/auth.service';
import { OrdersService } from './orders.service';

declare var $: any;
import 'select2';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './orders.component.html',
})
export class OrdersComponent implements OnInit, AfterViewInit, OnDestroy {
  showPopup: boolean = false;
  showPopupStatus: boolean = false;

  apiBaseUrlForProduct = environment.apiBaseUrlForProduct;
  productList: any[] = [];
  selectedItem: any = null;
  isLoading: boolean = false;
  selectedStatus: number | string = 0;

  customerId: number | null = null;

  orderList: any[] = [];
  filterOrderList: any[] = [];
  paginatedOrder: any[] = [];

  searchTerm: string = '';
  orderPerPage: number = 25;
  currentPage: number = 1;

  // RxJS Subscriptions safe management
  private subscriptions: Subscription = new Subscription();

  constructor(
    public service: OrdersService,
    public authService: AuthService,
    private router: Router,
    private toastr: ToastrService,
    private el: ElementRef,
  ) {}

  ngOnInit(): void {
    this.customerId = this.authService.getUserId();
    this.fetchAllOrders();
  }

  ngAfterViewInit(): void {}

  fetchAllOrders(): void {
    if (!this.customerId) {
      this.toastr.warning('Please login to view your orders.');
      this.router.navigate(['/login']);
      return;
    }
    this.isLoading = true;

    const orderSub = this.service.getAllOrders().subscribe({
      next: (res: any) => {
        this.orderList = res?.data || [];
        this.isLoading = false;
        this.applyFilters();
      },
      error: (err: any) => {
        console.error('Error fetching orders:', err);
        this.isLoading = false;
      },
    });

    this.subscriptions.add(orderSub);
  }

  // ==========================================
  // SEARCH & PAGINATION
  // ==========================================
  public onSearch(event: any): void {
    this.searchTerm = event?.target?.value?.trim().toLowerCase() || '';
    this.currentPage = 1;
    this.applyFilters();
  }

  public applyFilters(): void {
    if (this.searchTerm) {
      this.filterOrderList = this.orderList.filter(
        (item) =>
          String(item.orderId || '')
            .toLowerCase()
            .includes(this.searchTerm) ||
          item.address?.toLowerCase().includes(this.searchTerm),
      );
    } else {
      this.filterOrderList = [...this.orderList];
    }
    this.updatePaginatedProducts();
  }

  public updatePaginatedProducts(): void {
    const startIndex = (this.currentPage - 1) * this.orderPerPage;
    const endIndex = startIndex + this.orderPerPage;
    this.paginatedOrder = this.filterOrderList.slice(startIndex, endIndex);
  }

  get totalPages(): number {
    return Math.ceil(this.filterOrderList.length / this.orderPerPage) || 1;
  }

  public getPagesArray(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  public changePage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.updatePaginatedProducts();
  }

  // ==========================================
  // CALCULATIONS & DETAILS
  // ==========================================
  calculateGrandTotal(): number {
    if (!this.productList || this.productList.length === 0) {
      return 0;
    }

    return this.productList.reduce((sum, item) => {
      const rawAmount =
        item.totalAmount ??
        item.total_amount ??
        (item.unitPrice || 0) * (item.qty || 1);

      const numericAmount =
        typeof rawAmount === 'string'
          ? parseFloat(rawAmount.replace(/,/g, ''))
          : Number(rawAmount);

      return sum + (isNaN(numericAmount) ? 0 : numericAmount);
    }, 0);
  }

  viewOrderDetails(ID: number): void {
    this.isLoading = true;

    const detailsSub = this.service.getProductListById(ID).subscribe({
      next: (res: any) => {
        this.productList = res?.data?.details || [];
        this.isLoading = false;
        debugger;
      },
      error: (err: any) => {
        console.error('Error fetching order details:', err);
        this.isLoading = false;
      },
    });

    this.subscriptions.add(detailsSub);
  }

  openPopup(ID: number): void {
    this.showPopup = true;
    this.viewOrderDetails(ID);
  }

  closePopup(): void {
    this.showPopup = false;
  }

  // ==========================================
  // POPUP & SELECT2 ACTIONS
  // ==========================================
  openPopupStatus(Item: any): void {
    this.selectedItem = Item;
    this.selectedStatus = Item?.orderStatus || 0;
    this.showPopupStatus = true;

    setTimeout(() => {
      const selectEl = $(this.el.nativeElement).find('#status');

      // Prevent duplicated bindings
      selectEl.off('change');
      selectEl.select2();

      selectEl.on('change', (e: any) => {
        this.selectedStatus = e.target.value;
      });
    }, 0);
  }

  closePopupStatus(): void {
    this.destroySelect2();
    this.showPopupStatus = false;
  }

  submitStatus(ID: number): void {
    if (!this.selectedStatus && this.selectedStatus !== 0) {
      this.toastr.error('Please select a status');
      return;
    }

    const payload = {
      orderId: ID,
      orderStatus: Number(this.selectedStatus),
      updatedBy: this.customerId || 0,
    };

    this.isLoading = true;

    const statusSub = this.service.changeOrdersStatus(payload).subscribe({
      next: (_res: any) => {
        this.toastr.success('Status updated successfully');
        this.isLoading = false;
        this.closePopupStatus();
        this.fetchAllOrders();
        this.reset();
      },
      error: (err: any) => {
        console.error('Failed to update status:', err);
        this.toastr.error('Something went wrong!');
        this.isLoading = false;
      },
    });

    this.subscriptions.add(statusSub);
  }

  reset(): void {
    setTimeout(() => {
      const selectEl = $(this.el.nativeElement).find('#status');
      if (selectEl.length) {
        selectEl.val('').trigger('change.select2');
      }
    }, 50);
  }

  private destroySelect2(): void {
    const selectEl = $(this.el.nativeElement).find('#status');
    if (selectEl.data('select2')) {
      selectEl.off('change');
      selectEl.select2('destroy');
    }
  }

  //   openPopup(ID: number): void {
  //   this.showPopup = true;
  //   this.viewOrderDetails(ID);
  // }

  openPrintBill(invoiceNo: string | number | null | undefined): void {
    if (invoiceNo === null || invoiceNo === undefined || invoiceNo === '') {
      this.toastr.warning('Invoice number is missing.');
      return;
    }

    const safeInvoiceNo = encodeURIComponent(String(invoiceNo));
    this.router.navigate(['/invoice', safeInvoiceNo]);
    console.log('Print Bill for Invoice No:', invoiceNo);
  }

  // Unsubscribe and destroy JQuery DOM events when leaving component
  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
    this.destroySelect2();
  }
}
