export class Endpoint {
  static saverefixSuffix = '/api/PrefixSuffix/save';
  static updatePrefixSuffix = '/api/PrefixSuffix/update';
  static deletePrefixSuffix = '/api/PrefixSuffix/delete?prefixSuffixId=';
  static getbyid = '/api/PrefixSuffix/getbyid?prefixSuffixId=';
  static getall = '/api/PrefixSuffix/getall';
  static updateStatus = '/api/PrefixSuffix/changestatus?id=';

  // Dropdown APIs
  static branchList = '/api/Branch/getall';
  static getVoucherTypes = '/api/VoucherType/getall';
  static getFiscalYears = '/api/FiscalYear/getall';
}
