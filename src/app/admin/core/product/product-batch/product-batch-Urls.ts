export class Endpoint {
  static saveProductBatch = '/api/ProductBatch/save';
  static updateProductBatch = '/api/ProductBatch/update';
  static deleteProductBatch = '/api/ProductBatch/delete?productBatchId=';
  static getbyid = '/api/ProductBatch/getbyid';
  static getall = '/api/ProductBatch/all';
  static updateStatus = '/api/ProductBatch/changestatus?productBatchId=';

  static products = '/api/Product/getall';
  static productById = '/api/Product/getbyid?productId=';

  static branchList = '/api/Branch/getall';

   static getAllFiscalYear = '/api/FiscalYear/getall';
}
