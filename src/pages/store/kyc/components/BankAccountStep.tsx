import ErrorText from "@/components/helpers/ErrorText";
import { useGetVNBanksQuery } from "@/hooks/finance";
import { useGetCountriesQuery } from "@/hooks/setting";
import { ICountry } from "@/services/setting";
import { Image, Input, Select, Typography } from "antd";
import { useEffect } from "react";
import { Controller, useFormContext } from "react-hook-form";

const BankAccountStep = () => {
  const { control, watch, setValue } = useFormContext();

  const watchedValues = watch();

  const { data: countries, isLoading: countriesLoading } = useGetCountriesQuery(
    {
      refetchOnWindowFocus: false,
    }
  );

  const { data: vnBanks, isLoading: vnBanksLoading } = useGetVNBanksQuery({
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (watchedValues?.businessInfo?.country) {
      const matchedCountry = countries?.find(
        (country: ICountry) =>
          country.iso === watchedValues?.businessInfo?.country
      );

      setValue("bankAccountInfo.country", matchedCountry?.iso);
      setValue("bankAccountInfo.currency", matchedCountry?.currency);
    }

    // setValue("bankAccountInfo.routingNumber", "01101100");
  }, [
    countries,
    setValue,
    watchedValues?.bankAccountInfo?.country,
    watchedValues?.businessInfo?.country,
  ]);

  return (
    <div className="grid gap-2">
      <div className="grid gap-1">
        <Typography.Text strong>
          Country<span className="text-red-500">*</span>
        </Typography.Text>

        <Controller
          name="bankAccountInfo.country"
          control={control}
          rules={{ required: "Business type is required" }}
          render={({ field, fieldState: { error } }) => (
            <>
              <Select
                {...field}
                placeholder="Bank country"
                showSearch
                loading={countriesLoading}
                options={
                  countries
                    // ?.filter((country: ICountry) => country.iso !== "VN")
                    ?.map((country: ICountry) => ({
                      ...country,
                      label: country.name,
                      value: country.iso,
                    })) || []
                }
                onChange={(value, options: any) => {
                  field.onChange(value);
                  setValue("bankAccountInfo.currency", options?.currency);
                }}
              />

              <ErrorText message={error?.message} />
            </>
          )}
        />
      </div>

      <div className="grid gap-1">
        <Typography.Text strong>
          Currency<span className="text-red-500">*</span>
        </Typography.Text>

        <Controller
          name="bankAccountInfo.currency"
          control={control}
          render={({ field, fieldState: { error } }) => (
            <>
              <Input {...field} disabled placeholder="Bank currency" />

              <ErrorText message={error?.message} />
            </>
          )}
        />
      </div>

      <div className="grid gap-1">
        <Typography.Text strong>
          Account Holder Type<span className="text-red-500">*</span>
        </Typography.Text>

        <Controller
          name="bankAccountInfo.accountHolderType"
          control={control}
          defaultValue={"company"}
          rules={{ required: "Account holder type is required" }}
          render={({ field, fieldState: { error } }) => (
            <>
              <Select
                {...field}
                placeholder="Type of account"
                showSearch
                options={[
                  {
                    label: "Company",
                    value: "company",
                  },
                  // {
                  //   label: "Individual",
                  //   value: "individual",
                  // },
                ]}
              />
              <ErrorText message={error?.message} />
            </>
          )}
        />
      </div>

      {watchedValues?.bankAccountInfo?.country === "VN" ? (
        <div className="grid gap-1">
          <Typography.Text strong>
            Bank name<span className="text-red-500">*</span>
          </Typography.Text>

          <Controller
            name="bankAccountInfo.routingNumber"
            control={control}
            rules={{ required: "Bank name is required" }}
            // defaultValue={"01101100"}
            render={({ field, fieldState: { error } }) => (
              <>
                <Select
                  {...field}
                  placeholder="Bank name"
                  showSearch
                  loading={vnBanksLoading}
                  options={
                    vnBanks?.map((bank: any) => ({
                      ...bank,
                      label: bank.name,
                      value: bank.bin,
                    })) || []
                  }
                  filterOption={(input, option) => {
                    return (
                      option?.label
                        ?.toLowerCase()
                        .includes(input?.toLowerCase()) ||
                      option?.short_name
                        ?.toString()
                        ?.toLowerCase()
                        ?.includes(input?.toLowerCase())
                    );
                  }}
                  labelRender={({ value }) => {
                    const findBank = vnBanks?.find(
                      (bank: any) => bank.bin === value
                    );

                    return (
                      <div className="flex items-center gap-2">
                        <Image
                          src={findBank?.logo}
                          alt={findBank?.name}
                          width={20}
                          height={20}
                        />
                        <span>{findBank?.name}</span>
                      </div>
                    );
                  }}
                  optionRender={(bank: any) => {
                    return (
                      <div className="flex items-center gap-2">
                        <Image
                          src={bank.data?.logo}
                          alt={bank.data?.name}
                          width={20}
                          height={20}
                        />
                        <span>{bank.data?.name}</span>
                      </div>
                    );
                  }}
                  status={error && "error"}
                />
                <ErrorText message={error?.message} />
              </>
            )}
          />
        </div>
      ) : (
        <div className="grid gap-1">
          <Typography.Text strong>
            {watchedValues?.bankAccountInfo?.country === "AU"
              ? "BSB"
              : "Routing number"}
            <span className="text-red-500">*</span>
          </Typography.Text>

          <Controller
            name="bankAccountInfo.routingNumber"
            control={control}
            rules={{
              required: `${
                watchedValues?.bankAccountInfo?.country === "AU"
                  ? "BSB"
                  : "Routing number"
              } is required`,
            }}
            render={({ field, fieldState: { error } }) => (
              <>
                <Input
                  {...field}
                  // disabled={watchedValues?.bankAccountInfo?.country === "VN"}
                  placeholder={
                    watchedValues?.bankAccountInfo?.country === "AU"
                      ? "BSB"
                      : "Routing number"
                  }
                />
                <ErrorText message={error?.message} />
              </>
            )}
          />
        </div>
      )}

      <div className="grid gap-1">
        <Typography.Text strong>
          Account number<span className="text-red-500">*</span>
        </Typography.Text>
        <Controller
          name="bankAccountInfo.accountNumber"
          control={control}
          rules={{
            required: "Account number is required",
          }}
          render={({ field, fieldState: { error } }) => (
            <>
              <Input {...field} placeholder="Account number" />
              <ErrorText message={error?.message} />
            </>
          )}
        />
      </div>

      <div className="grid gap-1">
        <Typography.Text strong>
          Account holder name<span className="text-red-500">*</span>
        </Typography.Text>

        <Controller
          name="bankAccountInfo.accountHolderName"
          control={control}
          rules={{
            required: "Account holder name is required",
          }}
          render={({ field, fieldState: { error } }) => (
            <>
              <Input {...field} placeholder="Account holder name" />
              <ErrorText message={error?.message} />
            </>
          )}
        />
      </div>
    </div>
  );
};

export default BankAccountStep;
