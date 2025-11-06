import { MERCHANT_STATUS } from "@/utils/enums";
import { IAttribute } from "../attribute/attribute.type";
import { IProductOption } from "../product/product.type";

export interface IVariant {
  id: string;
  name: string;
  status: MERCHANT_STATUS;
  createdAt: string;
  value: string;
  unit: string;
  description: string;
  attribute: Partial<IAttribute>;
  productOptions: Partial<IProductOption>[];
}
