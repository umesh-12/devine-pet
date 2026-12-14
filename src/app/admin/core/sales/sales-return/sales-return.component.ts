import { Component, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SalesReturnService } from './sales-return.service';
import { SalesReturnModel } from './sales-return.models';
import { AuthService } from '../../../../shared-services/authService/auth.service';

@Component({
  selector: 'app-sales-return',
  imports: [CommonModule, FormsModule],
  templateUrl: './sales-return.component.html',
})
export class SalesReturnComponent implements OnInit {
  isLoading = false;
  customerId: number | null = null;

  fiscalYearList: any[] = [];
  fiscalYearId: number | null = null;

  // getreturnable API ko data (details sahit)
  returnableData: any = null;

  model = { invouceNo: '' };

  constructor(
    public service: SalesReturnService,
    private toastr: ToastrService,
    public authService: AuthService,
  ) {}

  ngOnInit(): void {
    this.customerId = this.authService.getCustomerId();
    this.fetchFiscalYearList();
  }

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
