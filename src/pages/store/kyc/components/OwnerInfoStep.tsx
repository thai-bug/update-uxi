import ErrorText from "@/components/helpers/ErrorText";
// import { useGetKYCRequirements } from "@/hooks/kyc";
import { useGetCountriesQuery, useGetGeoCodeQuery } from "@/hooks/setting";
import { ICountry } from "@/services/setting";
import { CurrentStoreState } from "@/services/store/store.state";
import { emailRegex } from "@/utils/regex";
import { Alert, DatePicker, Input, Select, Typography } from "antd";
import { get } from "lodash";
import { useEffect, useState } from "react";
import { Controller, useFormContext } from "react-hook-form";
import { useRecoilValue } from "recoil";
import IdentifyVerificationModal from "./IdentifyVerificationModal";
import { MERCHANT_STATUS } from "@/utils/enums";
// import { useGetKYCRequirements } from "@/hooks/kyc";

const OwnerInfoStep = () => {
  const store = useRecoilValue(CurrentStoreState);
  const { control, setValue, watch } = useFormContext();
  const watchedValues = watch();

  const { data: countries, isLoading: countriesLoading } = useGetCountriesQuery(
    {
      refetchOnWindowFocus: false,
    }
  );

  // const { data: requirements } = useGetKYCRequirements({
  //   refetchOnWindowFocus: false,
  //   enabled: !!store?.id,
  // });

  // const requiredPastDue = useMemo(() => {
  //   return get(requirements, "requirements.past_due", []);
  // }, [requirements]);
  const [uploadDocumentText, setUploadDocumentText] =
    useState("Upload document");

  // const [searchAddress, setSearchAddress] = useState(
  //   store?.setting?.kycMetadata?.ownerInfo?.address?.line1
  // );

  // const searchDebounceCallback = useDebounceCallback(setSearchAddress, 800);

  // const { data: addresses, isLoading } = useGetAddressesQuery(
  //   {
  //     address: searchAddress,
  //     country: watchedValues?.businessInfo?.country,
  //   },
  //   {
  //     refetchOnWindowFocus: false,
  //     enabled: !!watchedValues?.businessInfo?.country && !!searchAddress,
  //   }
  // );

  const { data: geoCode } = useGetGeoCodeQuery(
    {
      placeId: watchedValues?.ownerInfo?.address?.placeId,
      country: watchedValues?.businessInfo?.country,
    },
    {
      refetchOnWindowFocus: false,
      enabled:
        !!watchedValues?.ownerInfo?.address?.placeId &&
        watchedValues?.businessInfo?.country !== "VN",
    }
  );

  // const isRequiredAddress = useMemo(() => {
  //   return (
  //     requiredPastDue?.filter((field: any) =>
  //       field?.includes("individual.address")
  //     )?.length > 0
  //   );
  // }, [requiredPastDue]);

  // const isRequiredDOB = useMemo(() => {
  //   return (
  //     requiredPastDue?.filter((field: any) => field?.includes("individual.dob"))
  //       ?.length > 0
  //   );
  // }, [requiredPastDue]);

  // const isRequiredName = useMemo(() => {
  //   return (
  //     requiredPastDue?.filter(
  //       (field: any) =>
  //         field?.includes("individual.first_name") ||
  //         field?.includes("individual.last_name")
  //     )?.length > 0
  //   );
  // }, [requiredPastDue]);

  // const isRequiredPhone = useMemo(() => {
  //   return (
  //     requiredPastDue?.filter((field: any) =>
  //       field?.includes("individual.phone")
  //     )?.length > 0
  //   );
  // }, [requiredPastDue]);

  useEffect(() => {
    if (!geoCode) {
      return;
    }

    setValue("ownerInfo.address.line1", geoCode?.formatted_address);
    const address_components = get(geoCode, "address_components", []);

    setValue(
      "ownerInfo.address.suburb",
      address_components?.find((item: any) =>
        item.types.includes("administrative_area_level_2")
      )?.short_name
    );
    setValue(
      "ownerInfo.address.state",
      address_components?.find((item: any) =>
        item.types.includes("administrative_area_level_1")
      )?.short_name
    );
    setValue(
      "ownerInfo.address.postalCode",
      address_components?.find((item: any) =>
        item.types.includes("postal_code")
      )?.short_name
    );
  }, [geoCode, setValue]);

  useEffect(() => {
    if (
      store?.setting?.kycMetadata?.ownerInfo?.verification?.status ===
      "verified"
    ) {
      setUploadDocumentText("Replace document");
    }
  }, [store?.setting?.kycMetadata?.ownerInfo?.verification?.status]);

  return (
    <>
      <div className="grid gap-2">
        <div className="grid gap-1">
          <Typography.Text strong>
            Upload document<span className="text-red-500">*</span>
          </Typography.Text>{" "}
          {store?.setting?.kycMetadata?.ownerInfo?.verification?.status ===
            "verified" && (
            <Alert
              type="success"
              message="Document has been verified. You can skip this submit"
            />
          )}
          <IdentifyVerificationModal
            actionText={uploadDocumentText}
            type="owner"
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
            name="ownerInfo.firstName"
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
            name="ownerInfo.lastName"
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
            name="ownerInfo.idNumber"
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
            name="ownerInfo.dob"
            control={control}
            rules={{ required: "Date of birth is required" }}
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
            Email<span className="text-red-500">*</span>
          </Typography.Text>
          <Controller
            name="ownerInfo.email"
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
            name="ownerInfo.phone.number"
            control={control}
            rules={{ required: "Phone is required" }}
            render={({ field, fieldState: { error } }) => (
              <>
                <Input
                  {...field}
                  placeholder="Phone"
                  addonBefore={
                    <Controller
                      name="ownerInfo.phone.dial"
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
            name="ownerInfo.gender"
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
            name="ownerInfo.address.line1"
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
            name="ownerInfo.address.line2"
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
                  name="ownerInfo.address.suburb"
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
                  name="ownerInfo.address.state"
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
            name="ownerInfo.address.postalCode"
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

        {/* <div className="grid gap-1">
        <Typography.Text strong>
          ID Front<span className="text-red-500">*</span>
        </Typography.Text>
        <Controller
          name="ownerInfo.verification.document.frontFile"
          control={control}
          rules={{ required: "Front of ID is required" }} // Uncomment if required
          render={({ field, fieldState: { error } }) => (
            <>
              <Upload
                {...field}
                name="file"
                headers={UploadHeaders}
                accept="image/*,application/pdf"
                maxCount={1}
                action={`${
                  import.meta.env.VITE_MERCHANT_ADMIN_API_URL
                }/api/v1/files/org-documents?provider=stripe&storeId=${
                  store?.id
                }&purpose=identity_document`}
                fileList={[
                  watchedValues?.ownerInfo?.verification?.document?.frontFile,
                ]?.filter((item) => !!item && item?.status !== "removed")}
                onChange={(info: any) => {
                  setValue("ownerInfo.verification.document.frontFile", {
                    ...info.file,
                    thumbUrl:
                      get(info, "file.response.url") ||
                      get(info, "file.response.fileLink"),
                  });
                  const fileId = get(info, "file.response.id");
                  setValue("ownerInfo.verification.document.front", fileId);
                }}
                onRemove={() => {
                  setValue(
                    "ownerInfo.verification.document.frontFile",
                    undefined
                  );
                  resetField(
                    "ownerInfo.verification.document.front",
                    undefined
                  );

                  setValue("ownerInfo.verification.document.frontFile", null);
                  setValue("ownerInfo.verification.document.front", null);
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
          ID Back<span className="text-red-500">*</span>
        </Typography.Text>
        <Controller
          name="ownerInfo.verification.document.backFile"
          control={control}
          rules={{ required: "Back of ID is required" }} // Uncomment if required
          render={({ field, fieldState: { error } }) => (
            <>
              <Upload
                {...field}
                name="file"
                className="avatar-uploader"
                headers={UploadHeaders}
                accept="image/*,application/pdf"
                maxCount={1}
                action={`${
                  import.meta.env.VITE_MERCHANT_ADMIN_API_URL
                }/api/v1/files/org-documents?provider=stripe&storeId=${
                  store?.id
                }&purpose=identity_document`}
                fileList={[
                  watchedValues?.ownerInfo?.verification?.document?.backFile,
                ].filter((item) => !!item && item?.status !== "removed")}
                onChange={(info: any) => {
                  setValue("ownerInfo.verification.document.backFile", {
                    ...info.file,
                    thumbUrl:
                      get(info, "file.response.url") ||
                      get(info, "file.response.fileLink"),
                  });
                  const fileId = get(info, "file.response.id");
                  setValue("ownerInfo.verification.document.back", fileId);
                }}
                onRemove={() => {
                  setValue("ownerInfo.verification.document.backFile", null);
                  setValue("ownerInfo.verification.document.back", null);
                }}
                listType="picture"
              >
                <Button icon={<UploadOutlined />}>Upload Front</Button>
              </Upload>

              <ErrorText message={error?.message} />
            </>
          )}
        />
      </div> */}

        {/* <Form.Item label="Owner Name (DBA, optional)">
                <Controller
                  name="ownerName"
                  control={control}
                  render={({ field }) => (
                    <Input {...field} placeholder="Owner Name" />
                  )}
                />
              </Form.Item>
              <Form.Item label="EIN (optional)">
                <Controller
                  name="ein"
                  control={control}
                  render={({ field }) => <Input {...field} placeholder="EIN" />}
                />
              </Form.Item> */}
      </div>{" "}
    </>
  );
};

export default OwnerInfoStep;
