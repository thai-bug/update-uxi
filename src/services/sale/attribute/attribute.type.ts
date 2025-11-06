import { MERCHANT_STATUS } from "@/utils/enums";
import { IVariant } from "../variant/variant.type";

export interface IAttribute {
  id: string;
  name: string;
  status: MERCHANT_STATUS;
  createdAt: string;
  variants: IVariant[];
  unit: string;
  type: any;
}
