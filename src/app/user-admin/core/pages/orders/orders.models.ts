export class SalesReturnItem {
  orderDetailId: number = 0;
  quantity: number = 0;
}

export class SalesReturnModel {
  orderId: number = 0;
  branchId: number = 0;
  fiscalYearId: number = 0;
  returnReason: string = '';
  remarks: string = '';
  createdBy: number = 0;
  items: SalesReturnItem[] = [];
}
