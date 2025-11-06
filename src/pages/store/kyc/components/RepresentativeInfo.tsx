import ErrorText from "@/components/helpers/ErrorText";
import { useGetCountriesQuery } from "@/hooks/setting";
import { ICountry } from "@/services/setting";
import { CurrentStoreState } from "@/services/store/store.state";
import { MERCHANT_STATUS } from "@/utils/enums";
import { emailRegex } from "@/utils/regex";
import { Alert, DatePicker, Input, Select, Switch, Typography } from "antd";
import { isEmpty, omit } from "lodash";
import React, { FC, useEffect, useMemo, useState } from "react";
import { Controller, useFormContext } from "react-hook-form";
import { useRecoilValue } from "recoil";
import IdentifyVerificationModal from "./IdentifyVerificationModal";

interface RepresentativeInfoProps {
  onSameOwner?: () => void;
}

const RepresentativeInfo: FC<RepresentativeInfoProps> = ({ onSameOwner }) => {
  const store = useRecoilValue(CurrentStoreState);
  const { control, watch } = useFormContext();

  const watchedValues = watch("representativeInfo");

  const [uploadDocumentText, setUploadDocumentText] =
    useState("Upload document");

  const { data: countries, isLoading: countriesLoading } = useGetCountriesQuery(
    {
      refetchOnWindowFocus: false,
    }
  );

  const isEmptyOwner = useMemo(() => {
    return isEmpty(omit(store?.setting?.kycMetadata?.ownerInfo, ["id"]));
  }, [store?.setting?.kycMetadata?.ownerInfo]);

  useEffect(() => {
    if (isEmptyOwner && watchedValues?.isSameOwner) {
      // onSameOwner?.();
    }
  }, [isEmptyOwner, onSameOwner, watchedValues?.isSameOwner]);

  return (
    <>
      <Controller
        control={control}
        name="representativeInfo.isSameOwner"
        render={({ field }) => {
          return (
            <div className="flex gap-2 items-center">
              <Switch
                {...field}
                checked={field.value}
                id="isSameOwner"
                onChange={(e) => {
                  field.onChange(e);
                  if (e && isEmptyOwner) {
                    onSameOwner?.();
                  }
                }}
              />
              <label htmlFor="isSameOwner">Use owner information</label>
            </div>
          );
        }}
      />
      {watchedValues?.isSameOwner ? (
        <></>
      ) : (
        <div className="grid gap-2">
          <div className="grid gap-1">
            <Typography.Text strong>
              Upload document<span className="text-red-500">*</span>
            </Typography.Text>{" "}
            {store?.setting?.kycMetadata?.representativeInfo?.verification
              ?.status === "verified" && (
              <Alert
                type="success"
                message="Document has been verified. You can skip this submit"
              />
            )}
            <IdentifyVerificationModal
              actionText={uploadDocumentText}
              type="representative"
              onSubmitted={() => {
                setUploadDocumentText("Reupload document");
              }}
            />
          </div>

          <div className="grid gap-1">
            <div />
            <Typography.Text strong>
              First name<span className="text-red-500">*</span>
            </Typography.Text>
            <Controller
              name="representativeInfo.firstName"
              control={control}
              defaultValue=""
              rules={{ required: "First name is required" }}
              render={({ field, fieldState: { error } }) => {
                return (
                  <>
                    <Input {...field} placeholder="First Name" />
                    <ErrorText message={error?.message} />
                  </>
                );
              }}
            />
          </div>

          <div className="grid gap-1">
            <Typography.Text strong>
              Last name<span className="text-red-500">*</span>
            </Typography.Text>
            <Controller
              name="representativeInfo.lastName"
              control={control}
              rules={{ required: "Last name is required" }}
              render={({ field, fieldState: { error } }) => (
                <>
                  <Input {...field} placeholder="Last Name" />
                  <ErrorText message={error?.message} />
                </>
              )}
            />
          </div>

          <div className="grid gap-1">
            <Typography.Text strong>
              ID Number<span className="text-red-500">*</span>
            </Typography.Text>
            <Controller
              name="representativeInfo.idNumber"
              control={control}
              rules={{ required: "ID number is required" }}
              render={({ field, fieldState: { error } }) => (
                <>
                  <Input {...field} placeholder="ID Number" />
                  <ErrorText message={error?.message} />
                </>
              )}
            />
          </div>

          <div className="grid gap-1">
            <Typography.Text strong>
              Date of birth<span className="text-red-500">*</span>
            </Typography.Text>
            <Controller
              name="representativeInfo.dob"
              control={control}
              rules={{ required: "Date of birth is required" }}
              render={({ field, fieldState: { error } }) => (
                <>
                  <DatePicker
                    {...field}
                    format="DD/MM/YYYY"
                    className="w-full"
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
              name="representativeInfo.email"
              control={control}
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
              name="representativeInfo.phone.number"
              control={control}
              rules={{ required: "Phone is required" }}
              render={({ field, fieldState: { error } }) => (
                <>
                  <Input
                    {...field}
                    placeholder="Phone"
                    addonBefore={
                      <Controller
                        name="representativeInfo.phone.dial"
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
                                      country.statusId ===
                                      MERCHANT_STATUS.ACTIVE
                                  )
                                  ?.map((country: ICountry) => ({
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
                  />
                  <ErrorText message={error?.message} />
                </>
              )}
            />
          </div>

          <div className="grid gap-1">
            <Typography.Text strong>
              Gender<span className="text-red-500">*</span>
            </Typography.Text>
            <Controller
              name="representativeInfo.gender"
              control={control}
              rules={{ required: "Phone is required" }}
              render={({ field, fieldState: { error } }) => (
                <>
                  <Select
                    {...field}
                    className="w-full"
                    placeholder="Select gender"
                    options={[
                      { label: "Male", value: "male" },
                      { label: "Female", value: "female" },
                    ]}
                  />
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
              name="representativeInfo.address.line1"
              control={control}
              rules={{
                required: "Address is required",
              }}
              render={({ field, fieldState: { error } }) => (
                <>
                  <Input
                    {...field}
                    placeholder="Address"
                    // loading={isLoading}
                    // filterOption={false}
                    // showSearch
                    // options={addresses?.map((address: any) => ({
                    //   ...address,
                    //   label: address.description,
                    //   value: address.place_id,
                    // }))}
                    // onSearch={searchDebounceCallback}
                    // onChange={(value) => {
                    //   field.onChange(value);

                    //   // const suburb =
                    // }}
                  />
                  <ErrorText message={error?.message} />
                </>
              )}
            />
          </div>

          <div className="grid gap-1">
            <Typography.Text strong>Line 2</Typography.Text>{" "}
            <Controller
              name="representativeInfo.address.line2"
              control={control}
              render={({ field, fieldState: { error } }) => (
                <>
                  <Input {...field} placeholder="Line 2" />
                  <ErrorText message={error?.message} />
                </>
              )}
            />
          </div>

          <>
            {watchedValues?.businessInfo?.country !== "VN" && (
              <>
                <div className="grid gap-1">
                  <Typography.Text strong>
                    City<span className="text-red-500">*</span>
                  </Typography.Text>{" "}
                  <Controller
                    name="representativeInfo.address.suburb"
                    control={control}
                    rules={{
                      required: "City is required",
                    }}
                    render={({ field, fieldState: { error } }) => (
                      <>
                        <Input {...field} placeholder="City" />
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
                    name="representativeInfo.address.state"
                    control={control}
                    rules={{
                      required: "State is required",
                    }}
                    render={({ field, fieldState: { error } }) => (
                      <>
                        <Input {...field} placeholder="State" />
                        <ErrorText message={error?.message} />
                      </>
                    )}
                  />
                </div>
              </>
            )}
          </>

          <div className="grid gap-1">
            <Typography.Text strong>
              Postal code<span className="text-red-500">*</span>
            </Typography.Text>{" "}
            <Controller
              name="representativeInfo.address.postalCode"
              control={control}
              rules={{
                required: "Postal code is required",
              }}
              render={({ field, fieldState: { error } }) => (
                <>
                  <Input {...field} placeholder="Postal code" />
                  <ErrorText message={error?.message} />
                </>
              )}
            />
          </div>
        </div>
      )}
    </>
  );
};

export default RepresentativeInfo;
