
export class Endpoint {
 static createSalesReturn = '/api/SalesReturn/create';
 static getById = '/api/SalesReturn/getbyid?salesReturnId=';
 static getAll = '/api/SalesReturn/getall';
 static getReturnable = '/api/SalesReturn/getreturnable';
 static getByOrder = '/api/SalesReturn/getbyorder';

 static myorders = '/api/Order/getall?customerId=';

  static getallFiscalYear = '/api/FiscalYear/getall';

  static getreturnable ='/api/SalesReturn/getreturnable?invoiceNo=';

}
