export const AUPhoneRegex = new RegExp(/^0?[2-478]( ?\d{4}){2}$/);
export const AUPhoneCountryCodeRegex = new RegExp(
  /^(?:\+61)[2-478](?: ?\d{4}){2}$/
);

export const VNPhoneRegex = new RegExp(/^0?[3-9]\d{8}$|^0\d{1,3}\d{7}$/);
export const VNPhoneCountryCodeRegex =
  /^(?:\+84)(3|5|7|8|9)\d{8}$|^(?:\+84)\d{2,3}\d{7}$/;

export const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const pathURLRegex = new RegExp(
  /^\/(?!checkout$|confirm-payment$)(?!.*\$\{([a-zA-Z0-9]+)\}.*\$\{\1\})(?:(?:[a-zA-Z0-9-]+|\$\{[a-zA-Z0-9]+\})(?:\/(?:[a-zA-Z0-9-]+|\$\{[a-zA-Z0-9]+\}))*)?$/
);
