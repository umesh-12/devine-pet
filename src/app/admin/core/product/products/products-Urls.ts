export class Endpoint {
  static postProducts = '/api/Product/save';
  static updateProduct = '/api/Product/update';
  static products = '/api/Product/getall';
  static productById = '/api/Product/getbyid?productId=';
  static deleteProduct = '/api/Product/getbyid?productId=';


  static getall = '/api/PetType/getall';
  static getProductTypeList = '/api/ProductType/getall';

  static companyList = '/api/company/getall';
  static getCategoryList = '/api/Category/getall';
  static getAllBrannds = '/api/Brand/getall';
  static getallUnits = '/api/Unit/getall';

  //ProductVariant
  static productVariant ='/api/ProductVariant'
  static productVariantList ='/api/ProductVariant'
  static productVariantById ='/api/ProductVariant'
  static updateproductVariant ='/api/ProductVariant'
}
