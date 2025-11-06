import { Editor } from "@/components/helpers/Editor";
import ErrorText from "@/components/helpers/ErrorText";
import MerchantStatusTag from "@/components/helpers/MerchantStatusTag";
import { useGetAttributesQuery, useGetCategoriesQuery } from "@/hooks/sale";
import { useGetHsCodesQuery } from "@/hooks/setting";
import { createProduct } from "@/services/sale/product/product.api";
import { IProduct } from "@/services/sale/product/product.type";
import { CurrentStoreState } from "@/services/store/store.state";
import { dayjs } from "@/utils/dayjs";
import { BUSINESS_TYPE, MERCHANT_STATUS } from "@/utils/enums";
import { UploadHeaders } from "@/utils/request";
import { CloseOutlined, PlusOutlined, SaveOutlined } from "@ant-design/icons";
import { useMutation } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import {
  Button,
  Card,
  Descriptions,
  DescriptionsProps,
  Divider,
  Empty,
  Input,
  InputNumber,
  message,
  Select,
  Spin,
  Typography,
  Upload,
} from "antd";
import { RcFile } from "antd/es/upload";
import convert from "convert-units";
import { get, sampleSize } from "lodash";
import React, { useCallback, useMemo, useState } from "react";
import { Controller, FormProvider, useForm } from "react-hook-form";
import { useRecoilValue } from "recoil";
import { useDebounceCallback } from "usehooks-ts";
import ProductOptionsListForm from "./ProductOptionsListForm";
import { createAttribute } from "@/services/sale/attribute/attribute.api";
import CreateVariantModal from "../../../components/CreateVariantModal";
import SelectVariant from "./SelectVariant";

const routeApi = getRouteApi("/_authenticated/$slug/sales/products/create");

