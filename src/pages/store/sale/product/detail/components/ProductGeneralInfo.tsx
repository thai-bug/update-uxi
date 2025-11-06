import MerchantStatusTag from "@/components/helpers/MerchantStatusTag";
import { IProduct } from "@/services/sale/product/product.type";
import { dayjs } from "@/utils/dayjs";
import { Descriptions, DescriptionsProps, Typography } from "antd";
import { FC, useMemo } from "react";
import converts from "convert-units";
import { useRecoilValue } from "recoil";
import { CurrentStoreState } from "@/services/store/store.state";
import { BUSINESS_TYPE } from "@/utils/enums";
import { convertNumberWithCommas } from "@/utils/string";
import { useGetHsCodesQuery } from "@/hooks/setting";
import DOMPurify from "dompurify";

interface ProductGeneralInfoProps {
  data?: IProduct;
  slug?: string;
}

const ProductGeneralInfo: FC<ProductGeneralInfoProps> = ({ data, slug }) => {
  const store = useRecoilValue(CurrentStoreState);

  const { data: hsCodes } = useGetHsCodesQuery({
    enabled: [BUSINESS_TYPE.FULFILLMENT, BUSINESS_TYPE.RETAIL].includes(
      store?.businessType
    ),
    refetchOnWindowFocus: false,
  });

  const descriptionItems: DescriptionsProps["items"] = useMemo(() => {
    const initColumns: DescriptionsProps["items"] = [
      {
        label: "Name",
        children: data?.name,
      },
      {
        label: "Status",
        children: <MerchantStatusTag statusId={data?.statusId} />,
      },
      {
        label: "Created at",
        children: dayjs(data?.createdAt).format("DD/MM/YYYY HH:mm:ss"),
      },
      {
        label: "Category",
        children: (
          <Typography.Link
            href={`/${slug}/sales/categories/${data?.category?.id}`}
            target="_blank"
          >
            {data?.category?.name}
          </Typography.Link>
        ),
      },
    ];

    if (store?.businessType === BUSINESS_TYPE.RESTAURANT) {
      initColumns.push(
        {
          label: `Price (${store?.setting?.currency || "AUD"})`,
          children: convertNumberWithCommas((data?.price || 0) / 100),
        },
        {
          label: `Online Price(${store?.setting?.currency || "AUD"})`,
          children: convertNumberWithCommas((data?.onlinePrice || 0) / 100),
        }
      );
    }

    if (
      [
        BUSINESS_TYPE.FULFILLMENT,
        BUSINESS_TYPE.RETAIL,
        BUSINESS_TYPE.GROCERY,
      ].includes(store?.businessType)
    ) {
      const selectedHSCode = hsCodes?.find(
        (hs: any) => hs.id === data?.hsCodeId
      );

      initColumns.push(
        {
          label: "HS Code",
          children: `${selectedHSCode?.name} (${selectedHSCode?.hs_code})`,
        }
        // {
        //   label: "SKU",
        //   children: data?.sku,
        // }
      );
    }

    if (store?.businessType === BUSINESS_TYPE.FULFILLMENT) {
      initColumns.push(
        {
          label: "Width (cm)",
          children: converts(data?.width).from("mm").to("cm"),
        },
        {
          label: "Length (cm)",
          children: converts(data?.length).from("mm").to("cm"),
        },
        {
          label: "Height (cm)",
          children: converts(data?.height).from("mm").to("cm"),
        },
        {
          label: "Weight (kg)",
          children: converts(data?.weight).from("g").to("kg"),
          span: 3,
        }
      );
    }

    initColumns.push({
      label: "Description",
      children: (
        <div
          className="!max-h-60 overflow-y-scroll prose max-w-none"
          dangerouslySetInnerHTML={{
            __html: DOMPurify.sanitize(data?.descriptions as string),
          }}
        />
      ),
    });

    return initColumns;
  }, [
    data?.category?.id,
    data?.category?.name,
    data?.createdAt,
    data?.descriptions,
    data?.height,
    data?.hsCodeId,
    data?.length,
    data?.name,
    data?.onlinePrice,
    data?.price,
    data?.sku,
    data?.statusId,
    data?.weight,
    data?.width,
    hsCodes,
    slug,
    store?.businessType,
    store?.setting?.currency,
  ]);

  return <Descriptions bordered items={descriptionItems} layout="vertical" />;
};

export default ProductGeneralInfo;
