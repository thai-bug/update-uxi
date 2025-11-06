import MerchantStatusTag from "@/components/helpers/MerchantStatusTag";
import { IVariant } from "@/services/sale/variant/variant.type";
import { dayjs } from "@/utils/dayjs";

import { Typography } from "antd";
import { FC } from "react";

interface VariantGeneralInfoProps {
  data?: IVariant;
  slug?: string;
}
const VariantGeneralInfo: FC<VariantGeneralInfoProps> = ({ data, slug }) => {
  return (
    <>
      <div className="grid grid-cols-2 gap-2">
        <div className="grid gap-2">
          <div>
            <Typography.Text strong>Value: </Typography.Text>
            <Typography.Text>{data?.value}</Typography.Text>
          </div>

          <div>
            <Typography.Text strong>Attribute: </Typography.Text>
            <Typography.Link
              href={`/${slug}/sales/attributes/${data?.attribute?.id}`}
              target="_blank"
            >
              {data?.attribute?.name}{" "}
              {data?.attribute?.unit && `(${data?.attribute?.unit})`}
            </Typography.Link>
          </div>
        </div>

        <div className="grid gap-2">
          <div>
            <Typography.Text strong>Status: </Typography.Text>
            <Typography.Text>
              <MerchantStatusTag statusId={data?.status} />
            </Typography.Text>
          </div>

          <div>
            <Typography.Text strong>Created at: </Typography.Text>
            <Typography.Text>
              {dayjs(data?.createdAt).format("DD/MM/YYYY HH:mm:ss")}
            </Typography.Text>
          </div>
        </div>
      </div>
    </>
  );
};

export default VariantGeneralInfo;
