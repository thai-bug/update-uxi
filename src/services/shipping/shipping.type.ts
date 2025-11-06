export const SHIPPING_DIRECT_TYPES = [
  // {
  //   type: "International",
  //   directTypes: [
  //     {
  //       code: "VN-AU",
  //       label: "VN-AU (International)",
  //     },
  //     // {
  //     //   code: "AU-VN",
  //     //   label: "AU-VN (International)",
  //     // },
  //   ],
  // },
  {
    type: "Domestic",
    directTypes: [
      {
        code: "AU-AU",
        label: "AU-AU",
      },
      {
        code: "US-US",
        label: "US-US",
      },
    ],
  },
];

export interface IShippingAddress {
  name?: string;
  phoneNumber?: string;
  email?: string;
  postCode?: string;
  postalCode: string;
  state?: string;
  suburb?: string;
  placeId?: string;
  stateName?: string;
  address?: string;
  hubStationId?: string;
  deliveryType?: string;
  hubStation?: any;
  province?: string;
  provinceName?: string;
  district?: string;
  districtName?: string;
  ward?: string;
  wardName?: string;
}

export type IShippingSender = IShippingAddress;

export type IShippingReceiver = IShippingAddress;

export interface IShippingOrder {
  _id?: string;
  id?: string;
  clientCode?: string;
  code?: string;
  status?: number;
  directType?: string;
  hubStationId?: string;
  serviceType?: string;
  deliveryType?: string;
  sender?: IShippingSender;
  receiver?: IShippingReceiver;
  packages?: IShippingPackage[];
  rate?: IShippingRate;
  domesticShipmentLabel?: IDomesticShipmentLabel;
  domesticShipment?: IShippingDomesticShipment;
  createdAt?: string;
  updatedAt?: string;
  providerTrackingNumber: string;
  __v?: number;
}

export interface IShippingPackage {
  code?: string;
  items?: IShippingPackageItem[];
  weight?: number;
  width?: number;
  height?: number;
  length?: number;
}

export interface IShippingPackageItem {
  id?: string;
  code?: string;
  quantity?: number;
  hsCodeId?: number;
  name?: string;
  value?: string;
  weight?: number;
}

export interface IShippingRate {
  courier_id?: string;
  courier_logo_url?: string;
  courier_name?: string;
  courier_remarks?: any;
  total_charge?: number;
}

export interface IDomesticShipmentLabel {
  labels?: IShippingLabel[];
}

export interface IShippingLabel {
  courier_account_id?: string;
  easyship_shipment_id?: string;
  label_url?: string;
  platform_order_number?: string;
  status?: string;
  tracking_number?: string;
  tracking_page_url?: string;
}

export interface IShippingShipment {
  easyship_shipment_id?: string;
  consignee_tax_id?: any;
  courier?: any;
  created_at?: string;
  currency?: string;
  delivery_state?: string;
  eei_reference?: any;
  incoterms?: string;
  label_generated_at?: any;
  label_paid_at?: string;
  label_state?: string;
  last_failure_http_response_messages?: any[];
  pickup_state?: string;
  return?: boolean;
  set_as_residential?: boolean;
  shipment_state?: string;
  shipping_documents?: any[];
  tracking_page_url?: string;
  trackings?: any[];
  updated_at?: string;
  warehouse_state?: string;
}

export interface IShippingDomesticShipment {
  shipment?: IShippingShipment;
  label: any;
}

export interface IShippingOrderStatusHIstory {
  orderCode?: string;
  content?: string;
  status?: number;
  description?: string;
  type?: "default" | "ongoing" | "success" | "warning" | "error";
  changedAt?: Date;
}
