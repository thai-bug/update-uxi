import MerchantStatusTag from "@/components/helpers/MerchantStatusTag";
import { IModel } from "@/services/sale/model/model.type";
import { CurrentStoreState } from "@/services/store/store.state";
import { dayjs } from "@/utils/dayjs";
import { convertNumberWithCommas } from "@/utils/string";
import { Switch, Typography } from "antd";
import convert from "convert-units";
import React, { FC } from "react";
import { useRecoilValue } from "recoil";
import DOMPurify from "dompurify";

interface ModelGeneralInfoProps {
  model?: IModel;
  slug: string;
}

const ModelGeneralInfo: FC<ModelGeneralInfoProps> = ({ model: data, slug }) => {
  const store = useRecoilValue(CurrentStoreState);

  return (
    <div className="grid grid-cols-2 gap-2">
      <div className="grid gap-2">
        <div>
          <Typography.Text strong>Name: </Typography.Text>
          <Typography.Text>{data?.name}</Typography.Text>
        </div>
        <div>
          <Typography.Text strong>
            Price ({store?.currency || "AUD"}):{" "}
          </Typography.Text>
          <Typography.Text>
            {convertNumberWithCommas(((data?.price || 0) / 100)?.toFixed(2))}
          </Typography.Text>
        </div>

        <div>
          <Typography.Text strong>
            Online price ({store?.currency || "AUD"} ):{" "}
          </Typography.Text>
          <Typography.Text>
            {convertNumberWithCommas(
              ((data?.onlinePrice || 0) / 100)?.toFixed(2)
            )}
          </Typography.Text>
        </div>

        <div>
          <Typography.Text strong>Remained stock: </Typography.Text>
          <Typography.Text>{data?.remainedStock}</Typography.Text>
        </div>

        <div>
          <Typography.Text strong>Default of product: </Typography.Text>
          <Switch checked={data?.isDefault} disabled />
        </div>
      </div>

      <div className="grid gap-2">
        <div>
          <Typography.Text strong>Weight (kg): </Typography.Text>
          <Typography.Text>
            {convert(data?.weight).from("g").to("kg")}
          </Typography.Text>
        </div>
        <div>
          <Typography.Text strong>Product: </Typography.Text>
          <Typography.Link
            href={`/${slug}/sales/products/${data?.product?.id}`}
            target="_blank"
          >
            {data?.product?.name}
          </Typography.Link>
        </div>
        <div>
          <Typography.Text strong>Status: </Typography.Text>
          <Typography.Text copyable>{data?.sku}</Typography.Text>
        </div>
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

      <div className="col-span-2">
        <div className="grid gap-2">
          <Typography.Text strong>Description: </Typography.Text>
          {data?.description && (
            <div
              className="border rounded-md p-2"
              dangerouslySetInnerHTML={{
                __html: DOMPurify.sanitize(data?.description as string),
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default ModelGeneralInfo;
