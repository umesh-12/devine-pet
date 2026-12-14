import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';

import { Invoice, InvoicePrint } from './invoice.models';
import { InvoiceService } from './invoice.service';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-invoice',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './invoice.component.html',
})
export class InvoiceComponent implements OnInit {
  invoice: Invoice | null = null;

  loading = false;
  printing = false;

  errorMessage = '';
  currentPrintStatus: number | null = null;

  public baseurl = environment.apiBaseUrl;
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private invoiceService: InvoiceService,
  ) {}

  ngOnInit(): void {
    const rawInvoiceNo =
      this.route.snapshot.paramMap.get('invoiceNo') ||
      this.route.snapshot.paramMap.get('id') ||
      this.route.snapshot.queryParamMap.get('invoiceNo');

    const invoiceNo = rawInvoiceNo ? decodeURIComponent(rawInvoiceNo) : null;

    if (!invoiceNo) {
      this.errorMessage = 'Invoice number is missing.';
      return;
    }
    this.getInvoice(invoiceNo);
  }

  // Parameter Type string राखियो
  getInvoice(invoiceNo: string): void {
    this.loading = true;
    this.errorMessage = '';

    this.invoiceService.getInvoice(invoiceNo).subscribe({
      next: (response) => {
        if (response?.success && response.data) {
          this.invoice = response.data;
          console.log('Invoice loaded:', this.invoice);
          this.preparePrintRows();
        } else {
          this.errorMessage = response?.message || 'Invoice not found.';
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Invoice loading error:', error);
        this.errorMessage = error?.error?.message || 'Unable to load invoice.';
        this.loading = false;
      },
    });
  }

  preparePrintRows(): void {
    if (!this.invoice) {
      return;
    }

    const statuses = [-1, 0, 1, 2];

    this.invoice.prints = statuses.map((status) => {
      const existing = this.invoice?.prints?.find(
        (x) => x.printStatus === status,
      );

      if (existing) {
        return existing;
      }

      return {
        invoicePrintId: 0,
        orderId: this.invoice!.orderId,
        invoiceNo: this.invoice!.invoiceNo,
        printStatus: status,
        printCount: 0,
        createdDate: '',
      } as InvoicePrint;
    });
  }

  getPrintLabel(status: number): string {
    switch (status) {
      case -1:
        return 'TAX INVOICE';
      case 0:
        return 'INVOICE';
      case 1:
        return 'COPY OF INVOICE (1)';
      case 2:
        return 'COPY OF INVOICE (2)';
      default:
        return 'INVOICE';
    }
  }

  getPrintCount(status: number): number {
    const record = this.invoice?.prints?.find((x) => x.printStatus === status);
    return record?.printCount || 0;
  }

  printInvoice(printStatus: number): void {
    if (!this.invoice || this.printing) {
      return;
    }

    this.printing = true;
    this.currentPrintStatus = printStatus;

    this.invoiceService
      .recordPrint(this.invoice.invoiceNo, printStatus)
      .subscribe({
        next: (response) => {
          if (response?.success) {
            const record = this.invoice?.prints?.find(
              (x) => x.printStatus === printStatus,
            );

            if (record) {
              record.printCount =
                response.data?.printCount ?? record.printCount + 1;
            }

            document.title = `${this.invoice!.invoiceNo} - ${this.getPrintLabel(printStatus)}`;

            setTimeout(() => {
              window.print();
              this.printing = false;
              this.currentPrintStatus = null;
            }, 200);
          } else {
            this.printing = false;
            this.currentPrintStatus = null;
            alert(response?.message || 'Unable to record print.');
          }
        },
        error: (error) => {
          console.error('Print tracking error:', error);
          this.printing = false;
          this.currentPrintStatus = null;
          alert(error?.error?.message || 'Unable to record print.');
        },
      });
  }

  getCurrentPrintLabel(): string {
    if (this.currentPrintStatus === null) {
      return 'INVOICE';
    }
    return this.getPrintLabel(this.currentPrintStatus);
  }

  calculateSubtotal(): number {
    if (!this.invoice?.items) {
      return 0;
    }

    return this.invoice.items.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0,
    );
  }

  calculateDiscount(): number {
    if (!this.invoice?.items) {
      return 0;
    }

    return this.invoice.items.reduce(
      (sum, item) => sum + (item.discountAmount || 0),
      0,
    );
  }

  calculateNetAmount(): number {
    return this.invoice?.totalAmount || 0;
  }


}
