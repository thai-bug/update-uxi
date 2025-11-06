/* eslint-disable @typescript-eslint/no-empty-object-type */
import { MERCHANT_STATUS } from "@/utils/enums";
import { SHIPPING_STATUS } from "@/utils/enums/shipping";
import { ORDER_TYPE } from "./order.enum";

export interface IOrder {
  _id: string;
  customerName: any;
  phoneNumber: any;
  products: any[];
  status: MERCHANT_STATUS;
  transactionId: any;
  paymentType: string;
  type: ORDER_TYPE;
  storeId: string;
  slug: string;
  storeSlug: string;
  total: number;
  net: number;
  fees: number;
  cancelReason: any;
  createdAt: string;
  paidAt: any;
  note: any;
  code: string;
  vat: number;
  cash: any;
  table: any;
  address: any;
  resourceType: string;
  deliveryFees: any;
  serviceFees: any;
  delivery: Partial<IDelivery>;
  refundStatus: number;
  cancelable: boolean;
  eSim: any;
  food: any;
  shipping: IShipping;
  retail: any;
  __v: number;
  transaction: ITransaction;
}

export interface IDelivery {
  from: any;
  to: any;
  status: MERCHANT_STATUS;
  metadata: any;
}

export interface IShipping {
  id: string;
  code: string;
  orderCode: string;
  status: number;
  directType: string;
  sender: ISender;
  receiver: IReceiver;
  packages: IPackage[];
  rate: IRate;
  createdAt: string;
  updatedAt: string;
  clientOrderCode: string;
  minExpectedDate: string;
  maxExpectedDate: string;
  shippingRate: any;
  note: string;
  shipment: any;
  shippingLabel?: any;
}

export interface ISender {
  name: string;
  phoneNumber: string;
  email: string;
  postCode: string;
  postalCode: string;
  state: string;
  suburb: string;
  address: string;
  placeId: string;
  dialCode: string;
}

export interface IReceiver {
  name: string;
  phoneNumber: string;
  email: string;
  postCode: string;
  postalCode: string;
  state: string;
  suburb: string;
  placeId: string;
  stateName: string;
  address: string;
  dialCode: string;
}

export interface IPackage {
  code: string;
  items: IItem[];
  weight: number;
  width: number;
  height: number;
  length: number;
}

export interface IItem {
  id: string;
  code: string;
  quantity: number;
  hsCodeId: any;
  name: string;
  value: string;
  weight: number;
  model: any;
}

export interface IRate {
  courier_id: string;
  courier_logo_url: string;
  courier_name: string;
  courier_remarks: any;
  currency: string;
  shipment_charge: number;
  shipment_charge_total: number;
  total_charge: number;
  tracking_rating: number;
  value_for_money_rank: number;
  warehouse_handling_fee: number;
  id: string;
  service_code: string;
  service_name: string;
}

export interface IDiscount {
  amount: number;
  origin_amount: number;
}

export interface IRatesInOriginCurrency {
  additional_services_surcharge: number;
  currency: string;
  ddp_handling_fee: number;
  estimated_import_duty: number;
  estimated_import_tax: number;
  fuel_surcharge: number;
  import_duty_charge: number;
  import_tax_charge: number;
  import_tax_non_chargeable: number;
  insurance_fee: number;
  minimum_pickup_fee: number;
  oversized_surcharge: number;
  provincial_sales_tax: number;
  remote_area_surcharge: number;
  residential_discounted_fee: any;
  residential_full_fee: any;
  sales_tax: number;
  shipment_charge: number;
  shipment_charge_total: number;
  total_charge: number;
  warehouse_handling_fee: number;
}

export interface ITransaction {
  createdAt: string;
  updatedAt: string;
  id: string;
  code: string;
  userId: any;
  paymentId: any;
  storeId: any;
  requestedAt: string;
  approvedAt: any;
  statusId: number;
  paymentType: string;
  merchantFees: any;
  amount: number;
  paymentFees: number;
  serviceFees: any;
  deliveryFees: any;
  applicationFees: any;
  pickupFees: any;
  net: number;
  resource: string;
  currency: string;
  shippingFees: number;
}

export interface IOrderForm {
  isCreate?: boolean;
  isEdit?: boolean;
  order?: IOrder;
  code?: string;
}

export interface IRestaurantOrderForm extends IOrderForm {}

export interface IShippingOrderForm extends IOrderForm {}

export interface IRetailOrderForm extends IOrderForm {
  customer?: {
    name: string;
    phoneNumber: string;
    countryCode: string;
  };
}

export interface IOrderHistory {
  changedAt: Date;
  status: MERCHANT_STATUS | SHIPPING_STATUS;
  _id: string;
  orderCode: string;
}
