export class Endpoint {
  static myorders = '/api/Order/getall?customerId=';

  static productList = '/api/Order/getbyid?orderId=';

  static cancelOrder = '/api/Order/cancel';

  static createSalesReturn = '/api/SalesReturn/create';

  static getReturnable = '/api/SalesReturn/getreturnable';
  static getByOrder = '/api/SalesReturn/getbyorder';

  static getallFiscalYear = '/api/FiscalYear/getall';

  static getreturnable = '/api/SalesReturn/getreturnable?invoiceNo=';
}
