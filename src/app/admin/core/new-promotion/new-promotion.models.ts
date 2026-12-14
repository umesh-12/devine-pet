export class promotionProductModel {
  promotionProductId: number = 0;
  promotionId: number = 0;
  productId: number = 0;
  productVariantId: number = 0;
  createdBy: number = 0;
  createdDate: string = new Date().toISOString();
}

export class newPromotionModel {
  promotionId: number = 0;
  promotionName: string = '';
  promotionTitle: string = '';
  description: string = '';
  bannerImage: string = '';
  discountType: string = '';
  discountValue: number = 0;
  startDate: string = new Date().toISOString();
  endDate: string = new Date().toISOString();
  branchId: number = 0;
  priority: number = 0;
  displayOnHome: boolean = true;
  displayOnProduct: boolean = true;
  isActive: boolean = true;
  createdBy: number = 0;
  createdDate: string = new Date().toISOString();
  updatedBy: number = 0;
  updatedDate: string = new Date().toISOString();
  products: promotionProductModel[] = [];
}
