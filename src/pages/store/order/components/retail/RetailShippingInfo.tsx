import ErrorText from "@/components/helpers/ErrorText";
import {
  useGetShippingFeesQuery,
  useGetShippingRatesQuery,
} from "@/hooks/shipping";
import { SHIPPING_PROVIDER } from "@/services/shipping/shipping.enum";
import { CurrentStoreState } from "@/services/store/store.state";
import { convertNumber } from "@/utils/number";
import { convertNumberWithCommas } from "@/utils/string";
import { Avatar, Card, Select, Typography } from "antd";
import convert from "convert-units";
import { every, get, max, round } from "lodash";
import { useEffect, useMemo, useState } from "react";
import { Controller, useFormContext } from "react-hook-form";
import { useRecoilValue } from "recoil";
import { useDebounceCallback } from "usehooks-ts";

const RetailShippingInfo = () => {
  const store = useRecoilValue(CurrentStoreState);

  const {
    control,
    formState: { errors },
    watch,
  } = useFormContext();

  const watchedValues = watch();

  const [shippingRateQueries, setShippingRateQueries] = useState({});
  const shippingRateQueriesDebounce = useDebounceCallback(
    setShippingRateQueries,
    800
  );

  const [searchShippingRate, setSearchShippingRate] = useState<any>();
  const searchShippingRateDebounce = useDebounceCallback(
    setSearchShippingRate,
    500
  );

  const { data: shippingRates } = useGetShippingRatesQuery(
    {
      ...shippingRateQueries,
      storeId: store?.id,
      shippingZone: watchedValues?.shippingZone?.id,
      search: searchShippingRate,
      isGettingShippingZone: true,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!store?.id,
    }
  );

  // const { data: shippingCouriers } = useGetShippingCouriersQuery(
  //   {
  //     country: watchedValues.country,
  //   },
  //   {
  //     refetchOnWindowFocus: false,
  //     enabled: !!watchedValues.country,
  //   }
  // );

  const { data: shippingQuoteFees } = useGetShippingFeesQuery(
    {
      payload: {
        origin: {
          address: watchedValues?.buyer?.address,
          state: watchedValues?.buyer?.state,
          suburb: watchedValues?.buyer?.suburb,
          postalCode: watchedValues?.buyer?.postalCode,
          country: shippingRates?.data?.find(
            (item) => item.code === watchedValues?.shippingRateCode
          )?.shippingZone?.country,
        },
        shippingRateCode: watchedValues?.shippingRateCode,
        pickupSlotId: watchedValues?.pickupSlotId,
        // courierServiceIds: [watchedValues?.shippingCourierId],
        packages: watchedValues?.packages,
      },
      options: {
        provider: SHIPPING_PROVIDER.EASY_SHIP,
        storeId: store?.id,
      },
    },
    {
      refetchOnWindowFocus: false,
      enabled:
        !!store?.id &&
        // !!watchedValues?.pickupSlotId &&
        !!watchedValues?.packages?.length &&
        !!watchedValues?.shippingRateCode &&
        every(watchedValues?.packages, (packageItem: any) => {
          return !!packageItem?.items?.filter((item: any) => !!item?.modelId)
            ?.length;
        }),
      retry: 2,
    }
  );

  const shippingQuoteFeesList = useMemo(() => {
    if (shippingQuoteFees?.length) {
      return shippingQuoteFees;
    }

    if (watchedValues?.shippingQuote) {
      return [
        {
          ...watchedValues?.shippingQuote,
          value: watchedValues?.shippingQuote?.service_id,
          label: watchedValues?.shippingQuote?.full_description,
        },
      ];
    }

    return [];
  }, [shippingQuoteFees, watchedValues?.shippingQuote]);

  // const { data: shippingCourierPickupSlots } =
  //   useGetShippingCourierPickupSlotsQuery(watchedValues?.shippingCourierId, {
  //     refetchOnWindowFocus: false,
  //     enabled: !!watchedValues?.shippingCourierId,
  //   });

  useEffect(() => {
    const weight = watchedValues?.products?.reduce(
      (total: number, product: any) => {
        return total + product?.weight * product?.quantity;
      },
      0
    );
    const price = watchedValues?.products?.reduce(
      (total: number, product: any) => {
        return total + product?.price * product?.quantity;
      },
      0
    );

    shippingRateQueriesDebounce({
      price: price,
      weight: weight,
      search: watchedValues?.shippingRateCode,
    });
  }, [
    searchShippingRateDebounce,
    shippingRateQueriesDebounce,
    watchedValues?.products,
    watchedValues?.shippingRateCode,
  ]);

  return (
    <Card title="Shipping zone">
      <div className="flex flex-col md:grid md:grid-cols-2 gap-2">
        <div className="flex flex-col gap-1">
          <Typography.Text strong>Shipping rates:</Typography.Text>
          <Controller
            control={control}
            name="shippingRateCode"
            rules={{ required: "This field is required" }}
            render={({ field }) => (
              <div className="flex flex-col gap-1">
                <Select
                  {...field}
                  value={field.value || null}
                  className="w-full !h-20"
                  options={shippingRates?.data?.map((rate) => ({
                    ...rate,
                    value: rate.code,
                    label: rate.name,
                  }))}
                  optionRender={(option: any) => {
                    let conditionText = "";
                    const data = get(option, "data");

                    switch (data?.conditionType) {
                      case "ITEM_WEIGHT": {
                        conditionText = ` • ${convert(data?.minCondition).from("g").to("kg")}kg ${
                          data?.maxCondition
                            ? `- ${convert(data?.maxCondition).from("g").to("kg")}kg`
                            : " and up"
                        }`;

                        break;
                      }

                      case "ITEM_PRICE": {
                        const roundedMin = round(
                          max([data?.minCondition, 0]) / 100,
                          2
                        ).toString();

                        const roundedMax = data?.maxCondition
                          ? `-$${round(data?.maxCondition / 100, 2)}`
                          : " and up";

                        conditionText = ` • $${roundedMin}${roundedMax}`;

                        break;
                      }
                    }

                    return (
                      <div>
                        <div className="flex flex-col gap-x-2">
                          <Typography.Text strong>
                            {data?.name} $
                            {convertNumberWithCommas(
                              convertNumber(data?.price || 0)
                            )}
                          </Typography.Text>
                          <Typography.Text className="font-normal">
                            Type: {data?.type}
                          </Typography.Text>

                          <Typography.Text className="font-normal">
                            Condition: {conditionText}
                          </Typography.Text>
                        </div>
                      </div>
                    );
                  }}
                  labelRender={(options: any) => {
                    const option: any = shippingRates?.data?.find(
                      (e: any) => e.code === options?.value
                    );

                    let conditionText = "";
                    switch (option?.conditionType) {
                      case "ITEM_WEIGHT": {
                        conditionText = ` • ${convert(option?.minCondition).from("g").to("kg")}kg ${
                          option?.maxCondition
                            ? `- ${convert(option?.maxCondition).from("g").to("kg")}kg`
                            : " and up"
                        }`;

                        break;
                      }

                      case "ITEM_PRICE": {
                        const roundedMin = round(
                          max([option?.minCondition, 0]) / 100,
                          2
                        ).toString();

                        const roundedMax = option?.maxCondition
                          ? `-$${round(option?.maxCondition / 100, 2)}`
                          : " and up";

                        conditionText = ` • $${roundedMin}${roundedMax}`;

                        break;
                      }
                    }

                    return (
                      <div>
                        <div className="flex flex-col gap-x-2">
                          <Typography.Text strong>
                            {option?.name} $
                            {convertNumberWithCommas(
                              convertNumber(option?.price || 0)
                            )}
                          </Typography.Text>
                          <Typography.Text className="">
                            Type: {option?.type}
                          </Typography.Text>

                          <Typography.Text className="">
                            Condition: {conditionText}
                          </Typography.Text>
                        </div>
                      </div>
                    );
                  }}
                  showSearch
                  filterOption={false}
                  onSearch={searchShippingRateDebounce}
                  placeholder="Select shipping zone"
                  status={errors.shippingRateCode && "error"}
                  // onChange={(value: string) => {
                  //   field.onChange(value);
                  // }}
                />
                <ErrorText
                  message={errors.shippingRateCode?.message?.toString()}
                />
              </div>
            )}
          />
        </div>
      </div>

      {/* <br />
      <div className="flex flex-col md:grid md:grid-cols-2 gap-2">
        <div className="flex flex-col gap-1">
          <Typography.Text strong>Shipping Courier:</Typography.Text>
          <Controller
            control={control}
            name="shippingCourierId"
            rules={{ required: "This field is required" }}
            render={({ field }) => (
              <div className="flex flex-col gap-1">
                <Select
                  {...field}
                  value={field.value || null}
                  options={shippingCouriers?.data?.map((courier: any) => {
                    return {
                      ...courier,
                      value: courier.id,
                      label: courier.name,
                      disabled: !some(
                        ["free_pickup", "paid_pickup"],
                        (pickup) =>
                          includes(courier?.available_handover_options, pickup)
                      ),
                    };
                  })}
                  onChange={(value) => {
                    field.onChange(value);
                    setValue("pickupSlotId", null);
                  }}
                  showSearch
                  filterOption={false}
                  onSearch={searchShippingRateDebounce}
                  placeholder="Select shipping courier"
                  status={errors.shippingCourierId && "error"}
                />
                <ErrorText
                  message={errors.shippingCourierId?.message?.toString()}
                />
              </div>
            )}
          />
        </div>

        <div className="flex flex-col gap-1">
          <Typography.Text strong>Pickup slot:</Typography.Text>
          <Controller
            control={control}
            name="pickupSlotId"
            rules={{ required: "This field is required" }}
            render={({ field }) => (
              <div className="flex flex-col gap-1">
                <Select
                  {...field}
                  value={field.value || null}
                  options={shippingCourierPickupSlots?.map(
                    (pickupSlot: any) => {
                      return {
                        ...pickupSlot,
                        value: pickupSlot.id,
                        label: `${pickupSlot.date} | ${pickupSlot.fromTime}-${pickupSlot.toTime} `,
                      };
                    }
                  )}
                  onChange={(e, options: any) => {
                    field.onChange(e);
                    setValue("pickupSlotDate", options?.date);
                    setValue("pickupSlotFromTime", options?.fromTime);
                    setValue("pickupSlotToTime", options?.toTime);
                  }}
                  placeholder="Select pickup"
                  status={errors.shippingCourierId && "error"}
                />
                <ErrorText
                  message={errors.shippingCourierId?.message?.toString()}
                />
              </div>
            )}
          />
        </div>
      </div> */}

      <br />

      <div className="flex flex-col gap-1">
        <Typography.Text strong>Shipping Quote:</Typography.Text>
        <Controller
          control={control}
          name="shippingQuote"
          render={({ field }) => (
            <Select
              className="w-full !h-16"
              value={watchedValues?.shippingQuote?.service_id}
              options={shippingQuoteFeesList?.map((e: any) => ({
                ...e,
                value: e?.courier_service?.id,
                label: e?.full_description,
              }))}
              labelRender={(options: any) => {
                const option: any = (shippingQuoteFeesList || [])?.find(
                  (e: any) =>
                    e?.courier_service?.id === options?.value ||
                    e?.service_id === options?.value
                );

                return (
                  <div>
                    <div className="flex gap-x-2 items-center">
                      <Avatar
                        src={
                          option?.courier_service?.logo ||
                          option?.courier_logo_url
                        }
                      />
                      <div className="flex flex-col">
                        <div>
                          <Typography.Text strong>
                            {option?.courier_service?.name ||
                              option?.courier_name}
                          </Typography.Text>{" "}
                          <Typography.Text strong>
                            {option?.total_charge} ({option?.currency || "AUD"})
                          </Typography.Text>
                        </div>

                        <div>
                          <Typography.Text className="text-gray-400">
                            {option?.full_description}
                          </Typography.Text>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              }}
              optionRender={(option: any) => {
                return (
                  <div className="flex gap-x-2 items-center">
                    <Avatar
                      src={
                        option?.data?.courier_service?.logo ||
                        option?.data?.courier_logo_url
                      }
                    />
                    <div className="flex flex-col">
                      <div>
                        <Typography.Text strong>
                          {option?.data?.courier_service?.name ||
                            option?.data?.courier_name}
                        </Typography.Text>{" "}
                        <Typography.Text strong>
                          {option?.data?.total_charge} (
                          {option?.data?.currency || "AUD"} )
                        </Typography.Text>
                      </div>
                      <div className="grid gap-1">
                        <Typography.Text className="text-gray-400">
                          {option?.data?.full_description}
                        </Typography.Text>
                      </div>
                    </div>
                  </div>
                );
              }}
              onChange={(_, options: any) => {
                field.onChange({
                  service_id: options?.value,
                  courier_id:
                    options?.courier_service?.courier_id || options?.courier_id,
                  courier_name:
                    options?.courier_service?.name || options?.courier_name,
                  total_charge: options?.total_charge,
                  full_description: options?.full_description,
                  sales_tax: options?.sales_tax,
                  shipment_charge: options?.shipment_charge,
                  shipment_charge_total: options?.shipment_charge_total,
                  fees: options?.fees,
                  courier_logo_url: options?.courier_logo_url,
                });
              }}
              // value={
              //   values?.rate?.service_code || order?.shipping?.rate?.service_code
              // }
              // onSelect={(e) => {
              //   const selectedRate: any = shippingQuoteFees?.find(
              //     (rate: any) => rate.service_code === e
              //   );
              //   if (!selectedRate) {
              //     return;
              //   }
              //   selectedRate.id = e;
              //   switch (type) {
              //     case "VN-AU":
              //       setValue("receiver.domesticCourier", { ...selectedRate });
              //       break;

              //     case "AU-VN":
              //       setValue("sender.domesticCourier", { ...selectedRate });
              //       break;

              //     case "AU-AU":
              //       setValue("rate", {

              //         service_code: selectedRate?.service_code,
              //         service_name: selectedRate?.service_name,
              //         total_charge: selectedRate?.total_charge,
              //       });
              //       break;
              //   }
              // }}
            />
          )}
        />
      </div>
    </Card>
  );
};

export default RetailShippingInfo;
