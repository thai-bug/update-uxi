import { MERCHANT_STATUS } from "@/utils/enums";
import { IProduct } from "../product/product.type";

export interface ICategory {
  id: string;
  name: string;
  storeId: string;
  status: MERCHANT_STATUS;
  products: IProduct[];
  sortIndex: number;
  description: string;
  image: string;
}
