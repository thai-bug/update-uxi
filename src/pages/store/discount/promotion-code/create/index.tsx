import ErrorText from "@/components/helpers/ErrorText";
import { useGetPromotionsListQuery } from "@/hooks/discount";
import { useGetSettingValueByKeyQuery } from "@/hooks/setting";
import { useGetStoreDetailQuery } from "@/hooks/store";
import { createPromotionCode } from "@/services/discount/promotion-code/promotion-code.api";
import { RoutesState } from "@/states/route.state";
import { dayjs } from "@/utils/dayjs";
import { SaveOutlined } from "@ant-design/icons";
import { useMutation } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import {
  Button,
  Card,
  DatePicker,
  Divider,
  InputNumber,
  message,
  Radio,
  Select,
  Typography,
} from "antd";
import { useCallback, useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useSetRecoilState } from "recoil";
import { useDebounceCallback } from "usehooks-ts";

const routeApi = getRouteApi(
  "/_authenticated/$slug/discount/promotion-codes/create"
);

const CreatePromotionCodePage = () => {
  const { slug } = routeApi.useParams();
  const queries: any = routeApi.useSearch();
  const navigate = routeApi.useNavigate();

  const setRoutePath = useSetRecoilState(RoutesState);

  const {
    control,
    formState: { errors },
    handleSubmit,
    watch,
    setValue,
  } = useForm();

  const watchedValues = watch();

  const [searchPromotion, setSearchPromotion] = useState(
    queries?.promotionCode || ""
  );
  const searchPromotionDebounceCallback = useDebounceCallback(
    setSearchPromotion,
    800
  );

  const { data: store } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
  });

  const { data: promotionsList } = useGetPromotionsListQuery(
    {
      search: searchPromotion,
      storeId: store?.id,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!store?.id,
    }
  );

  const { data: discountTypes } = useGetSettingValueByKeyQuery(
    "discount.promotion.promotionCodeTypes",
    {
      refetchOnWindowFocus: false,
    }
  );

  const createPromotionCodeMutation = useMutation({
    mutationKey: ["create-promotion-code"],
    mutationFn: createPromotionCode,
    onSuccess() {
      message.success("Create promotion code successfully");
      navigate({
        to: `/${store?.slug}/discount/promotion-codes`,
        replace: true,
      });
    },
    onError() {
      message.error("Create promotion code failed");
    },
  });

  const onSubmit = useCallback(
    (values: any) => {
      let discountValue = values?.discountValue;

      switch (values?.type) {
        case "FIXED_AMOUNT":
          discountValue = discountValue * 100;

          break;
      }

      createPromotionCodeMutation.mutate({
        payload: {
          ...values,
          discountValue,
          startedDate: values?.startedDate?.startOf("day").valueOf(),
          expiredDate: values?.expiredDate?.endOf("day").valueOf(),
        },
        options: {
          storeId: store?.id as string,
        },
      });
    },
    [createPromotionCodeMutation, store?.id]
  );

  useEffect(() => {
    setRoutePath([
      {
        path: `/${store?.slug}/discount/promotion-codes`,
        name: "Promotion codes",
      },
    ]);
  }, [setRoutePath, store]);

  return (
    <Card title="Create Promotion Code">
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-4 md:grid-cols-2 place-items-start">
          <div className="grid gap-1 w-full">
            <Typography.Text strong>Promotion</Typography.Text>
            <Controller
              control={control}
              name="promotionId"
              rules={{
                required: "This field is required",
              }}
              render={({ field }) => (
                <>
                  <Select
                    {...field}
                    placeholder="Select promotion"
                    showSearch
                    filterOption={false}
                    onSearch={searchPromotionDebounceCallback}
                    options={promotionsList?.data?.map((promotion: any) => ({
                      ...promotion,
                      label: promotion.name,
                      value: promotion.id,
                    }))}
                    allowClear
                    onChange={(value, options) => {
                      field.onChange(value);
                      setValue("promotionType", options?.type);
                      setValue("promotionCode", options?.code);
                      setValue(
                        "promotionStartedDate",
                        options?.startedDate
                          ? dayjs(options?.startedDate)
                          : null
                      );
                      setValue(
                        "promotionEndedDate",
                        options?.endedDate ? dayjs(options?.endedDate) : null
                      );
                      setValue(
                        "startedDate",
                        options?.startedDate
                          ? dayjs(options?.startedDate)
                          : null
                      );
                    }}
                    status={errors?.promotionId ? "error" : undefined}
                  />
                  <ErrorText
                    message={errors?.promotionId?.message?.toString()}
                  />
                </>
              )}
            />
          </div>

          <div className="grid gap-1 w-full col-start-1">
            <Typography.Text strong>Discount type</Typography.Text>
            <Controller
              control={control}
              name="type"
              rules={{
                required: "This field is required",
              }}
              render={({ field }) => (
                <>
                  <Select
                    {...field}
                    disabled={!watchedValues?.promotionId}
                    placeholder="Select discount type"
                    options={discountTypes
                      ?.filter((item: any) => {
                        return (
                          item?.enabled &&
                          item?.promotionTypes?.includes(
                            watchedValues?.promotionType
                          )
                        );
                      })
                      ?.map((item: any) => ({
                        ...item,
                        label: item.label,
                        value: item.value,
                      }))}
                    status={errors?.type ? "error" : undefined}
                  />
                  <ErrorText message={errors?.type?.message?.toString()} />
                </>
              )}
            />
          </div>

          <div className="grid gap-1 w-full ">
            <Typography.Text strong>Discount value</Typography.Text>
            <Controller
              control={control}
              name="discountValue"
              rules={{
                required: "This field is required",
              }}
              render={({ field }) => (
                <>
                  <InputNumber
                    {...field}
                    controls={false}
                    className="w-full"
                    min={0}
                    max={watchedValues?.type === "PERCENTAGE" && 100}
                    suffix={watchedValues?.type === "PERCENTAGE" && "%"}
                    placeholder="Enter discount value"
                    status={errors?.discountValue ? "error" : undefined}
                  />
                  <ErrorText
                    message={errors?.discountValue?.message?.toString()}
                  />
                </>
              )}
            />
          </div>

          <div className="grid gap-1 w-full ">
            <Typography.Text strong>Min purchase requirements</Typography.Text>
            <Controller
              control={control}
              name="minRequirementType"
              rules={{
                required: "This field is required",
              }}
              defaultValue={"NO_REQUIREMENTS"}
              render={({ field }) => (
                <>
                  <Radio.Group
                    className="flex flex-col gap-1 w-full"
                    {...field}
                    options={[
                      {
                        value: "NO_REQUIREMENTS",
                        label: "No minimum requirements",
                      },
                      {
                        value: "MIN_PURCHASE",
                        label: (
                          <div className="grid gap-1">
                            <Typography.Text>
                              Minimum purchase amount
                            </Typography.Text>
                            {field.value === "MIN_PURCHASE" && (
                              <Controller
                                control={control}
                                name="minRequirementValue"
                                rules={{
                                  required: "This field is required",
                                }}
                                render={({
                                  field: minRequirementValueField,
                                }) => (
                                  <>
                                    <InputNumber
                                      {...minRequirementValueField}
                                      size="middle"
                                      controls={false}
                                      className="w-full"
                                      min={0}
                                      placeholder="Enter minimum purchase amount"
                                      status={
                                        errors?.minRequirementValue
                                          ? "error"
                                          : undefined
                                      }
                                    />
                                    <ErrorText
                                      message={errors?.minRequirementValue?.message?.toString()}
                                    />
                                  </>
                                )}
                              />
                            )}
                          </div>
                        ),
                      },
                    ]}
                  />
                  <ErrorText
                    message={errors?.promotionId?.message?.toString()}
                  />
                </>
              )}
            />
          </div>

          <div className="grid gap-1 w-full ">
            <Typography.Text strong>Usage limit</Typography.Text>
            <Controller
              control={control}
              name="usageLimitType"
              rules={{
                required: "This field is required",
              }}
              defaultValue={"NO_LIMIT"}
              render={({ field }) => (
                <>
                  <Radio.Group
                    className="flex flex-col gap-1 w-full"
                    {...field}
                    options={[
                      {
                        value: "NO_LIMIT",
                        label: "No minimum requirements",
                      },
                      {
                        value: "LIMITED",
                        label: (
                          <div className="grid gap-1">
                            <Typography.Text>Usage limit</Typography.Text>
                            {field.value === "LIMITED" && (
                              <Controller
                                control={control}
                                name="usageLimit"
                                rules={{
                                  required: "This field is required",
                                }}
                                render={({ field: usageLimitField }) => (
                                  <>
                                    <InputNumber
                                      {...usageLimitField}
                                      size="middle"
                                      controls={false}
                                      className="w-full"
                                      min={1}
                                      placeholder="Enter usage limit"
                                      status={
                                        errors?.usageLimit ? "error" : undefined
                                      }
                                    />
                                    <ErrorText
                                      message={errors?.usageLimit?.message?.toString()}
                                    />
                                  </>
                                )}
                              />
                            )}
                          </div>
                        ),
                      },
                    ]}
                    onChange={(e) => {
                      field.onChange(e);
                      if (e.target.value === "NO_LIMIT") {
                        setValue("usageLimit", null);
                      }
                    }}
                  />
                  <ErrorText
                    message={errors?.promotionId?.message?.toString()}
                  />
                </>
              )}
            />
          </div>

          <div className="grid gap-1 w-full col-start-1">
            <Typography.Text strong>Started date</Typography.Text>
            <Controller
              control={control}
              name="startedDate"
              rules={{
                required: "This field is required",
              }}
              render={({ field }) => (
                <>
                  <DatePicker
                    {...field}
                    disabled={watchedValues?.promotionStartedDate}
                    placeholder="Select started date"
                    format={"DD/MM/YYYY"}
                    disabledDate={(date) => date?.isBefore(new Date())}
                    status={errors.startedDate && "error"}
                  />
                  <ErrorText
                    message={errors?.promotionId?.message?.toString()}
                  />
                </>
              )}
            />
          </div>

          <div className="grid gap-1 w-full">
            <Typography.Text strong>Ended date</Typography.Text>
            <Controller
              control={control}
              name="endedDate"
              render={({ field }) => (
                <>
                  <DatePicker
                    {...field}
                    placeholder="Select ended date"
                    format={"DD/MM/YYYY"}
                    disabledDate={(date) =>
                      date?.isBefore(watchedValues?.startedDate)
                    }
                  />
                </>
              )}
            />
          </div>
        </div>

        <Divider />

        <div className="flex justify-end">
          <Button
            icon={<SaveOutlined />}
            htmlType="submit"
            loading={createPromotionCodeMutation.isPending}
          >
            Create
          </Button>
        </div>
      </form>
    </Card>
  );
};

export default CreatePromotionCodePage;