const CreateProductGeneralInfo = () => {
  const store = useRecoilValue(CurrentStoreState);
  const navigate = routeApi.useNavigate();

  const methods = useForm<Partial<IProduct>>();

  const {
    control,
    formState: { errors },
    handleSubmit,
  } = methods;

  const [mainImage, setMainImage] = useState<Partial<RcFile>[]>([]);
  const [subImages, setSubImages] = useState<Partial<RcFile>[]>([]);
  const [selectedAttributes, setSelectedAttributes] = useState<any[]>([]);

  const [searchCategory, setSearchCategory] = useState<string>("");
  const debouncedSearchCategory = useDebounceCallback(setSearchCategory, 500);

  const [searchAttribute, setSearchAttribute] = useState<string>("");
  const debouncedSearchAttribute = useDebounceCallback(setSearchAttribute, 500);

  const [
    selectedAttributeToCreateVariant,
    setSelectedAttributeToCreateVariant,
  ] = useState<any>(null);
  const [openCreateVariantModal, setOpenCreateVariantModal] =
    useState<boolean>(false);

  const { data: categories, isLoading: isLoadingCategories } =
    useGetCategoriesQuery(
      {
        search: searchCategory,
        storeId: store?.id,
        storeSlug: store?.slug,
        limit: 10,
      },
      {
        enabled:
          !!store?.id &&
          [
            BUSINESS_TYPE.GROCERY,
            BUSINESS_TYPE.FULFILLMENT,
            BUSINESS_TYPE.RESTAURANT,
            BUSINESS_TYPE.RETAIL,
          ].includes(store?.businessType),
        refetchOnWindowFocus: false,
      }
    );

  const {
    data: attributes,
    isLoading: isLoadingAttributes,
    refetch: refetchAttributes,
  } = useGetAttributesQuery(
    {
      storeId: store?.id,
      isGettingVariants: true,
      search: searchAttribute,
    },
    {
      enabled:
        !!store?.id &&
        [
          BUSINESS_TYPE.GROCERY,
          BUSINESS_TYPE.FULFILLMENT,
          BUSINESS_TYPE.RESTAURANT,
          BUSINESS_TYPE.RETAIL,
        ].includes(store?.businessType),
      refetchOnWindowFocus: false,
    }
  );

  const { data: hsCodes } = useGetHsCodesQuery({
    enabled: [
      BUSINESS_TYPE.FULFILLMENT,
      BUSINESS_TYPE.RETAIL,
      BUSINESS_TYPE.GROCERY,
    ].includes(store?.businessType),
  });

  const createAttributeMutation = useMutation({
    mutationFn: createAttribute,
    onSuccess: () => {
      refetchAttributes();
    },
  });

  const createProductMutation = useMutation({
    mutationFn: createProduct,
    onSuccess(data: IProduct) {
      message.success("Create product successfully");

      navigate({
        to: `/${store?.slug}/sales/products/${data?.id}`,
      });
    },
    onError(error: any) {
      message.error(error?.response?.data?.message || "Create product failed");
    },
  });

  const onSubmit = useCallback(
    (values: Partial<IProduct>) => {
      const hsCode = hsCodes?.find(
        (item: { id: string; hs_code: string }) => item?.id === values?.hsCodeId
      )?.hs_code;

      values.image = get(mainImage as any, "[0].response") as any;
      values.images = subImages?.map((img: any) => img.response);

      if (values.onlinePrice) {
        values.onlinePrice = values.onlinePrice * 100;
      }
      if (values.price) {
        values.price = values.price * 100;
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

      switch (store?.businessType) {
        case BUSINESS_TYPE.FULFILLMENT: {
          values.defaultModel = {
            name: values?.name,
            storeId: store?.id,
            isDefault: true,
            weight: values?.weight,
          };
          break;
        }

        case BUSINESS_TYPE.GROCERY:
        case BUSINESS_TYPE.RETAIL: {
          // const defaultModel = get(values, "defaultModel", null);

          if (values?.models?.length) {
            values.models = values?.models.map((item: any) => {
              return {
                ...item,
                price: item.price * 100,
                sku:
                  item.sku ||
                  sampleSize("ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789", 15).join(
                    ""
                  ),
                weight: convert(item.weight || 0)
                  .from("kg")
                  .to("g"),
              };
            });
          }
          // if (!defaultModel) {
          //   return;
          // }

          // defaultModel.weight = convert(defaultModel.weight).from("kg").to("g");

          // defaultModel.onlinePrice =
          //   get(defaultModel, "onlinePrice", defaultModel.price || 0) * 100;
          // defaultModel.price = defaultModel.price * 100;

          // if (defaultModel?.configs?.length) {
          //   defaultModel.configs = defaultModel.configs.map((item: any) => {
          //     return {
          //       ...item,
          //       storeId: store?.id,
          //     };
          //   });
          // }

          // values.defaultModel = defaultModel;

          break;
        }
      }

      const request = {
        ...values,
        hsCode,
        storeId: store?.id,
        descriptions: values.descriptions,
      };

      createProductMutation.mutate(request);
    },
    [
      createProductMutation,
      hsCodes,
      mainImage,
      store?.businessType,
      store?.id,
      subImages,
    ]
  );

  const productDescriptionItems: Partial<DescriptionsProps>["items"] =
    useMemo(() => {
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
              render={({ field, fieldState: { error } }) => {
                return (
                  <>
                    <Input
                      {...field}
                      placeholder="Product name"
                      variant="borderless"
                    />
                    <ErrorText>{error?.message}</ErrorText>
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
          children: dayjs().format("DD/MM/YYYY HH:mm:ss"),
        },
      ];

      // if (
      //   [BUSINESS_TYPE.FULFILLMENT, BUSINESS_TYPE.RESTAURANT].includes(
      //     store?.businessType
      //   )
      // ) {
      initColumns.push({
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
                    filterOption={false}
                    onSearch={(e) => debouncedSearchCategory(e)}
                  />
                </>
              );
            }}
          />
        ),
      });
      // }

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
                        suffix={store?.currency || "AUD"}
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
                        suffix={store?.currency || "AUD"}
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
        [
          BUSINESS_TYPE.FULFILLMENT,
          BUSINESS_TYPE.RETAIL,
          BUSINESS_TYPE.GROCERY,
        ].includes(store?.businessType)
      ) {
        initColumns.push({
          label: "HS Code",
          children: (
            <Controller
              name="hsCodeId"
              control={control}
              rules={{
                validate: (e) => {
                  if (!e) return "This field is required";

                  return;
                },
              }}
              render={({ field, fieldState: { error } }) => {
                return (
                  <>
                    <Select
                      {...field}
                      variant="borderless"
                      showSearch
                      loading={isLoadingCategories}
                      className="w-full"
                      placeholder="HS Code"
                      options={
                        hsCodes?.map((e: any) => ({
                          label: `${e.name} (${e.hs_code})`,
                          value: e.id,
                          ...e,
                        })) || []
                      }
                      status={error && "error"}
                    />
                    <ErrorText message={error?.message} />
                  </>
                );
              }}
            />
          ),
        });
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
            label: "Length (cm)",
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
            label: "Height (cm)",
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
    }, [
      categories?.data,
      control,
      debouncedSearchCategory,
      errors?.price,
      hsCodes,
      isLoadingCategories,
      store?.businessType,
      store?.currency,
    ]);

  // const defaultModelDescriptionItems: Partial<DescriptionsProps>["items"] =
  //   useMemo(() => {
  //     return [
  //       {
  //         label: "Model name",
  //         children: (
  //           <Controller
  //             name="defaultModel.name"
  //             control={control}
  //             rules={{
  //               validate: (e) => {
  //                 if (!e) return "This field is required";

  //                 return;
  //               },
  //             }}
  //             render={({ field, fieldState: { error } }) => {
  //               return (
  //                 <>
  //                   <Input
  //                     {...field}
  //                     placeholder="Model name"
  //                     variant="borderless"
  //                   />

  //                   <ErrorText message={error?.message} />
  //                 </>
  //               );
  //             }}
  //           />
  //         ),
  //       },
  //       {
  //         label: "Price",
  //         children: (
  //           <Controller
  //             name="defaultModel.price"
  //             control={control}
  //             rules={{
  //               validate: (e) => {
  //                 if (!e) return "This field is required";

  //                 return;
  //               },
  //             }}
  //             render={({ field, fieldState: { error } }) => {
  //               return (
  //                 <>
  //                   <InputNumber
  //                     {...field}
  //                     className="w-full"
  //                     controls={false}
  //                     placeholder="Model price"
  //                     variant="borderless"
  //                     suffix={store?.setting?.currency || "AUD"}
  //                   />
  //                   <ErrorText message={error?.message} />
  //                 </>
  //               );
  //             }}
  //           />
  //         ),
  //       },
  //       {
  //         label: "SKU",
  //         children: (
  //           <Controller
  //             control={control}
  //             name={`sku`}
  //             render={({ field, fieldState: { error } }) => (
  //               <>
  //                 <Input
  //                   {...field}
  //                   variant="borderless"
  //                   className="w-full"
  //                   placeholder="Enter sku"
  //                 />
  //                 <ErrorText message={error?.message} />
  //               </>
  //             )}
  //           />
  //         ),
  //       },
  //       {
  //         label: "Weight (kg)",
  //         children: (
  //           <Controller
  //             name="defaultModel.weight"
  //             control={control}
  //             rules={{
  //               validate: (e) => {
  //                 if (
  //                   [
  //                     BUSINESS_TYPE.FULFILLMENT,
  //                     BUSINESS_TYPE.RETAIL,
  //                     BUSINESS_TYPE.GROCERY,
  //                   ].includes(store?.businessType) &&
  //                   !e
  //                 )
  //                   return "This field is required";

  //                 return;
  //               },
  //             }}
  //             render={({ field, fieldState: { error } }) => {
  //               return (
  //                 <>
  //                   <InputNumber
  //                     controls={false}
  //                     {...field}
  //                     min={0}
  //                     suffix="kg"
  //                     className="w-full"
  //                     placeholder="Weight"
  //                     variant="borderless"
  //                   />
  //                   <ErrorText message={error?.message} />
  //                 </>
  //               );
  //             }}
  //           />
  //         ),
  //       },
  //       {
  //         label: "Width (cm)",
  //         children: (
  //           <Controller
  //             name="defaultModel.width"
  //             control={control}
  //             rules={{
  //               validate: (e) => {
  //                 if (
  //                   [
  //                     BUSINESS_TYPE.FULFILLMENT,
  //                     BUSINESS_TYPE.RETAIL,
  //                     BUSINESS_TYPE.GROCERY,
  //                   ].includes(store?.businessType) &&
  //                   !e
  //                 )
  //                   return "This field is required";

  //                 return;
  //               },
  //             }}
  //             render={({ field, fieldState: { error } }) => {
  //               return (
  //                 <>
  //                   <InputNumber
  //                     controls={false}
  //                     {...field}
  //                     min={0}
  //                     suffix="cm"
  //                     className="w-full"
  //                     placeholder="Width"
  //                     variant="borderless"
  //                   />
  //                   <ErrorText message={error?.message} />
  //                 </>
  //               );
  //             }}
  //           />
  //         ),
  //       },
  //       {
  //         label: "Length (cm)",
  //         children: (
  //           <Controller
  //             name="defaultModel.length"
  //             control={control}
  //             rules={{
  //               validate: (e) => {
  //                 if (
  //                   [
  //                     BUSINESS_TYPE.FULFILLMENT,
  //                     BUSINESS_TYPE.RETAIL,
  //                     BUSINESS_TYPE.GROCERY,
  //                   ].includes(store?.businessType) &&
  //                   !e
  //                 )
  //                   return "This field is required";

  //                 return;
  //               },
  //             }}
  //             render={({ field, fieldState: { error } }) => {
  //               return (
  //                 <>
  //                   <InputNumber
  //                     controls={false}
  //                     {...field}
  //                     min={0}
  //                     suffix="cm"
  //                     className="w-full"
  //                     placeholder="Length"
  //                     variant="borderless"
  //                   />

  //                   <ErrorText message={error?.message} />
  //                 </>
  //               );
  //             }}
  //           />
  //         ),
  //       },
  //       {
  //         label: "Height (cm)",
  //         children: (
  //           <Controller
  //             name="defaultModel.height"
  //             control={control}
  //             rules={{
  //               validate: (e) => {
  //                 if (
  //                   [
  //                     BUSINESS_TYPE.FULFILLMENT,
  //                     BUSINESS_TYPE.RETAIL,
  //                     BUSINESS_TYPE.GROCERY,
  //                   ].includes(store?.businessType) &&
  //                   !e
  //                 )
  //                   return "This field is required";

  //                 return;
  //               },
  //             }}
  //             render={({ field, fieldState: { error } }) => {
  //               return (
  //                 <>
  //                   <InputNumber
  //                     controls={false}
  //                     {...field}
  //                     min={0}
  //                     suffix="cm"
  //                     className="w-full"
  //                     placeholder="Height"
  //                     variant="borderless"
  //                   />
  //                   <ErrorText message={error?.message} />
  //                 </>
  //               );
  //             }}
  //           />
  //         ),
  //       },
  //     ];
  //   }, [control, store?.businessType, store?.setting?.currency]);

  return (
    <>
      <FormProvider {...methods}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Descriptions
            bordered
            items={productDescriptionItems}
            layout="vertical"
            className="rounded-t"
          />
          <br />

          <Controller
            name="descriptions"
            control={control}
            render={({ field }) => {
              return (
                <Editor
                  {...field}
                  value={field.value}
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
                  accept="image/*"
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

          {[BUSINESS_TYPE.RETAIL, BUSINESS_TYPE.GROCERY].includes(
            store?.businessType
          ) && (
            <>
              <Controller
                control={control}
                name="attributes"
                rules={{
                  validate: (e) => {
                    if (!e || !e.length) {
                      return "This field is required";
                    }
                  },
                }}
                render={({ field, fieldState: { error } }) => {
                  return (
                    <>
                      <Select
                        {...field}
                        showSearch
                        filterOption={false}
                        mode="multiple"
                        onChange={(e, attributes: any) => {
                          const existedAttributes = selectedAttributes?.map(
                            (item) => item?.id
                          );

                          const newAttributes = attributes?.filter(
                            (item: any) =>
                              !existedAttributes?.includes(item?.id)
                          );

                          if (newAttributes?.length) {
                            setSelectedAttributes((prev) => [
                              ...prev,
                              ...newAttributes,
                            ]);
                          }

                          field.onChange(e);
                        }}
                        onSearch={debouncedSearchAttribute}
                        maxCount={3}
                        allowClear
                        style={{ width: "100%" }}
                        placeholder="Please select attributes"
                        options={attributes?.data?.map((item) => ({
                          ...item,
                          key: item.id,
                          label: item.name,
                          value: item.id,
                        }))}
                        notFoundContent={
                          isLoadingAttributes ? (
                            <Spin />
                          ) : (
                            <>
                              <Empty
                                image={Empty.PRESENTED_IMAGE_SIMPLE}
                                description="No data"
                              />
                              <div className="flex justify-center">
                                <Button
                                  loading={createAttributeMutation.isPending}
                                  disabled={!searchAttribute}
                                  onClick={() => {
                                    createAttributeMutation.mutate({
                                      storeId: store?.id,
                                      name: searchAttribute,
                                    });
                                    // setOpenCreateAttribute(true);
                                  }}
                                >
                                  Create attribute
                                </Button>
                              </div>
                            </>
                          )
                        }
                        status={error && "error"}
                      />
                      <ErrorText message={error?.message} />
                    </>
                  );
                }}
              />

              {selectedAttributes?.map((attribute) => {
                return (
                  <Card
                    className="my-2"
                    key={attribute.id}
                    title={attribute.name}
                    style={{ width: "100%" }}
                    extra={
                      <CloseOutlined
                        onClick={() => {
                          setSelectedAttributes(
                            selectedAttributes?.filter(
                              (item) => item.id !== attribute.id
                            )
                          );
                        }}
                      />
                    }
                  >
                    <SelectVariant
                      attributeId={attribute.id}
                      onChange={(selectedVariantsValue) => {
                        setSelectedAttributes((prev) =>
                          prev?.map((item) => {
                            if (item.id === attribute.id) {
                              return {
                                ...item,
                                selectedVariants: selectedVariantsValue?.map(
                                  (variant: any) => ({
                                    ...variant,
                                    value: variant.label,
                                    label: variant.value,
                                  })
                                ),
                              };
                            }
                            return item;
                          })
                        );
                      }}
                    />
                    {/* {attribute?.variants?.map((variant: IVariant) => (
                      <Tag key={variant.id}>{variant.value}</Tag>
                    ))} */}

                    {/* <Button
                      size="small"
                      onClick={() => {
                        setOpenCreateVariantModal(true);
                        setSelectedAttributeToCreateVariant(attribute);
                      }}
                    >
                      Add variant
                    </Button> */}
                  </Card>
                );
              })}

              <div className="my-2">
                <Typography.Text strong>Product Options</Typography.Text>
                <br />
                <ProductOptionsListForm
                  selectedAttributes={selectedAttributes}
                />
              </div>
              {/* <Typography.Text className="text-xs text-gray-400">
                Product model will be created if not exist
              </Typography.Text>
              <br /> */}
              {/* <Descriptions
                bordered
                items={defaultModelDescriptionItems}
                layout="vertical"
              /> */}
              {/* {[BUSINESS_TYPE.RETAIL, BUSINESS_TYPE.GROCERY].includes(
                store?.businessType
              ) && (
                <>
                  <Divider />
                  <Typography.Text strong>
                    Variants of default model
                  </Typography.Text>
                  <VariantsListForm name="defaultModel.configs" />
                </>
              )} */}

              <Divider />
            </>
          )}

          <div className="text-right my-2">
            <Button
              htmlType="submit"
              icon={<SaveOutlined />}
              loading={createProductMutation.isPending}
            >
              Save
            </Button>
          </div>
        </form>
      </FormProvider>

      <CreateVariantModal
        open={openCreateVariantModal}
        attribute={selectedAttributeToCreateVariant}
        onClose={() => {
          setOpenCreateVariantModal(false);
          setSelectedAttributeToCreateVariant(null);
        }}
        onSuccess={(values) => {
          setSelectedAttributes(
            selectedAttributes?.map((item) => {
              if (item.id === values.attributeId) {
                return {
                  ...item,
                  variants: [...item.variants, values],
                };
              }
              return item;
            })
          );
          setOpenCreateVariantModal(false);
          setSelectedAttributeToCreateVariant(null);
        }}
      />
    </>
  );
};

export default CreateProductGeneralInfo;
