import { ICategory } from "@/services/sale/category/category.type";
import { Descriptions, Image } from "antd";
import { FC } from "react";

interface CategoryGeneralInfoProps {
  data: ICategory;
}

const CategoryGeneralInfo: FC<CategoryGeneralInfoProps> = ({ data }) => {
  return (
    <Descriptions
      bordered
      column={2}
      layout="vertical"
      items={[
        {
          key: "name",
          label: "Name",
          children: data?.name,
        },
        {
          key: "sortIndex",
          label: "Index",
          children: data?.sortIndex,
        },
        {
          key: "image",
          label: "Image",
          children: (
            <Image
              src={data?.image}
              height={100}
              width={100}
              className="object-center"
            />
          ),
          span: 2,
        },
        {
          key: "description",
          label: "Description",
          children: data?.description,
          span: 2,
        },
      ]}
    />
  );
};

export default CategoryGeneralInfo;
