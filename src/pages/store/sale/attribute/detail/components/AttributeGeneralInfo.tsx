import MerchantStatusTag from "@/components/helpers/MerchantStatusTag";
import { IAttribute } from "@/services/sale/attribute/attribute.type";
import { dayjs } from "@/utils/dayjs";
import { Descriptions, DescriptionsProps } from "antd";
import { FC, useMemo } from "react";

interface AttributeGeneralInfoProps {
  data?: Partial<IAttribute>;
  slug?: string;
}
const AttributeGeneralInfo: FC<AttributeGeneralInfoProps> = ({ data }) => {
  const descriptionItems: DescriptionsProps["items"] = useMemo(() => {
    return [
      {
        key: "name",
        label: "Name",
        children: data?.name,
      },
      {
        key: "status",
        label: "Status",
        children: <MerchantStatusTag statusId={data?.status} />,
      },
      {
        key: "unit",
        label: "Unit",
        children: data?.unit,
      },
      {
        key: "createdAt",
        label: "Created at",
        children: dayjs(data?.createdAt).format("DD/MM/YYYY HH:mm:ss"),
      },
      {
        key: "type",
        label: "Type",
        children: data?.type,
      },
    ];
  }, [data]);

  return (
    <>
      <Descriptions
        items={descriptionItems}
        layout="vertical"
        column={2}
        bordered
      />
    </>
  );
};

export default AttributeGeneralInfo;
