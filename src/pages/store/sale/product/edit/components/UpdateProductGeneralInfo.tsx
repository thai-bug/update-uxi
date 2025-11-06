import MerchantStatusTag from "@/components/helpers/MerchantStatusTag";
import { useGetCategoriesQuery, useGetModelsQuery } from "@/hooks/sale";
import { BUSINESS_TYPE, MERCHANT_STATUS } from "@/utils/enums";
import { PlusOutlined, SaveFilled } from "@ant-design/icons";
import { useMutation } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import {
  Button,
  Descriptions,
  DescriptionsProps,
  Divider,
  Input,
  InputNumber,
  message,
  Select,
  Typography,
  Upload,
} from "antd";
import { RcFile } from "antd/es/upload/interface";
import { FC, useCallback, useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useDebounceCallback } from "usehooks-ts";
import { get, omit } from "lodash";
import { useGetHsCodesQuery } from "@/hooks/setting";
import converts from "convert-units";
import { updateModel } from "@/services/sale/model/model.api";
import { dayjs } from "@/utils/dayjs";
import { useRecoilValue } from "recoil";
import { CurrentStoreState } from "@/services/store/store.state";
import { IProduct } from "@/services/sale/product/product.type";
import { updateProduct } from "@/services/sale/product/product.api";
import ErrorText from "@/components/helpers/ErrorText";
import convert from "convert-units";
import { UploadHeaders } from "@/utils/request";
import { Editor } from "@/components/helpers/Editor";

const routeApi = getRouteApi("/_authenticated/$slug/sales/products/$id/edit");

interface IUpdateProductGeneralInfoProps {
  data: IProduct;
}

