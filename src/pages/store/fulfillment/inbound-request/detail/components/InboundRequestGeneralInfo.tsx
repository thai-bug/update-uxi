import FFMStatusTag from "@/components/helpers/FFMStatusTag";
import { IInboundRequest } from "@/services/fulfillment/inbound-requests/inbound-request.type";
import { dayjs } from "@/utils/dayjs";
import { Typography } from "antd";
import { FC } from "react";

interface InboundRequestGeneralInfoProps {
  data?: IInboundRequest;
}

const InboundRequestGeneralInfo: FC<InboundRequestGeneralInfoProps> = ({
  data,
}) => {
  return (
    <div className="grid md:grid-cols-2 gap-2">
      <div className="grid gap-2">
        <div className="">
          <Typography.Text strong>Code: </Typography.Text>
          <Typography.Text copyable>{data?.code}</Typography.Text>
        </div>

        <div className="">
          <Typography.Text strong>Created at: </Typography.Text>
          <Typography.Text>
            {dayjs(data?.createdAt).format("HH:mm DD/MM/YYYY")}
          </Typography.Text>
        </div>
      </div>

      <div className="grid gap-2">
        <div className="">
          <Typography.Text strong>Status: </Typography.Text>
          <FFMStatusTag status={data?.status} />
        </div>

        <div className="">
          <Typography.Text strong>Note: </Typography.Text>
          <Typography.Text>{data?.note}</Typography.Text>
        </div>
      </div>
    </div>
  );
};

export default InboundRequestGeneralInfo;
