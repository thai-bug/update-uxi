import httpClient from "@/client/httpClient";
import ErrorText from "@/components/helpers/ErrorText";
import {
  useGetAddressesQuery,
  useGetCountriesQuery,
  useGetGeoCodeQuery,
} from "@/hooks/setting";
import { ICountry } from "@/services/setting";
import { CurrentStoreState } from "@/services/store/store.state";
import { MERCHANT_STATUS } from "@/utils/enums";
import { emailRegex } from "@/utils/regex";
import { UploadOutlined } from "@ant-design/icons";
import { Button, DatePicker, Input, Select, Typography, Upload } from "antd";
import { get } from "lodash";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Controller, useFormContext } from "react-hook-form";
import { useRecoilValue } from "recoil";
import { useDebounceCallback } from "usehooks-ts";

const CompanyInfoStep = () => {
  const store = useRecoilValue(CurrentStoreState);
  const { control, watch, setValue, resetField } = useFormContext();

  const watchedValues = watch();

  const { data: countries, isLoading: countriesLoading } = useGetCountriesQuery(
    {
      refetchOnWindowFocus: false,
    }
  );

  const [searchAddress, setSearchAddress] = useState(
    store?.setting?.kycMetadata?.companyInfo?.address?.line1
  );
  const searchDebounceCallback = useDebounceCallback(setSearchAddress, 800);

  const { data: addresses, isLoading } = useGetAddressesQuery(
    {
      address: searchAddress,
      country: watchedValues?.companyInfo?.country,
    },
    {
      refetchOnWindowFocus: false,
    }
  );

  const { data: geoCode } = useGetGeoCodeQuery(
    {
      placeId: watchedValues?.companyInfo?.address?.placeId,
      country: watchedValues?.companyInfo?.country,
    },
    {
      refetchOnWindowFocus: false,
      enabled:
        !!watchedValues?.companyInfo?.address?.placeId &&
        watchedValues?.companyInfo?.country !== "VN",
    }
  );

  const handleCustomRequest = useCallback(
    async ({ file, onSuccess, onError, onProgress }: any) => {
      const formData = new FormData();
      formData.append("file", file); // 'file' is the field name; adjust based on your backend API

      try {
        const response = await httpClient.post(
          "/api/v1/files/org-documents",
          formData,
          {
            params: {
              storeId: store?.id,
              purpose: "additional_verification",
              provider: "stripe",
            },
            headers: {
              "Content-Type": "multipart/form-data",
              // Add any auth headers if needed, e.g., Authorization: `Bearer ${token}`
            },
            onUploadProgress: (progressEvent: any) => {
              const percent = Math.round(
                (progressEvent.loaded * 100) / progressEvent?.total
              );
              onProgress({ percent }); // Update AntD's progress bar
            },
          }
        );

        // Handle success (assuming your API returns data in response.data)
        onSuccess(response.data, file);
      } catch (error) {
        onError(error);
      }
    },
    [store?.id]
  );

  const suffixTaxNumber = useMemo(() => {
    switch (watchedValues?.companyInfo?.country) {
      case "AU":
        return "(ABN)";

      case "US":
        return "(EIN)";

      default:
        return "";
    }
  }, [watchedValues?.companyInfo?.country]);

  useEffect(() => {
    if (!geoCode) {
      return;
    }

    setValue("companyInfo.address.line1", geoCode?.formatted_address);
    const address_components = get(geoCode, "address_components", []);

    setValue(
      "companyInfo.address.suburb",
      address_components?.find((item: any) =>
        item.types.includes("administrative_area_level_2")
      )?.short_name
    );
    setValue(
      "companyInfo.address.state",
      address_components?.find((item: any) =>
        item.types.includes("administrative_area_level_1")
      )?.short_name
    );
    setValue(
      "companyInfo.address.postalCode",
      address_components?.find((item: any) =>
        item.types.includes("postal_code")
      )?.short_name
    );
  }, [geoCode, setValue]);

  useEffect(() => {
    if (!watchedValues?.companyInfo?.country) {
      setValue("companyInfo.country", store?.setting?.country || "AU");
    }
  }, [setValue, store?.setting?.country, watchedValues?.companyInfo?.country]);

  return (
    <div className="grid gap-2">
      <div className="grid gap-1">
        <Typography.Text strong>
          Name<span className="text-red-500">*</span>
        </Typography.Text>
        <Controller
          name="companyInfo.name"
          defaultValue={store?.name}
          control={control}
          rules={{
            required: "Name is required",
          }}
          render={({ field, fieldState: { error } }) => (
            <>
              <Input
                {...field}
                placeholder="Name of company"
                onChange={(value) => {
                  field.onChange(value);
                  // const suburb =
                }}
              />
              <ErrorText message={error?.message} />
            </>
          )}
        />
      </div>

      <div className="grid gap-1">
        <Typography.Text strong>
          Email<span className="text-red-500">*</span>
        </Typography.Text>
        <Controller
          name="companyInfo.email"
          control={control}
          defaultValue={store?.email}
          rules={{
            required: "Email is required",
            pattern: {
              value: emailRegex,
              message: "Invalid email",
            },
          }}
          render={({ field, fieldState: { error } }) => (
            <>
              <Input {...field} placeholder="Email" type="email" />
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
          name="companyInfo.phone.number"
          control={control}
          rules={{ required: "Phone is required" }}
          render={({ field, fieldState: { error } }) => (
            <>
              <Input
                {...field}
                placeholder="Phone"
                addonBefore={
                  <Controller
                    name="companyInfo.phone.dial"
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
                          onChange={(e, options?: any) => {
                            onChange(e);
                            setValue("companyInfo.country", options?.iso);
                          }}
                          value={value}
                          loading={countriesLoading}
                          options={
                            countries
                              ?.filter(
                                (country: ICountry) =>
                                  country.statusId === MERCHANT_STATUS.ACTIVE
                              )
                              ?.map((country: ICountry) => {
                                return {
                                  ...country,
                                  value: country.phoneCode,
                                  label: `${country.name} (+${country.phoneCode})`,
                                };
                              }) || []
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
          Registered date<span className="text-red-500">*</span>
        </Typography.Text>
        <Controller
          name="companyInfo.registeredDate"
          control={control}
          rules={{ required: "Registered date is required" }}
          render={({ field, fieldState: { error } }) => (
            <>
              <DatePicker {...field} format="DD/MM/YYYY" className="w-full" />
              <ErrorText message={error?.message} />
            </>
          )}
        />
      </div>

      <div className="grid gap-1">
        <Typography.Text strong>
          Registered number<span className="text-red-500">*</span>
        </Typography.Text>{" "}
        <Controller
          name="companyInfo.registeredNumber"
          control={control}
          rules={{
            required: "Registered number is required",
          }}
          render={({ field, fieldState: { error } }) => (
            <>
              <Input {...field} placeholder="Registered number" />
              <ErrorText message={error?.message} />
            </>
          )}
        />
      </div>

      <div className="grid gap-1">
        <Typography.Text strong>
          Tax Number {suffixTaxNumber}
          <span className="text-red-500">*</span>
        </Typography.Text>{" "}
        <Controller
          name="companyInfo.taxNumber"
          control={control}
          rules={{
            required: "Tax number is required",
          }}
          render={({ field, fieldState: { error } }) => (
            <>
              <Input {...field} placeholder="Tax number" />
              <ErrorText message={error?.message} />
            </>
          )}
        />
      </div>

      <div className="grid gap-1">
        <Typography.Text strong>
          Address<span className="text-red-500">*</span>
        </Typography.Text>
        <Controller
          name="companyInfo.address.placeId"
          control={control}
          rules={{
            required: "Address is required",
          }}
          render={({ field, fieldState: { error } }) => (
            <>
              <Select
                {...field}
                disabled={!watchedValues?.companyInfo?.country}
                placeholder="Address"
                loading={isLoading}
                onSearch={searchDebounceCallback}
                filterOption={false}
                showSearch
                options={addresses?.map((address: any) => ({
                  ...address,
                  key: address.place_id,
                  label: address.description,
                  value: address.place_id,
                }))}
                onChange={(value) => {
                  field.onChange(value);
                  // const suburb =
                }}
              />
              <ErrorText message={error?.message} />
            </>
          )}
        />
      </div>

      {watchedValues?.companyInfo?.country !== "VN" && (
        <>
          <div className="grid gap-1">
            <Typography.Text strong>Line 2</Typography.Text>{" "}
            <Controller
              name="companyInfo.address.line2"
              control={control}
              render={({ field, fieldState: { error } }) => (
                <>
                  <Input
                    {...field}
                    placeholder="Line 2"
                    disabled={!watchedValues?.companyInfo?.address?.placeId}
                  />
                  <ErrorText message={error?.message} />
                </>
              )}
            />
          </div>

          <div className="grid gap-1">
            <Typography.Text strong>
              City<span className="text-red-500">*</span>
            </Typography.Text>{" "}
            <Controller
              name="companyInfo.address.suburb"
              control={control}
              rules={{
                required: "City is required",
              }}
              render={({ field, fieldState: { error } }) => (
                <>
                  <Input
                    {...field}
                    placeholder="City"
                    disabled={!watchedValues?.companyInfo?.address?.placeId}
                  />
                  <ErrorText message={error?.message} />
                </>
              )}
            />
          </div>

          <div className="grid gap-1">
            <Typography.Text strong>
              State<span className="text-red-500">*</span>
            </Typography.Text>{" "}
            <Controller
              name="companyInfo.address.state"
              control={control}
              rules={{
                required: "State is required",
              }}
              render={({ field, fieldState: { error } }) => (
                <>
                  <Input
                    {...field}
                    placeholder="State"
                    disabled={!watchedValues?.companyInfo?.address?.placeId}
                  />
                  <ErrorText message={error?.message} />
                </>
              )}
            />
          </div>
        </>
      )}

      <div className="grid gap-1">
        <Typography.Text strong>
          Postal code<span className="text-red-500">*</span>
        </Typography.Text>{" "}
        <Controller
          name="companyInfo.address.postalCode"
          control={control}
          rules={{
            required: "Postal code is required",
          }}
          render={({ field, fieldState: { error } }) => (
            <>
              <Input
                {...field}
                placeholder="Postal code"
                disabled={!watchedValues?.companyInfo?.address?.placeId}
              />
              <ErrorText message={error?.message} />
            </>
          )}
        />
      </div>

      <div className="grid gap-1">
        <Typography.Text strong>
          Verification front<span className="text-red-500">*</span>
        </Typography.Text>
        <Controller
          name="companyInfo.verification.document.frontFile"
          control={control}
          rules={{ required: "Front of document is required" }} // Uncomment if required
          render={({ field, fieldState: { error } }) => (
            <>
              <Upload
                {...field}
                name="file"
                // headers={UploadHeaders}
                customRequest={handleCustomRequest}
                accept="image/*,application/pdf"
                maxCount={1}
                // action={`${
                //   import.meta.env.VITE_MERCHANT_ADMIN_API_URL
                // }/api/v1/files/org-documents?provider=stripe&storeId=${
                //   store?.id
                // }&purpose=additional_verification`}
                fileList={[
                  watchedValues?.companyInfo?.verification?.document?.frontFile,
                ].filter((item) => !!item && item?.status !== "removed")}
                onChange={(info: any) => {
                  setValue("companyInfo.verification.document.frontFile", {
                    ...info.file,
                    thumbUrl:
                      get(info, "file.response.url") ||
                      get(info, "file.response.fileLink"),
                  });
                  const fileId = get(info, "file.response.id");
                  setValue("companyInfo.verification.document.front", fileId);
                }}
                onRemove={() => {
                  setValue(
                    "companyInfo.verification.document.frontFile",
                    undefined
                  );
                  resetField(
                    "companyInfo.verification.document.front",
                    undefined
                  );
                }}
                listType="picture"
              >
                <Button icon={<UploadOutlined />}>Upload Front</Button>
              </Upload>

              <ErrorText message={error?.message} />
            </>
          )}
        />
      </div>

      <div className="grid gap-1">
        <Typography.Text strong>
          Verification back<span className="text-red-500">*</span>
        </Typography.Text>
        <Controller
          name="companyInfo.verification.document.backFile"
          control={control}
          rules={{ required: "Back of document is required" }} // Uncomment if required
          render={({ field, fieldState: { error } }) => (
            <>
              <Upload
                {...field}
                name="file"
                customRequest={handleCustomRequest}
                accept="image/*,application/pdf"
                maxCount={1}
                // action={`${
                //   import.meta.env.VITE_MERCHANT_ADMIN_API_URL
                // }/api/v1/files/org-documents?provider=stripe&storeId=${
                //   store?.id
                // }&purpose=additional_verification`}
                fileList={[
                  watchedValues?.companyInfo?.verification?.document?.backFile,
                ].filter((item) => !!item && item?.status !== "removed")}
                onChange={(info: any) => {
                  setValue("companyInfo.verification.document.backFile", {
                    ...info.file,
                    thumbUrl:
                      get(info, "file.response.url") ||
                      get(info, "file.response.fileLink"),
                  });
                  const fileId = get(info, "file.response.id");
                  setValue("companyInfo.verification.document.back", fileId);
                }}
                onRemove={() => {
                  setValue(
                    "companyInfo.verification.document.backFile",
                    undefined
                  );
                  resetField(
                    "companyInfo.verification.document.back",
                    undefined
                  );
                }}
                listType="picture"
              >
                <Button icon={<UploadOutlined />}>Upload Back</Button>
              </Upload>

              <ErrorText message={error?.message} />
            </>
          )}
        />
      </div>
    </div>
  );
};

export default CompanyInfoStep;
