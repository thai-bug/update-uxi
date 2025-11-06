import {
  useGetAccessedCountryQuery,
  useGetAddressesQuery,
  useGetBusinessTypesQuery,
  useGetCountriesQuery,
  useGetSettingValueByKeyQuery,
} from "@/hooks/setting";

import { ICountry } from "@/services/setting";
import { Input, message, Modal, Select, Typography } from "antd";
import { FC, useCallback, useEffect, useRef, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useDebounce } from "@uidotdev/usehooks";
import { useMutation } from "@tanstack/react-query";
import { createStore } from "@/services/store/store.api";
import { emailRegex } from "@/utils/regex";
import { useCheckExistedStoreQuery } from "@/hooks/store";
import { useDebounceCallback } from "usehooks-ts";
import ErrorText from "@/components/helpers/ErrorText";
import { BUSINESS_TYPE } from "@/utils/enums";

interface CreateStoreModalProps {
  open?: boolean;
  onClose?: () => void;
  onSuccess?: () => void;
}

const CreateStoreModal: FC<CreateStoreModalProps> = ({
  open,
  onClose,
  onSuccess,
}) => {
  const {
    control,
    handleSubmit,
    setValue,
    reset,
    setError,
    clearErrors,
    watch,
  } = useForm<any>({
    defaultValues: {},
  });

  const watchedValues = watch();

  const { data: accessedCountryData } = useGetAccessedCountryQuery({
    refetchOnWindowFocus: false,
  });

  const { data: restaurantTypes } = useGetSettingValueByKeyQuery(
    "food.config.restaurantTypes",
    {
      enabled: watchedValues?.businessType === BUSINESS_TYPE.RESTAURANT,
    }
  );

  const { name, businessType } = useWatch({
    control,
  });
  const submitRef = useRef<any>();
  const [searchAddresses, setSearchAddresses] = useState<string>();

  const searchStoreDebounced = useDebounce(name, 800);
  const searchAddressesCallback = useDebounceCallback(setSearchAddresses, 800);

  const { data: addresses } = useGetAddressesQuery(
    {
      address: searchAddresses,
      country: watchedValues?.country,
    },
    {
      enabled: !!searchAddresses && !!watchedValues?.country,
      refetchOnWindowFocus: false,
    }
  );

  const { data: countries, isLoading: countriesLoading } = useGetCountriesQuery(
    {
      refetchOnWindowFocus: false,
    }
  );

  const { data: businessTypes } = useGetBusinessTypesQuery({
    refetchOnWindowFocus: false,
  });

  const { data: existed, isLoading } = useCheckExistedStoreQuery(
    { businessType, name: searchStoreDebounced?.trim() },
    {
      enabled: !!searchStoreDebounced && !!businessType,
    }
  );

  const createStoreMutate = useMutation({
    mutationFn: createStore,
    onSuccess: () => {
      onSuccess?.();
      onClose?.();
      reset();
    },
    onError: (e: any) => {
      message.error(e?.response?.data?.message || "Create store failed");
    },
  });

  const onSubmit = useCallback(
    (value: any) => {
      let phoneNumber = value.phoneNumber;
      if (phoneNumber?.charAt(0) === "0") {
        value.phoneNumber = phoneNumber?.substr(1);
      }

      phoneNumber = `+${value.countryCode}${value.phoneNumber}`;

      const foundCountry = countries?.find(
        (item: ICountry) => item?.phoneCode === value.countryCode
      );
      if (foundCountry) {
        value.countryCode = foundCountry.phoneCode;
      }

      createStoreMutate.mutate({
        ...value,
        name: value?.name?.trim(),
        phoneNumber: phoneNumber?.replaceAll("++", "+"),
        setting: {
          ...value.setting,
          country: foundCountry?.iso,
        },
      });
    },
    [countries, createStoreMutate]
  );

  useEffect(() => {
    if (!!existed && existed) {
      setError("name", { message: "Store name already exists" });
      return;
    }
    clearErrors("name");
  }, [clearErrors, existed, setError]);

  useEffect(() => {
    if (!accessedCountryData) {
      return;
    }

    if (accessedCountryData?.iso) {
      const foundedCountryCode = countries?.find(
        (item: ICountry) => item?.iso === accessedCountryData?.iso
      );

      if (foundedCountryCode) {
        setValue("countryCode", foundedCountryCode.phoneCode);
        setValue("country", foundedCountryCode.iso);
      }
    } else {
      setValue("countryCode", "61");
      setValue("country", "AU");
    }
  }, [accessedCountryData, countries, setValue, watchedValues?.businessType]);

  useEffect(() => {
    switch (watchedValues?.businessType) {
      case BUSINESS_TYPE.GROCERY:
      case BUSINESS_TYPE.RESTAURANT: {
        setValue("countryCode", "61");
        setValue("currency", "AUD");
        setValue("country", "AU");

        break;
      }
    }
  }, [setValue, watchedValues?.businessType]);

  return (
    <Modal
      centered
      open={open}
      onCancel={() => {
        onClose?.();
        reset();
      }}
      cancelText="Close"
      okText="Save"
      title="Create Store"
      onOk={() => submitRef?.current?.click()}
      confirmLoading={createStoreMutate.isPending}
    >
      <form onSubmit={handleSubmit(onSubmit)} autoComplete="off">
        <div className="grid gap-2">
          <div className="grid gap-1">
            <Typography.Text strong>
              Business Type<span className="text-red-400">*</span>
            </Typography.Text>
            <Controller
              control={control}
              name="businessType"
              rules={{
                validate: (e) => {
                  if (!e) return "This field is required";

                  return;
                },
              }}
              render={({ field, fieldState: { error } }) => (
                <>
                  <Select
                    {...field}
                    className="w-full"
                    placeholder="Select business type"
                    showSearch
                    status={error && "error"}
                    options={
                      businessTypes
                        ?.filter((item: any) => item?.statusId === 1)
                        ?.map((item: any) => ({
                          key: item.code,
                          label: item.name,
                          value: item.code,
                        })) || []
                    }
                  />
                  <ErrorText message={error?.message as string} />
                </>
              )}
            />
          </div>

          <div>
            <Typography.Text strong>
              Country<span className="text-red-400">*</span>
            </Typography.Text>
            <Controller
              control={control}
              name="country"
              rules={{
                validate: (e) => {
                  if (!e) return "This field is required";

                  return;
                },
              }}
              render={({ field, fieldState: { error } }) => (
                <>
                  <Select
                    {...field}
                    disabled={[
                      BUSINESS_TYPE.RESTAURANT,
                      BUSINESS_TYPE.GROCERY,
                    ].includes(watchedValues?.businessType)}
                    placeholder="Country"
                    className="w-full"
                    showSearch
                    filterOption={(input, option) => {
                      return (option?.label?.toString() as string)
                        ?.toLowerCase()
                        ?.includes(input?.toLowerCase());
                    }}
                    options={
                      countries?.map((country: ICountry) => ({
                        ...country,
                        key: country.iso,
                        value: country.iso,
                        label: `${country.name}`,
                      })) || []
                    }
                    onChange={(e, options: any) => {
                      field.onChange(e);
                      setValue("countryCode", options?.phoneCode || "61");
                      setValue("currency", options?.currency || "AUD");
                    }}
                    status={error && "error"}
                  />

                  <ErrorText message={error?.message} />
                </>
              )}
            />
          </div>

          <div>
            <Typography.Text strong>
              Currency<span className="text-red-400">*</span>
            </Typography.Text>
            <Controller
              control={control}
              name="currency"
              rules={{
                validate: (e) => {
                  if (!e) return "This field is required";

                  return;
                },
              }}
              render={({ field, fieldState: { error } }) => (
                <>
                  <Select
                    {...field}
                    disabled
                    className="w-full"
                    showSearch
                    placeholder="Select currency"
                    status={error && "error"}
                    options={countries?.map((country: ICountry) => ({
                      ...country,
                      key: country.iso,
                      value: country.currency,
                      label: `${country.currency}`,
                    }))}
                  />
                  <ErrorText>{error?.message}</ErrorText>
                </>
              )}
            />
          </div>

          <div>
            <Typography.Text strong>
              Name<span className="text-red-400">*</span>
            </Typography.Text>
            <Controller
              control={control}
              name="name"
              rules={{
                validate: (e) => {
                  if (!e) return "This field is required";

                  return;
                },
              }}
              render={({ field, fieldState: { error } }) => (
                <>
                  <Input
                    {...field}
                    placeholder="Enter store name"
                    status={error && "error"}
                    disabled={isLoading}
                  />
                  <ErrorText>{error?.message}</ErrorText>
                </>
              )}
            />
          </div>

          <div>
            <Typography.Text strong>
              Phone number<span className="text-red-400">*</span>
            </Typography.Text>
            <Controller
              control={control}
              name="phoneNumber"
              rules={{
                validate: (e) => {
                  if (!e) return "This field is required";

                  return;
                },
              }}
              render={({ field, fieldState: { error } }) => (
                <>
                  <Input
                    addonBefore={
                      <Controller
                        name="countryCode"
                        control={control}
                        rules={{
                          validate: (e) => {
                            if (!e) return "This field is required";

                            return;
                          },
                        }}
                        render={({ field: { value, onChange } }) => {
                          return (
                            <Select
                              placeholder="Your country"
                              showSearch
                              disabled={
                                watchedValues?.businessType ===
                                BUSINESS_TYPE.RESTAURANT
                              }
                              onChange={onChange}
                              value={value}
                              loading={countriesLoading}
                              options={
                                countries?.map((country: ICountry) => ({
                                  key: country.iso,
                                  value: country.phoneCode,
                                  label: `${country.name} (+${country.phoneCode})`,
                                })) || []
                              }
                            />
                          );
                        }}
                      />
                    }
                    {...field}
                    placeholder={"Phone number"}
                    status={error?.message && "error"}
                  />
                  <ErrorText message={error?.message} />
                </>
              )}
            />
          </div>

          <div>
            <Typography.Text strong>
              Email<span className="text-red-400">*</span>
            </Typography.Text>
            <Controller
              control={control}
              name="email"
              rules={{
                validate: (e) => {
                  if (!e) return "This field is required";

                  if (!emailRegex.test(e)) return "Invalid email";

                  return;
                },
              }}
              render={({ field, fieldState: { error } }) => (
                <>
                  <Input
                    {...field}
                    placeholder="Enter email"
                    status={error && "error"}
                  />
                  <ErrorText message={error?.message} />
                </>
              )}
            />
          </div>

          <div>
            <Typography.Text strong>
              Address<span className="text-red-400">*</span>
            </Typography.Text>
            <Controller
              control={control}
              name="placeId"
              rules={{
                validate: (e) => {
                  if (!e) return "This field is required";

                  return;
                },
              }}
              render={({ field, fieldState: { error } }) => (
                <>
                  <Select
                    {...field}
                    placeholder="Address"
                    className="w-full text-w-500px"
                    showSearch
                    filterOption={false}
                    loading={countriesLoading}
                    onSearch={searchAddressesCallback}
                    options={addresses?.map((item: any) => ({
                      ...item,
                      key: item.place_id,
                      label: item.description,
                      value: item.place_id,
                    }))}
                    onSelect={(_, options) => {
                      setValue("address", options.description);
                    }}
                  />

                  <ErrorText message={error?.message} />
                </>
              )}
            />
          </div>

          {watchedValues?.businessType === BUSINESS_TYPE.RESTAURANT && (
            <div>
              <Typography.Text strong>
                Restaurant Type<span className="text-red-400">*</span>
              </Typography.Text>
              <Controller
                control={control}
                name="metadata.restaurantType"
                rules={{
                  validate: (e) => {
                    if (!e) return "This field is required";

                    return;
                  },
                }}
                render={({ field, fieldState: { error } }) => (
                  <>
                    <Select
                      {...field}
                      placeholder="Address"
                      className="w-full text-w-500px"
                      showSearch
                      filterOption={(input, option) =>
                        (option?.label ?? "")
                          ?.toString()
                          ?.toLowerCase()
                          .includes(input.toLowerCase())
                      }
                      loading={countriesLoading}
                      onSearch={searchAddressesCallback}
                      options={restaurantTypes?.map((item: any) => ({
                        ...item,
                        key: item.type,
                        label: item.label,
                        value: item.type,
                      }))}
                    />

                    <ErrorText message={error?.message} />
                  </>
                )}
              />
            </div>
          )}

          <button className="hidden" ref={submitRef} />
        </div>
      </form>
    </Modal>
  );
};

export default CreateStoreModal;
