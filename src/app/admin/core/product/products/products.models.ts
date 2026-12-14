export class productsModel {
  // IDs (Numbers)
  ProductId: number = 0;
  CompanyId: number = 0;
  ProductTypeId: number = 0;
  CategoryId: number = 0;
  BrandId: number = 0;
  UnitId: number = 0;
  PetTypeId: number = 0;

  // Basic Product Information
  ProductCode: string = '';
  Barcode: string = '';
  ProductName: string = '';
  ShortName: string = '';
  Description: string = '';


  // Pricing & Stock


  // Images & Files
  ProductImage: string = '';
  ProductImageFile: File | null = null;
  ProductImages: any[] = [];

  // Status & Boolean Flags
  IsBatchWise: boolean = true;
  IsImported: boolean = true;
  IsPriceLocked: boolean = true;
  IsActive: boolean = true;

  // Audit Fields
  CreatedDate: string = '';
  CreatedBy: number = 0;
  UpdatedDate: string = '';
  UpdatedBy: number = 0;

  // Display / Name Properties
  CompanyName: string = '';
  ProductTypeName: string = '';
  CategoryName: string = '';
  BrandName: string = '';
  UnitName: string = '';
  PetTypeName: string = '';
}

export class productVariantModel {
  productVariantId: number = 0;
  productId: number = 0;
  size: string = '';
  color: string = '';
  sku: string = '';
  barcode: string = '';
  purchasePriceNPR: number = 0;
  salesPrice: number = 0;
  mrp: number = 0;
  isActive: boolean = true;
  createdDate: string = new Date().toISOString();
  createdBy: number = 0;
  updatedDate: string = new Date().toISOString();
  updatedBy: number = 0;
  productName: string = '';
  productCode: string = '';
}
