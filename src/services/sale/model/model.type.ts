import { MERCHANT_STATUS } from "@/utils/enums";
import { IProduct } from "../product/product.type";

export interface IModel {
  id: string;
  name: string;
  status: MERCHANT_STATUS;
  product: Partial<IProduct>;
  description: string;
  storeId: string;
  isDefault: boolean;
  createdAt: string;
  price: number;
  onlinePrice: number;
  weight: number;
  remainedStock: number;
  sku: string;
  width: number;
  height: number;
  length: number;
  configs?: any[];
}
