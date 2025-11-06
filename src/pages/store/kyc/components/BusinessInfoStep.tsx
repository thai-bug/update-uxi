import ErrorText from "@/components/helpers/ErrorText";
import { useGetCountriesQuery } from "@/hooks/setting";
import { ICountry } from "@/services/setting";
import { CurrentStoreState } from "@/services/store/store.state";
import { MERCHANT_STATUS } from "@/utils/enums";
import { Input, Radio, Select, Typography } from "antd";
import { useEffect } from "react";
import { Controller, useFormContext } from "react-hook-form";
import { useRecoilValue } from "recoil";

const BusinessInfoStep = () => {
  const { control, setValue, reset } = useFormContext();
  const store = useRecoilValue(CurrentStoreState);

  const { data: countries, isLoading: countriesLoading } = useGetCountriesQuery(
    {
      refetchOnWindowFocus: false,
    }
  );

  useEffect(() => {
    setValue("businessInfo.country", store?.setting?.country);

    // return () => {
    //   reset();
    // };
  }, [reset, setValue, store?.setting?.country]);

  return (
    <div className="grid gap-2">
      <div className="grid gap-1">
        <Typography.Text strong>
          Business Type<span className="text-red-500">*</span>
        </Typography.Text>

        <Controller
          name="businessType"
          control={control}
          rules={{ required: "Business type is required" }}
          render={({ field, fieldState: { error } }) => (
            <>
              <Radio.Group {...field} className="flex flex-col space-y-2">
                {/* <Radio value="individual">
                  Individual / Sole Proprietorship
                </Radio> */}
                <Radio value="company">Company (LLC, Corporation, etc.)</Radio>
              </Radio.Group>

              <ErrorText message={error?.message} />
            </>
          )}
        />
      </div>

      <div className="grid gap-1">
        <Typography.Text strong>
          Country<span className="text-red-500">*</span>
        </Typography.Text>

        <Controller
          name="businessInfo.country"
          control={control}
          rules={{ required: "Business type is required" }}
          render={({ field, fieldState: { error } }) => (
            <>
              <Select
                {...field}
                placeholder="Your country"
                showSearch
                disabled
                loading={countriesLoading}
                options={
                  countries?.map((country: ICountry) => ({
                    label: country.name,
                    value: country.iso,
                  })) || []
                }
              />

              <ErrorText message={error?.message} />
            </>
          )}
        />
      </div>

      <div className="grid gap-1">
        <Typography.Text strong>
          Phone number<span className="text-red-500">*</span>
        </Typography.Text>
        <Controller
          name="businessInfo.phone.number"
          control={control}
          rules={{ required: "Phone is required" }}
          render={({ field, fieldState: { error } }) => (
            <>
              <Input
                {...field}
                placeholder="Phone"
                addonBefore={
                  <Controller
                    name="businessInfo.phone.dial"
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
                          // disabled
                          onChange={onChange}
                          value={value}
                          loading={countriesLoading}
                          options={
                            countries
                              ?.filter(
                                (country: ICountry) =>
                                  country.statusId === MERCHANT_STATUS.ACTIVE
                              )
                              ?.map((country: ICountry) => ({
                                value: country.phoneCode,
                                label: `${country.name} (+${country.phoneCode})`,
                              })) || []
                          }
                        />
                      );
                    }}
                  />
                }
              />
              <ErrorText message={error?.message} />
            </>
          )}
        />
      </div>

      <div className="grid gap-1">
        <Typography.Text strong>
          MCC<span className="text-red-500">*</span>
        </Typography.Text>
        <Controller
          name="businessInfo.mcc"
          control={control}
          rules={{ required: "Phone is required" }}
          render={({ field, fieldState: { error } }) => (
            <>
              <Select
                {...field}
                placeholder="MCC"
                showSearch
                loading={countriesLoading}
                options={[
                  {
                    value: 5812,
                    label: "Eating Places and Restaurants",
                  },
                  {
                    value: 5411,
                    label: "Grocery Stores, Supermarkets",
                  },
                  {
                    value: 5651,
                    label: "Clothing Stores",
                  },
                ]}
              />
              <ErrorText message={error?.message} />
            </>
          )}
        />
      </div>

      <div className="grid gap-1">
        <Typography.Text strong>
          Store URL<span className="text-red-500">*</span>
        </Typography.Text>
        <Controller
          name="businessInfo.url"
          control={control}
          render={({ field, fieldState: { error } }) => (
            <>
              <Input {...field} placeholder="Store URL" />
              <ErrorText message={error?.message} />
            </>
          )}
        />
      </div>

      <div className="grid gap-1">
        <Typography.Text strong>Description</Typography.Text>
        <Controller
          name="businessInfo.description"
          control={control}
          render={({ field }) => (
            <>
              <Input.TextArea {...field} placeholder="Description" />
            </>
          )}
        />
      </div>
    </div>
  );
};

export default BusinessInfoStep;
