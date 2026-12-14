export class PromotionProductModel {
  promotionProductId: number = 0;
  promotionId: number = 0;
  productId: number = 0;
  productVariantId: number = 0;
  createdBy: number = 0;
  createdDate: string = '';
}

export class addPromotionModel {
  promotionId: number = 0;
  promotionName: string = '';
  promotionTitle: string = '';
  description: string = '';
  bannerImage: string = '';
  discountType: string = '';
  discountValue: number = 0;
  startDate: string = '';
  endDate: string = '';
  branchId: number = 0;
  priority: number = 0;
  displayOnHome: boolean = true;
  displayOnProduct: boolean = true;
  isActive: boolean = true;
  createdBy: number = 0;
  createdDate: string = '';
  updatedBy: number = 0;
  updatedDate: string = '';
  products: PromotionProductModel[] = [];
}
