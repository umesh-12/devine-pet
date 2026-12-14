export interface Invoice {
  orderId: number;
  orderNumber: string;
  invoiceNo: string;
  orderDate: string;
  orderStatus: number;
  totalAmount: number;

  companyId?: number;
  companyName: string;
  companyCode?: string;
  ownerName?: string;
  taxType?: string;
  registrationNo?: string;
  companyEmail?: string;
  companyPhone?: string;
  website?: string;
  companyAddress?: string;
  logoUrl?: string;

  customerId?: number;
  customerName?: string;
  customerUsername?: string;
  customerEmail?: string;
  customerPhone?: string;

  preparedById?: number;
  preparedByName?: string;

  items: InvoiceItem[];
  prints: InvoicePrint[];
}

export interface InvoiceItem {
  orderDetailId: number;
  orderId: number;

  productId: number;
  productCode?: string;
  barcode?: string;
  productName: string;
  shortName?: string;
  sku?: string;

  quantity: number;
  unitPrice: number;
  discountAmount: number;
  totalAmount: number;
}

export interface InvoicePrint {
  invoicePrintId: number;
  orderId: number;
  invoiceNo: string;

  printStatus: number;
  printCount: number;

  firstPrintedDate?: string;
  lastPrintedDate?: string;

  firstPrintedBy?: number;
  lastPrintedBy?: number;

  createdDate: string;
  createdBy?: number;
}

export interface InvoicePrintRequest {
  invoiceNo: string;
  printStatus: number;
}
