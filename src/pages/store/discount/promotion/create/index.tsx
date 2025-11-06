import ErrorText from "@/components/helpers/ErrorText";
import { useGetSettingValueByKeyQuery } from "@/hooks/setting";
import { useGetStoreDetailQuery } from "@/hooks/store";
import { createPromotion } from "@/services/discount/promotion/promotion.api";
import { RoutesState } from "@/states/route.state";
import { SaveOutlined } from "@ant-design/icons";
import { useMutation } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import {
  Button,
  Card,
  DatePicker,
  Divider,
  Input,
  InputNumber,
  message,
  Radio,
  Select,
  Typography,
} from "antd";
import { round } from "lodash";
import { useCallback, useEffect, useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import { useSetRecoilState } from "recoil";

const routeApi = getRouteApi(
  "/_authenticated/$slug/discount/promotions/create"
);

const CreatePromotionPage = () => {
  const { slug } = routeApi.useParams();
  const navigate = routeApi.useNavigate();
  const setRoutePaths = useSetRecoilState(RoutesState);

  const {
    control,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm();

  const watchedValues = watch();

  const { data: store } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
    enabled: !!slug,
  });

  const { data: promotionTypes } = useGetSettingValueByKeyQuery(
    "discount.promotion.promotionTypes",
    {
      refetchOnWindowFocus: false,
    }
  );

  const { data: discountTypes } = useGetSettingValueByKeyQuery(
    "discount.promotion.discountTypes",
    {
      refetchOnWindowFocus: false,
    }
  );

  const createPromotionMutation = useMutation({
    mutationKey: ["create-promotion"],
    mutationFn: createPromotion,
    onSuccess() {
      message.success("Create promotion successfully");
      navigate({
        to: `/${store?.slug}/discount/promotions`,
        replace: true,
      });
    },
    onError() {
      message.error("Create promotion failed");
    },
  });

  const availablePromotionTypes = useMemo(() => {
    return promotionTypes?.filter((item: any) => item?.enabled);
  }, [promotionTypes]);

  const onSubmit = useCallback(
    (values: any) => {
      const payload = {
        ...values,
        startedDate: values.startedDate?.startOf("day")?.valueOf(),
        expiredDate: values.expiredDate?.endOf("day")?.valueOf(),
      };

      if (payload?.discountType === "FIXED_AMOUNT") {
        payload.discountValue = round(payload.discountValue * 100, 0);
      }

      createPromotionMutation.mutate({
        payload: payload,
        options: {
          storeId: store?.id,
        },
      });
    },
    [createPromotionMutation, store?.id]
  );

  useEffect(() => {
    setRoutePaths([
      {
        path: `/${store?.slug}/discount/promotions`,
        name: "Promotions",
      },
      { name: "Create" },
    ]);
  }, [setRoutePaths, store?.slug]);

  return (
    <Card title="Create promotion">
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-4 md:grid-cols-2 place-items-start">
          <div className="grid gap-1 w-full">
            <Typography.Text strong>Promotion type</Typography.Text>
            <Controller
              control={control}
              name="type"
              rules={{ required: "This field is required" }}
              render={({ field }) => (
                <>
                  <Select
                    {...field}
                    placeholder="Select promotion type"
                    options={availablePromotionTypes?.map((item: any) => ({
                      value: item.value,
                      label: item.label,
                    }))}
                    status={errors.type && "error"}
                  />
                  <ErrorText message={errors.type?.message?.toString()} />
                </>
              )}
            />
          </div>

          <div className="grid gap-1 w-full ">
            <Typography.Text strong>Name</Typography.Text>
            <Controller
              control={control}
              name="name"
              rules={{ required: "This field is required" }}
              render={({ field }) => (
                <>
                  <Input
                    {...field}
                    placeholder="Name of promotion"
                    status={errors.name && "error"}
                  />
                  <ErrorText message={errors.name?.message?.toString()} />
                </>
              )}
            />
          </div>

          <div className="grid gap-1 w-full col-start-1">
            <Typography.Text strong>Discount type</Typography.Text>
            <Controller
              control={control}
              name="discountType"
              rules={{
                required: "This field is required",
              }}
              render={({ field }) => (
                <>
                  <Select
                    {...field}
                    // disabled={!watchedValues?.promotionId}
                    placeholder="Select discount type"
                    options={discountTypes
                      ?.filter((item: any) => {
                        return item?.enabled;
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

          <div className="grid gap-1 w-full col-start-1 ">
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
                        label: "No usage limit",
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

          {/* <div className="grid gap-1 w-full">
            <Typography.Text strong>Length</Typography.Text>
            <Controller
              control={control}
              name="length"
              rules={{ required: "This field is required" }}
              render={({ field }) => (
                <>
                  <InputNumber
                    {...field}
                    className="w-full"
                    controls={false}
                    placeholder="Length of promotion code"
                    min={5}
                    max={20}
                    status={errors.type && "error"}
                  />
                  <ErrorText message={errors.type?.message?.toString()} />
                </>
              )}
            />
          </div> */}
          {/* 
          <div className="grid gap-1 w-full col-start-1">
            <Typography.Text strong>Prefix</Typography.Text>
            <Controller
              control={control}
              name="prefix"
              render={({ field }) => (
                <>
                  <Input {...field} placeholder="Prefix of promotion code" />
                </>
              )}
            />
          </div> */}
          {/* 
          <div className="grid gap-1 w-full">
            <Typography.Text strong>Suffix</Typography.Text>
            <Controller
              control={control}
              name="suffix"
              render={({ field }) => (
                <>
                  <Input {...field} placeholder="Suffix of promotion code" />
                </>
              )}
            />
          </div> */}

          <div className="grid gap-1 w-full">
            <Typography.Text strong>Started date (DD/MM/YYYY)</Typography.Text>
            <Controller
              control={control}
              name="startedDate"
              rules={{ required: "This field is required" }}
              render={({ field }) => (
                <>
                  <DatePicker
                    {...field}
                    placeholder="Select started date"
                    format={"DD/MM/YYYY"}
                    disabledDate={(date) => date?.isBefore(new Date())}
                    status={errors.startedDate && "error"}
                  />
                  <ErrorText
                    message={errors.startedDate?.message?.toString()}
                  />
                </>
              )}
            />
          </div>

          <div className="grid gap-1 w-full">
            <Typography.Text strong>Ended date (DD/MM/YYYY)</Typography.Text>
            <Controller
              control={control}
              name="endedDate"
              render={({ field }) => (
                <>
                  <DatePicker
                    {...field}
                    className="w-full"
                    placeholder="Select ended date"
                    format={"DD/MM/YYYY"}
                    disabledDate={(date) => date?.isBefore(new Date())}
                  />
                </>
              )}
            />
          </div>

          <div className="grid gap-1 col-span-2 w-full">
            <Typography.Text strong>Description</Typography.Text>
            <Controller
              control={control}
              name="description"
              render={({ field }) => (
                <>
                  <Input.TextArea
                    {...field}
                    placeholder="Description of promotion"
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
            loading={createPromotionMutation.isPending}
          >
            Create
          </Button>
        </div>
      </form>
    </Card>
  );
};

export default CreatePromotionPage;