const UpdateGeneralProductInfo: FC<IUpdateProductGeneralInfoProps> = ({
  data,
}) => {
  const store = useRecoilValue(CurrentStoreState);
  const navigate = routeApi.useNavigate();

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<Partial<IProduct>>();
  const [mainImage, setMainImage] = useState<Partial<RcFile>[]>([]);
  const [subImages, setSubImages] = useState<Partial<RcFile>[]>([]);

  const [searchCategory, setSearchCategory] = useState<string>(
    data?.category?.name as string
  );
  const debouncedSearchCategory = useDebounceCallback(setSearchCategory, 500);

  const { data: categories, isLoading: isLoadingCategories } =
    useGetCategoriesQuery(
      {
        search: searchCategory,
        storeId: store?.id,
        storeSlug: store?.slug,
        limit: 10,
      },
      {
        enabled: !!store?.id,
        refetchOnWindowFocus: false,
      }
    );

  const { data: productModels } = useGetModelsQuery(
    {
      storeId: store?.id,
      productId: data?.id,
      isDefault: store?.businessType === BUSINESS_TYPE.FULFILLMENT,
    },
    {
      refetchOnWindowFocus: false,
      enabled: store?.businessType === BUSINESS_TYPE.FULFILLMENT && !!data,
    }
  );

  const { data: hsCodes } = useGetHsCodesQuery({
    enabled: [BUSINESS_TYPE.FULFILLMENT, BUSINESS_TYPE.RETAIL].includes(
      store?.businessType
    ),
  });

  const descriptionItems: Partial<DescriptionsProps>["items"] = useMemo(() => {
    const initColumns: Partial<DescriptionsProps>["items"] = [
      {
        label: "Name",
        children: (
          <Controller
            name="name"
            control={control}
            rules={{
              validate: (e) => {
                if (!e) return "This field is required";

                return;
              },
            }}
            render={({ field }) => {
              return (
                <>
                  <Input
                    {...field}
                    placeholder="Product name"
                    variant="borderless"
                  />
                  {
                    <span className="text-red-500 text-xs">
                      {errors?.name?.message}
                    </span>
                  }
                </>
              );
            }}
          />
        ),
      },
      {
        label: "Status",
        children: (
          <Controller
            name="statusId"
            control={control}
            defaultValue={MERCHANT_STATUS.ACTIVE}
            rules={{
              validate: (e) => {
                if (!e) return "This field is required";

                return;
              },
            }}
            render={({ field }) => {
              return (
                <>
                  <Select
                    {...field}
                    className="w-full"
                    loading={isLoadingCategories}
                    placeholder="Select category"
                    variant="borderless"
                    options={[
                      {
                        label: (
                          <MerchantStatusTag
                            statusId={MERCHANT_STATUS.ACTIVE}
                          />
                        ),
                        value: MERCHANT_STATUS.ACTIVE,
                      },
                      {
                        label: (
                          <MerchantStatusTag
                            statusId={MERCHANT_STATUS.INACTIVE}
                          />
                        ),
                        value: MERCHANT_STATUS.INACTIVE,
                      },
                    ]}
                  />
                </>
              );
            }}
          />
        ),
      },
      {
        label: "Created at",
        children: dayjs(data?.createdAt).format("DD/MM/YYYY HH:mm:ss"),
      },
      {
        label: "Category",
        children: (
          <Controller
            name="category.id"
            control={control}
            render={({ field }) => {
              return (
                <>
                  <Select
                    {...field}
                    className="min-w-40"
                    variant="borderless"
                    loading={isLoadingCategories}
                    placeholder="Select category"
                    options={categories?.data?.map((category) => ({
                      label: category.name,
                      value: category.id,
                    }))}
                    allowClear
                    showSearch
                    onClear={() => {
                      field.onChange(null);
                      debouncedSearchCategory("");
                    }}
                    filterOption={false}
                    onSearch={(e) => debouncedSearchCategory(e)}
                  />
                </>
              );
            }}
          />
        ),
      },
    ];

    if (store?.businessType === BUSINESS_TYPE.RESTAURANT) {
      initColumns.push(
        {
          label: `Price (${store?.currency || "AUD"})`,
          children: (
            <Controller
              name="price"
              control={control}
              rules={{
                validate: (e) => {
                  if (!e) {
                    return "This field is required";
                  }
                },
              }}
              render={({ field }) => {
                return (
                  <>
                    <InputNumber
                      {...field}
                      min={0}
                      className="w-full"
                      suffix={`${store?.currency || "AUD"}`}
                      controls={false}
                      placeholder="Price of product"
                      variant="borderless"
                      status={errors?.price ? "error" : undefined}
                    />
                    <ErrorText message={errors?.price?.message} />
                  </>
                );
              }}
            />
          ),
        },
        {
          label: `Online price (${store?.currency || "AUD"})`,
          children: (
            <Controller
              name="onlinePrice"
              control={control}
              render={({ field }) => {
                return (
                  <>
                    <InputNumber
                      {...field}
                      min={0}
                      className="w-full"
                      suffix={`${store?.currency || "AUD"}`}
                      controls={false}
                      placeholder="Online price of product"
                      variant="borderless"
                    />
                  </>
                );
              }}
            />
          ),
        }
      );
    }

    if (
      [BUSINESS_TYPE.FULFILLMENT, BUSINESS_TYPE.RETAIL].includes(
        store?.businessType as BUSINESS_TYPE
      )
    ) {
      initColumns.push(
        {
          label: "HS Code",
          children: (
            <Controller
              name="hsCodeId"
              control={control}
              rules={{
                validate: (e) => {
                  if (store?.businessType === BUSINESS_TYPE.FULFILLMENT && !e)
                    return "This field is required";

                  return;
                },
              }}
              render={({ field }) => {
                return (
                  <>
                    <Select
                      {...field}
                      variant="borderless"
                      showSearch
                      options={
                        hsCodes?.map((e: any) => ({
                          label: `${e.name} (${e.hs_code})`,
                          value: e.id,
                          ...e,
                        })) || []
                      }
                      loading={isLoadingCategories}
                      className="w-full"
                      placeholder="HS Code"
                    />
                  </>
                );
              }}
            />
          ),
        },
        {
          label: "SKU",
          children: (
            <Controller
              control={control}
              name={`sku`}
              render={({ field }) => (
                <Input
                  {...field}
                  variant="borderless"
                  className="w-full"
                  placeholder="Enter sku"
                />
              )}
            />
          ),
        }
      );
    }

    if (store?.businessType === BUSINESS_TYPE.FULFILLMENT) {
      initColumns.push(
        {
          label: "Width (cm)",
          children: (
            <Controller
              name="width"
              control={control}
              render={({ field }) => {
                return (
                  <>
                    <InputNumber
                      controls={false}
                      {...field}
                      min={0}
                      suffix="cm"
                      className="w-full"
                      placeholder="Width"
                      variant="borderless"
                    />
                  </>
                );
              }}
            />
          ),
        },
        {
          label: "Length (kg)",
          children: (
            <Controller
              name="length"
              control={control}
              render={({ field }) => {
                return (
                  <>
                    <InputNumber
                      controls={false}
                      {...field}
                      min={0}
                      suffix="cm"
                      className="w-full"
                      placeholder="Length"
                      variant="borderless"
                    />
                  </>
                );
              }}
            />
          ),
        },
        {
          label: "Height (kg)",
          children: (
            <Controller
              name="height"
              control={control}
              render={({ field }) => {
                return (
                  <>
                    <InputNumber
                      controls={false}
                      {...field}
                      min={0}
                      suffix="cm"
                      className="w-full"
                      placeholder="Height"
                      variant="borderless"
                    />
                  </>
                );
              }}
            />
          ),
        },
        {
          label: "Weight (kg)",
          children: (
            <Controller
              name="weight"
              control={control}
              rules={{
                validate: (e) => {
                  if (store?.businessType === BUSINESS_TYPE.FULFILLMENT && !e)
                    return "This field is required";

                  return;
                },
              }}
              render={({ field }) => {
                return (
                  <>
                    <InputNumber
                      controls={false}
                      {...field}
                      min={0}
                      suffix="kg"
                      className="w-full"
                      placeholder="Weight"
                      variant="borderless"
                    />
                  </>
                );
              }}
            />
          ),
          span: 3,
        }
      );
    }

    // initColumns.push({
    //   label: "Description",
    //   children: (
    //     <Controller
    //       name="descriptions"
    //       control={control}
    //       render={({ field }) => {
    //         return (
    //           <>
    //             <Input.TextArea
    //               {...field}
    //               variant="borderless"
    //               placeholder="Description of product"
    //             />
    //           </>
    //         );
    //       }}
    //     />
    //   ),
    //   span: 3,
    // });

    return initColumns;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    data?.createdAt,
    errors?.name?.message,
    store,
    errors?.price,
    isLoadingCategories,
    categories?.data,
    debouncedSearchCategory,
    hsCodes,
  ]);

  const updateProductModelMutation = useMutation({
    mutationFn: updateModel,
  });

  const updateProductMutation = useMutation({
    mutationFn: updateProduct,
    onSuccess: (_, { data: product }) => {
      const defaultModel = productModels?.data?.find(
        (item: { isDefault: boolean }) => item?.isDefault
      );

      if (defaultModel) {
        updateProductModelMutation.mutate({
          id: defaultModel?.id,
          data: {
            isDefault: true,
            name: product?.name,
            weight: product?.weight,
            height: product?.height,
            length: product?.length,
            width: product?.width,
          },
          storeId: store?.id,
        });
      }

      message.success("Product updated successfully");
      navigate({
        to: `/${store?.slug}/sales/products/${data?.id}`,
      });
    },
    onError: (error: any) => {
      message.error(error?.response?.data?.message || "Update data failed");
    },
  });

  const onSubmit = useCallback(
    (values: Partial<IProduct>) => {
      values.image = get(mainImage as any, "[0].response") as any;
      values.images = subImages.map((img: any) => img.response);

      const hsCode = hsCodes?.find(
        (item: { id: string; hs_code: string }) => item?.id === values?.hsCodeId
      )?.hs_code;

      if (values.price) {
        values.price = values.price * 100;
      }

      if (values.onlinePrice) {
        values.onlinePrice = values.onlinePrice * 100;
      }

      if (values.weight) {
        values.weight = convert(values.weight).from("kg").to("g");
      }
      if (values.height) {
        values.height = convert(values.height).from("cm").to("mm");
      }

      if (values.length) {
        values.length = convert(values.length).from("cm").to("mm");
      }
      if (values.width) {
        values.width = convert(values.width).from("cm").to("mm");
      }
      if (!values?.category?.id) {
        values.categoryId = null;
        values.category = null;
      }

      const request = {
        ...values,
        hsCode,
      };

      updateProductMutation.mutate({
        id: data?.id,
        data: omit(request, ["id"]),
      });
    },
    [mainImage, subImages, hsCodes, updateProductMutation, data?.id]
  );

  useEffect(() => {
    if (!data) {
      return;
    }

    reset({
      ...data,
      price: +((data.price || 0) / 100).toFixed(2),
      onlinePrice: +((data.onlinePrice || 0) / 100).toFixed(2),
      weight: converts(data.weight || 0)
        .from("g")
        .to("kg"),
      height: converts(data.height).from("mm").to("cm"),
      length: converts(data.length).from("mm").to("cm"),
      width: converts(data.width).from("mm").to("cm"),
    });
    setMainImage(() =>
      [
        {
          response: data.image,
          url: data.image,
          uid: data.id,
        },
      ]?.filter((item) => !!item?.url)
    );
    setSubImages(
      data.images?.map((item: any) => ({
        response: item.url,
        url: item.url,
        uid: item.id,
      }))
    );
  }, [data, reset]);

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Descriptions bordered items={descriptionItems} layout="vertical" />

      <br />

      <Controller
        name="descriptions"
        control={control}
        render={({ field }) => {
          return (
            <Editor
              {...field}
              // bounds={field.value}
              placeholder="Description"
              modules={{
                toolbar: {
                  container: [
                    ["bold", "italic", "underline", "strike"], // toggled buttons

                    [{ header: 1 }, { header: 2 }], // custom button values
                    [
                      { list: "ordered" },
                      { list: "bullet" },
                      { list: "check" },
                    ],
                    [{ indent: "-1" }, { indent: "+1" }], // outdent/indent
                    [{ direction: "rtl" }], // text direction

                    [{ header: [1, 2, 3, 4, 5, 6, false] }],

                    [{ font: [] }],
                    [{ align: [] }],
                  ],
                },
              }}
            />
          );
        }}
      />
      <Divider />

      <div>
        <Typography.Text strong>Images</Typography.Text>
        <div className="grid gap-2">
          <Typography.Text>Main image</Typography.Text>
          <div>
            <Upload
              listType="picture-circle"
              className="avatar-uploader"
              headers={UploadHeaders}
              action={`${
                import.meta.env.VITE_MERCHANT_ADMIN_API_URL
              }/api/v1/files`}
              onChange={({ fileList }: { fileList: any[] }) => {
                setMainImage(fileList);
              }}
              onRemove={(file) => {
                setMainImage((prev) =>
                  prev?.filter((item) => item.uid !== file.uid)
                );
              }}
              fileList={mainImage as RcFile[]}
            >
              {mainImage?.length === 0 && (
                <div>
                  <PlusOutlined />
                  <div style={{ marginTop: 8 }}></div>
                </div>
              )}
            </Upload>
          </div>
        </div>

        <div className="grid gap-2 my-4">
          <Typography.Text>Sub images</Typography.Text>
          <div>
            <Upload
              listType="picture-circle"
              className="avatar-uploader"
              headers={UploadHeaders}
              action={`${
                import.meta.env.VITE_MERCHANT_ADMIN_API_URL
              }/api/v1/files`}
              onChange={({ fileList }: { fileList: any[] }) => {
                setSubImages(fileList);
              }}
              onRemove={(file) => {
                setSubImages((prev) =>
                  prev?.filter((item) => item.uid !== file.uid)
                );
              }}
              fileList={subImages as RcFile[]}
            >
              {(subImages || [])?.length >= 5 ? null : (
                <div>
                  <PlusOutlined />
                  <div style={{ marginTop: 8 }}></div>
                </div>
              )}
            </Upload>
          </div>
        </div>
      </div>
      <Divider />
      <div className="text-right my-2">
        <Button
          type="primary"
          htmlType="submit"
          icon={<SaveFilled />}
          loading={updateProductMutation.isPending}
        >
          Save
        </Button>
      </div>
    </form>
  );
};

export default UpdateGeneralProductInfo;
