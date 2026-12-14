export class productBatchModel {
  productBatchId: number = 0;
  productId: number = 0;
  productVariantId?: number = 0; // Marked optional
  branchId?: number = 0;
  fiscalYearId?: number = 0;
  batchNo: string = '';
  manufactureDate: string = new Date().toISOString();
  expiryDate: string = new Date().toISOString();
  purchasePriceNPR: number = 0;
  purchasePriceINR: number = 0;
  exchangeRate: number = 0;
  salesPrice: number = 0;
  mrp: number = 0;
  purchaseQty?: number = 0;
  openingQty?: number = 0;
  isActive: boolean = true;
  createdDate: string = new Date().toISOString();
  createdBy: number = 0;
  updatedDate: string = new Date().toISOString();
  updatedBy: number = 0;

  productName: string = '';
  productCode: string = '';
  variantSize?: string = '';
  variantColor?: string = '';
  variantSKU?: string = '';
  variantBarcode?: string = '';


}


