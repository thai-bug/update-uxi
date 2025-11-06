import ErrorText from "@/components/helpers/ErrorText";
import { useGetAddressesQuery, useGetCountriesQuery } from "@/hooks/setting";
import { ICountry } from "@/services/setting";
import { sendOTP, submitBusinessProfile } from "@/services/store/store.api";
import { CurrentStoreState } from "@/services/store/store.state";
import { CurrentUserState } from "@/services/user/user.state";
import { dayjs } from "@/utils/dayjs";
import { useMutation } from "@tanstack/react-query";
import {
  Button,
  DatePicker,
  Divider,
  Input,
  message,
  Modal,
  Select,
  Typography,
} from "antd";
import { cloneDeep, get, omit } from "lodash";
import { FC, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useRecoilValue } from "recoil";
import { useDebounceCallback } from "usehooks-ts";
import { IconArrowLeft } from "@tabler/icons-react";

import { uploadDocument } from "@/services/files/file.api";
import CustomUpload from "@/components/helpers/CustomUpload";
import { AUS_STATES } from "@/services/base/base.enum";
// import VerificationSession from "./VerificationSession";
// import { useGetRoutingBanksQuery } from "@/hooks/setting/useGetRoutingBanksQuery";

interface VerifyProfileFormModalProps {
  open?: boolean;
  onClose?: () => void;
  onSuccess?: () => void;
}

const VerifyProfileFormModal: FC<VerifyProfileFormModalProps> = ({
  open,
  onClose,
  onSuccess,
}) => {
  const user = useRecoilValue(CurrentUserState);
  const store = useRecoilValue(CurrentStoreState);

  const [isSentOTP, setIsSentOTP] = useState<boolean>(false);
  const [identity, setIdentity] = useState<string>("");

  const {
    control,
    formState: { errors },
    handleSubmit,
    setValue,
    reset,
    watch,
  }: any = useForm<any>();

  const watchedValues = watch();

  const [searchAddresses, setSearchAddresses] = useState("");
  const searchAddressesDebounceCallback = useDebounceCallback(
    setSearchAddresses,
    800
  );

  const [searchCompanyAddresses, setSearchCompanyAddresses] = useState("");
  const searchCompanyAddressesDebounceCallback = useDebounceCallback(
    setSearchCompanyAddresses,
    800
  );
  const ownerIdentificationDocument = useRef<any[]>([]);
  const ownerProofOfAddressDocument = useRef<any[]>([]);
  const companyIncorporationCertificateDocument = useRef<any[]>([]);
  const companyProofOfAddressDocument = useRef<any[]>([]);

  // const [searchRoutingNumber, setSearchRoutingNumber] = useState("");
  // const searchRoutingNumberDebounceCallback = useDebounceCallback(
  //   setSearchRoutingNumber,
  //   800
  // );

  const submitRef = useRef<HTMLButtonElement>(null);

  const { data: countries } = useGetCountriesQuery({
    refetchOnWindowFocus: false,
  });

  const { data: addresses } = useGetAddressesQuery(
    {
      address: searchAddresses,
      country: user?.country,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!user?.country && !!searchAddresses,
    }
  );

  const { data: companyAddresses } = useGetAddressesQuery(
    {
      address: searchCompanyAddresses,
      country: store?.setting?.country,
    },
    {
      refetchOnWindowFocus: false,
      enabled:
        !!(watchedValues?.company?.country || store?.setting?.country) &&
        !!searchCompanyAddresses,
    }
  );

  const countryOfCompany = useMemo(() => {
    if (!countries?.length) {
      return;
    }
    const country = countries?.find(
      (country: ICountry) => country?.iso === store?.setting?.country
    );

    setValue("company.country", country);

    return country;
  }, [countries, setValue, store?.setting?.country]);

  const countryOfOwner = useMemo(() => {
    const country = countries?.find(
      (country: ICountry) => country?.iso === user?.country
    );

    return country;
  }, [countries, user?.country]);

  const verifyProfileMutation = useMutation({
    mutationKey: ["business-profile"],
    mutationFn: submitBusinessProfile,
    onError(error: any) {
      message.error(
        error?.response?.data?.message || "Submit business profile failed"
      );
    },
    onSuccess() {
      onSuccess?.();
      reset();
      message.success("Submit profile successfully");
      // const values = cloneDeep(watchedValues);

      // createBankAccount.mutate({
      //   data: values?.bankAccount,
      //   storeId: store?.id as string,
      // });

      // setClientSecret(data.client_secret);
    },
  });

  const sendOTPSubmitProfileMutation = useMutation({
    mutationKey: ["sendOTPBankTransfer", store?.id],
    mutationFn: sendOTP,
    onSuccess() {
      setIsSentOTP(true);
      message.success("OTP sent successfully");
    },
    onError(error: any) {
      message.error(error?.response?.data?.message || "Send OTP failed");
    },
  });

  // const createBankAccountMutation = useMutation({
  //   mutationKey: ["createBankAccount"],
  //   mutationFn: createBankAccount,
  //   onSuccess() {
  //     reset();
  //     setIsSentOTP(false);
  //     setIdentity("");
  //   },
  //   onError(error: any) {
  //     message.error(
  //       error?.response?.data?.message || "Create bank account failed"
  //     );
  //   },
  // });

  const onVerify = useCallback(
    (otp: string) => {
      const values = omit(cloneDeep(watchedValues), "bankAccount");

      let companyPhoneNumber = values?.company?.phoneNumber;
      if (companyPhoneNumber?.charAt(0) === "0") {
        companyPhoneNumber = companyPhoneNumber?.substr(1);
      }

      companyPhoneNumber = `+${countryOfCompany?.phoneCode}${companyPhoneNumber}`;

      const requestPayload = {
        owner: {
          ...values?.owner,
          country: countryOfOwner,
          dob: values?.owner?.dob?.format("DD/MM/YYYY"),
        },
        company: {
          ...values?.company,
          country: countryOfCompany,
          phoneNumber: companyPhoneNumber,
          incorporationDate:
            values?.company?.incorporationDate?.format("DD/MM/YYYY"),
        },
        storeSlug: store?.slug,
        otp,
        identity,
      };

      verifyProfileMutation.mutate(requestPayload);
    },
    [
      countryOfCompany,
      countryOfOwner,
      identity,
      store?.slug,
      verifyProfileMutation,
      watchedValues,
    ]
  );

  useEffect(() => {
    if (!open) {
      return;
    }
    if (store?.setting?.businessProfile) {
      reset(store?.setting?.businessProfile);
      setValue(
        "owner.dob",
        dayjs(
          store?.setting?.businessProfile?.owner?.dob,
          "DD/MM/YYYY"
        )?.isValid()
          ? dayjs(store?.setting?.businessProfile?.owner?.dob, "DD/MM/YYYY")
          : null
      );
      setValue(
        "company.incorporationDate",
        dayjs(
          store?.setting?.businessProfile?.company?.incorporationDate,
          "DD/MM/YYYY"
        )?.isValid()
          ? dayjs(
              store?.setting?.businessProfile?.company?.incorporationDate,
              "DD/MM/YYYY"
            )
          : null
      );

      setValue(
        "company.phoneNumber",
        get(store?.setting?.businessProfile, "company.phoneNumber")?.replace(
          get(
            store?.setting?.businessProfile,
            "company.countryOfCompany.phoneCode",
            "+61"
          ),
          ""
        )
      );

      setSearchAddresses(
        get(store?.setting?.businessProfile, "owner.address") || ""
      );
      setSearchCompanyAddresses(
        get(store?.setting?.businessProfile, "company.address") || ""
      );

      ownerIdentificationDocument.current = [
        {
          originFileObj: {
            uid: get(
              store?.setting?.businessProfile,
              "owner.identificationDocumentId"
            ),
            url: get(
              store?.setting?.businessProfile,
              "owner.identificationDocumentUrl"
            ),

            type: get(
              store?.setting?.businessProfile,
              "owner.identificationDocumentType"
            ),
          },
          thumbUrl: get(
            store?.setting?.businessProfile,
            "owner.identificationDocumentUrl"
          ),
        },
      ];

      ownerProofOfAddressDocument.current = [
        {
          originFileObj: {
            uid: get(
              store?.setting?.businessProfile,
              "owner.proofOfAddressDocumentId"
            ),
            url: get(
              store?.setting?.businessProfile,
              "owner.proofOfAddressDocumentUrl"
            ),
            type: get(
              store?.setting?.businessProfile,
              "owner.proofOfAddressDocumentType"
            ),
          },
          thumbUrl: get(
            store?.setting?.businessProfile,
            "owner.proofOfAddressDocumentUrl"
          ),
        },
      ];

      companyIncorporationCertificateDocument.current = [
        {
          originFileObj: {
            uid: get(
              store?.setting?.businessProfile,
              "company.incorporationCertificateDocumentId"
            ),
            url: get(
              store?.setting?.businessProfile,
              "company.incorporationCertificateDocumentUrl"
            ),
            type: get(
              store?.setting?.businessProfile,
              "company.incorporationCertificateDocumentType"
            ),
          },
          thumbUrl: get(
            store?.setting?.businessProfile,
            "company.incorporationCertificateDocumentUrl"
          ),
        },
      ];

      companyProofOfAddressDocument.current = [
        {
          originFileObj: {
            uid: get(
              store?.setting?.businessProfile,
              "company.proofOfAddressDocumentId"
            ),
            url: get(
              store?.setting?.businessProfile,
              "company.proofOfAddressDocumentUrl"
            ),
            type: get(
              store?.setting?.businessProfile,
              "company.proofOfAddressDocumentType"
            ),
          },
          thumbUrl: get(
            store?.setting?.businessProfile,
            "company.proofOfAddressDocumentUrl"
          ),
        },
      ];
    }
  }, [reset, setValue, store?.setting?.businessProfile, open]);

  return (
    <Modal
      title="Verify profile"
      open={open}
      onCancel={() => {
        onClose?.();
        reset({});
        setValue("owner.dob", null);
        setValue("company.incorporationDate", null);
      }}
      onOk={() => submitRef?.current?.click()}
      okText="Send OTP"
      confirmLoading={
        verifyProfileMutation.isPending ||
        sendOTPSubmitProfileMutation.isPending
      }
      width={700}
      footer={(e) => {
        if (isSentOTP) {
          return null;
        }

        return e;
      }}
    >
      <>
        {!isSentOTP && (
          <form
            onSubmit={handleSubmit(() => {
              sendOTPSubmitProfileMutation.mutate({
                storeId: store?.id,
              });
            })}
            autoComplete="off"
          >
            <Typography.Text strong className="text-lg">
              User information
            </Typography.Text>
            <br />

            <div className="grid gap-2 grid-cols-1 md:grid-cols-2">
              <div className="grid gap-1">
                <Typography.Text strong>First name</Typography.Text>
                <Controller
                  defaultValue={user?.firstName}
                  control={control}
                  name={"owner.firstName"}
                  rules={{
                    required: "This field is required",
                  }}
                  render={({ field }) => (
                    <>
                      <Input {...field} placeholder="First name" disabled />
                      <ErrorText>{errors?.owner?.firstName?.message}</ErrorText>
                    </>
                  )}
                />
              </div>
              <div className="grid gap-1">
                <Typography.Text strong>Last name</Typography.Text>
                <Controller
                  defaultValue={user?.lastName}
                  control={control}
                  name={"owner.lastName"}
                  rules={{
                    required: "This field is required",
                  }}
                  render={({ field }) => (
                    <>
                      <Input {...field} placeholder="Last name" disabled />
                      <ErrorText>{errors?.owner?.lastName?.message}</ErrorText>
                    </>
                  )}
                />
              </div>

              <div className="grid gap-1">
                <Typography.Text strong>Email</Typography.Text>
                <Controller
                  defaultValue={user?.email}
                  control={control}
                  name={"owner.email"}
                  rules={{
                    required: "This field is required",
                    validate: (e) => {
                      if (!!e && !/^\S+@\S+\.\S+$/.test(e)) {
                        return "Invalid email";
                      }
                    },
                  }}
                  render={({ field }) => (
                    <>
                      <Input {...field} placeholder="Email@dev.io" disabled />
                      {errors?.owner?.email && (
                        <ErrorText>{errors?.owner?.email?.message}</ErrorText>
                      )}
                    </>
                  )}
                />
              </div>

              <div className="grid gap-1">
                <Typography.Text strong>Phone number</Typography.Text>
                <Controller
                  defaultValue={user?.phoneNumber}
                  control={control}
                  name={"owner.phoneNumber"}
                  rules={{
                    required: "This field is required",
                  }}
                  render={({ field }) => (
                    <>
                      <Input {...field} placeholder="Phone number" disabled />{" "}
                      <ErrorText>
                        {errors?.owner?.phoneNumber?.message}
                      </ErrorText>
                    </>
                  )}
                />
              </div>

              <div className="grid gap-1">
                <Typography.Text strong>Country</Typography.Text>
                <Controller
                  defaultValue={user?.country}
                  control={control}
                  name={"owner.country"}
                  rules={{
                    required: "This field is required",
                  }}
                  render={({ field }) => (
                    <>
                      <Select
                        {...field}
                        placeholder="Country"
                        options={countries?.map((c: ICountry) => ({
                          value: c.iso,
                          label: c.name,
                        }))}
                        disabled
                      />{" "}
                      <ErrorText>
                        {errors?.phoneNumber?.country?.message}
                      </ErrorText>
                    </>
                  )}
                />
              </div>

              <div className="grid gap-1">
                <Typography.Text strong>Address</Typography.Text>
                <Controller
                  control={control}
                  name={"owner.placeId"}
                  rules={{
                    required: "This field is required",
                  }}
                  render={({ field }) => (
                    <>
                      <Select
                        {...field}
                        placeholder="Address"
                        filterOption={false}
                        showSearch
                        onSearch={searchAddressesDebounceCallback}
                        options={addresses?.map((address: any) => ({
                          data: address,
                          label: address.description,
                          value: address.place_id,
                        }))}
                        onChange={(address, options: any) => {
                          field.onChange(address);
                          setValue("owner.address", options?.label);
                          const city = get(options, "data.terms[2].value");
                          setValue("owner.city", city);

                          const state = get(options, "data.terms[3].value");
                          setValue("owner.state", state);

                          const country = get(options, "data.terms[4].value");
                          if (country?.toLowerCase() === "australia") {
                            setValue(
                              "owner.stateName",
                              AUS_STATES.find((s: any) => s.value === state)
                                ?.label
                            );
                          }
                        }}
                        status={errors.owner?.placeId && "error"}
                      />
                      <ErrorText message={errors.owner?.placeId?.message} />
                    </>
                  )}
                />
              </div>

              <div className="grid gap-1">
                <Typography.Text strong>City</Typography.Text>
                <Controller
                  control={control}
                  name={"owner.city"}
                  render={({ field }) => (
                    <Input {...field} placeholder="City" disabled />
                  )}
                />
              </div>

              <div className="grid gap-1">
                <Typography.Text strong>State</Typography.Text>
                <Controller
                  control={control}
                  name={"owner.state"}
                  render={({ field }) => (
                    <Input {...field} placeholder="State" disabled />
                  )}
                />
              </div>

              <div className="grid gap-1">
                <Typography.Text strong>Postal code</Typography.Text>
                <Controller
                  control={control}
                  name={"owner.postalCode"}
                  rules={{
                    required: "This field is required",
                  }}
                  render={({ field }) => (
                    <>
                      <Input
                        {...field}
                        placeholder="Postal code"
                        status={errors.owner?.postalCode && "error"}
                      />
                      <ErrorText message={errors.owner?.postalCode?.message} />
                    </>
                  )}
                />
              </div>

              <div className="grid gap-1">
                <Typography.Text strong>
                  Government ID (TFN Number)
                </Typography.Text>
                <Controller
                  control={control}
                  name={"owner.governmentId"}
                  rules={{
                    required: "This field is required",
                  }}
                  render={({ field }) => (
                    <>
                      <Input
                        {...field}
                        placeholder="Government ID"
                        status={errors.owner?.governmentId && "error"}
                      />
                      <ErrorText
                        message={errors.owner?.governmentId?.message}
                      />
                    </>
                  )}
                />
              </div>

              {watchedValues?.owner?.country === "AU" && (
                <>
                  <div className="grid gap-1">
                    <Typography.Text strong>
                      Driver license number
                    </Typography.Text>
                    <Controller
                      control={control}
                      name={"owner.driverLicenseNumber"}
                      rules={{
                        required: "This field is required",
                      }}
                      render={({ field }) => (
                        <>
                          <Input
                            {...field}
                            placeholder="Driver license number"
                            status={
                              errors.owner?.driverLicenseNumber && "error"
                            }
                          />
                          <ErrorText
                            message={errors.owner?.driverLicenseNumber?.message}
                          />
                        </>
                      )}
                    />
                  </div>

                  <div className="grid gap-1">
                    <Typography.Text strong>
                      Driver license state
                    </Typography.Text>

                    <Controller
                      control={control}
                      name={"owner.driverLicenseState"}
                      rules={{
                        required: "This field is required",
                      }}
                      render={({ field }) => (
                        <>
                          <Select
                            {...field}
                            placeholder="Driver license state"
                            options={[
                              { value: "NSW" },
                              { value: "VIC" },
                              { value: "QLD" },
                              { value: "WA" },
                              { value: "SA" },
                              { value: "TAS" },
                              { value: "ACT" },
                              { value: "NT" },
                            ]}
                            status={errors.owner?.driverLicenseState && "error"}
                          />
                          <ErrorText
                            message={errors.owner?.driverLicenseState?.message}
                          />
                        </>
                      )}
                    />
                  </div>
                </>
              )}

              <div className="grid gap-1">
                <Typography.Text strong>DOB</Typography.Text>
                <Controller
                  control={control}
                  name={"owner.dob"}
                  rules={{
                    validate: (e) => {
                      if (!e) {
                        return "This field is required";
                      }
                    },
                  }}
                  render={({ field }) => (
                    <>
                      <DatePicker
                        {...field}
                        placeholder="Date of birth"
                        format={{
                          format: "DD/MM/YYYY",
                          type: "mask",
                        }}
                        disabledDate={(current) => {
                          return current && current > dayjs();
                        }}
                        status={errors.owner?.dob && "error"}
                      />
                      <ErrorText message={errors?.owner?.dob?.message} />
                    </>
                  )}
                />
              </div>

              <div className="col-start-1">
                <Typography.Text strong>
                  Identification Document
                </Typography.Text>

                <Controller
                  control={control}
                  rules={{
                    required: "This field is required",
                  }}
                  name={"owner.identificationDocumentId"}
                  render={({ field }) => (
                    <>
                      <CustomUpload
                        uploadCallback={uploadDocument}
                        fileName="ownerIdentificationDocumentId"
                        accept="image/jpeg, image/png, image/jpg, application/pdf"
                        onUploaded={(e) => {
                          field.onChange(e.id);
                          setValue(
                            "owner.identificationDocumentUrl",
                            e.fileLink
                          );
                          setValue("owner.identificationDocumentType", e.type);
                          ownerIdentificationDocument.current = [
                            {
                              originFileObj: {
                                uid: e.id,
                                url: e.fileLink,
                                type: e.type,
                              },
                              thumbUrl: e.fileLink,
                            },
                          ];
                        }}
                        maxCount={1}
                        onRemove={() => {
                          setValue("owner.identificationDocumentUrl", "");
                          setValue("owner.identificationDocumentType", "");
                          field.onChange("");
                          ownerIdentificationDocument.current = [];
                        }}
                        filesList={ownerIdentificationDocument?.current?.filter(
                          (item) => {
                            return !!item?.originFileObj?.uid;
                          }
                        )}
                      />
                      <ErrorText
                        message={
                          errors?.owner?.identificationDocumentId?.message
                        }
                      />
                    </>
                  )}
                />
              </div>

              <div className="col-start-1">
                <Typography.Text strong>Proof of address</Typography.Text>

                <Controller
                  control={control}
                  rules={{
                    required: "This field is required",
                  }}
                  name={"owner.proofOfAddressDocumentId"}
                  render={({ field }) => (
                    <>
                      <CustomUpload
                        uploadCallback={uploadDocument}
                        fileName="ownerProofOfAddressDocument"
                        accept="image/jpeg, image/png, image/jpg, application/pdf"
                        onUploaded={(e) => {
                          field.onChange(e.id);

                          setValue(
                            "owner.proofOfAddressDocumentUrl",
                            e.fileLink
                          );
                          setValue("owner.proofOfAddressDocumentType", e.type);

                          ownerProofOfAddressDocument.current = [
                            {
                              originFileObj: {
                                uid: e.id,
                                url: e.fileLink,
                                type: e.type,
                              },
                              thumbUrl: e.fileLink,
                            },
                          ];
                        }}
                        maxCount={1}
                        onRemove={() => {
                          setValue("owner.proofOfAddressDocumentUrl", "");
                          setValue("owner.proofOfAddressDocumentType", "");
                          field.onChange("");
                          ownerProofOfAddressDocument.current = [];
                        }}
                        filesList={ownerProofOfAddressDocument?.current?.filter(
                          (item) => {
                            return !!item?.originFileObj?.uid;
                          }
                        )}
                      />
                      <ErrorText
                        message={
                          errors?.owner?.ownerProofOfAddressDocumentId?.message
                        }
                      />
                    </>
                  )}
                />
              </div>
            </div>

            <Divider />

            <Typography.Text strong className="text-lg">
              Company
            </Typography.Text>

            <div className="grid gap-2 md:grid-cols-2">
              <div className="grid gap-1">
                <Typography.Text strong>Name</Typography.Text>
                <Controller
                  control={control}
                  name={"company.name"}
                  rules={{
                    required: "This field is required",
                  }}
                  render={({ field }) => (
                    <>
                      <Input
                        {...field}
                        placeholder="Name"
                        status={errors.company?.name && "error"}
                      />
                      <ErrorText message={errors?.company?.name?.message} />
                    </>
                  )}
                />
              </div>

              <div className="grid gap-1">
                <Typography.Text strong>Legal name</Typography.Text>
                <Controller
                  control={control}
                  name={"company.legalName"}
                  rules={{
                    required: "This field is required",
                  }}
                  render={({ field }) => (
                    <>
                      <Input
                        {...field}
                        placeholder="Legal name"
                        status={errors.company?.legalName && "error"}
                      />
                      <ErrorText
                        message={errors?.company?.legalName?.message}
                      />
                    </>
                  )}
                />
              </div>

              {open && (
                <div className="grid gap-1">
                  <Typography.Text strong>Incorporation date</Typography.Text>
                  <Controller
                    control={control}
                    name={"company.incorporationDate"}
                    rules={{
                      required: "This field is required",
                    }}
                    render={({ field }) => (
                      <>
                        <DatePicker
                          {...field}
                          placeholder="Incorporation date"
                          format={{
                            format: "DD/MM/YYYY",
                            type: "mask",
                          }}
                          disabledDate={(current) => {
                            return current && current > dayjs();
                          }}
                          status={errors.company?.incorporationDate && "error"}
                        />
                        <ErrorText
                          message={errors?.company?.incorporationDate?.message}
                        />
                      </>
                    )}
                  />
                </div>
              )}

              {store?.setting?.country === "AU" && (
                <div className="grid gap-1">
                  <Typography.Text strong>
                    Tax number (ABN Number)
                  </Typography.Text>
                  <Controller
                    control={control}
                    name={"company.taxNumber"}
                    rules={{
                      required: "This field is required",
                    }}
                    render={({ field }) => (
                      <>
                        <Input
                          {...field}
                          placeholder="Tax number"
                          status={errors.company?.taxNumber && "error"}
                        />
                        <ErrorText
                          message={errors?.company?.taxNumber?.message}
                        />
                      </>
                    )}
                  />
                </div>
              )}

              <div className="grid gap-1">
                <Typography.Text strong>Charge TAX ( GST ) </Typography.Text>
                <Controller
                  control={control}
                  name={"company.chargeTax"}
                  defaultValue={false}
                  render={({ field }) => (
                    <Select
                      {...field}
                      placeholder="Charge TAX"
                      options={[
                        { label: "Yes", value: true },
                        { label: "No", value: false },
                      ]}
                    />
                  )}
                />
              </div>

              <div className="grid gap-1">
                <Typography.Text strong>Country</Typography.Text>
                <Controller
                  control={control}
                  name={"company.country.iso"}
                  rules={{
                    required: "This field is required",
                  }}
                  defaultValue={store?.setting?.country}
                  render={({ field }) => (
                    <>
                      <Select
                        {...field}
                        disabled
                        placeholder="Country"
                        options={countries?.map((c: ICountry) => ({
                          value: c.iso,
                          label: c.name,
                        }))}
                        status={errors.company?.country && "error"}
                      />
                      <ErrorText message={errors?.company?.country?.message} />
                    </>
                  )}
                />
              </div>

              <div className="grid gap-1">
                <Typography.Text strong>Address</Typography.Text>
                <Controller
                  control={control}
                  name={"company.placeId"}
                  rules={{
                    required: "This field is required",
                  }}
                  render={({ field }) => (
                    <>
                      <Select
                        {...field}
                        placeholder="Address"
                        filterOption={false}
                        className="w-full !max-w-[320px]"
                        showSearch
                        onSearch={searchCompanyAddressesDebounceCallback}
                        options={companyAddresses?.map((address: any) => ({
                          data: address,
                          label: address.description,
                          value: address.place_id,
                        }))}
                        onChange={(address, options: any) => {
                          field.onChange(address);
                          setValue("company.address", options?.label);
                          const city = get(options, "data.terms[2].value");
                          setValue("company.city", city);

                          const state = get(options, "data.terms[3].value");
                          setValue("company.state", state);

                          const country = get(options, "data.terms[4].value");
                          if (country?.toLowerCase() === "australia") {
                            setValue(
                              "company.stateName",
                              AUS_STATES.find((s: any) => s.value === state)
                                ?.label
                            );
                          }
                        }}
                        status={errors.company?.placeId && "error"}
                      />
                      <ErrorText message={errors?.company?.placeId?.message} />
                    </>
                  )}
                />
              </div>

              <div className="grid gap-1">
                <Typography.Text strong>City</Typography.Text>
                <Controller
                  control={control}
                  name={"company.city"}
                  render={({ field }) => (
                    <Input {...field} placeholder="City" disabled />
                  )}
                />
              </div>

              <div className="grid gap-1">
                <Typography.Text strong>State</Typography.Text>
                <Controller
                  control={control}
                  name={"company.state"}
                  render={({ field }) => (
                    <Input {...field} placeholder="State" />
                  )}
                />
              </div>

              <div className="grid gap-1">
                <Typography.Text strong>Postal code</Typography.Text>
                <Controller
                  control={control}
                  name={"company.postalCode"}
                  rules={{
                    required: "This field is required",
                  }}
                  render={({ field }) => (
                    <>
                      <Input
                        {...field}
                        placeholder="Postal code"
                        status={errors.company?.postalCode && "error"}
                      />
                      <ErrorText
                        message={errors?.company?.postalCode?.message}
                      />
                    </>
                  )}
                />
              </div>

              <div className="grid gap-1">
                <Typography.Text strong>Phone number</Typography.Text>
                <Controller
                  control={control}
                  name={"company.phoneNumber"}
                  rules={{
                    required: "This field is required",
                  }}
                  render={({ field }) => (
                    <>
                      <Input
                        {...field}
                        disabled={!countryOfCompany?.phoneCode}
                        placeholder="Phone number"
                        prefix={
                          countryOfCompany?.phoneCode &&
                          `+${countryOfCompany?.phoneCode}`
                        }
                        status={errors.company?.phoneNumber && "error"}
                      />{" "}
                      <ErrorText
                        message={errors?.company?.phoneNumber?.message}
                      />
                    </>
                  )}
                />
              </div>

              <div className="grid gap-1">
                <Typography.Text strong>Email</Typography.Text>
                <Controller
                  defaultValue={store?.email}
                  control={control}
                  name={"company.email"}
                  rules={{
                    required: "This field is required",
                    validate: (e) => {
                      if (!!e && !/^\S+@\S+\.\S+$/.test(e)) {
                        return "Invalid email";
                      }
                    },
                  }}
                  render={({ field }) => (
                    <>
                      <Input {...field} placeholder="Email@dev.io" disabled />
                      {errors?.owner?.email && (
                        <ErrorText>{errors?.company?.email?.message}</ErrorText>
                      )}
                    </>
                  )}
                />
              </div>

              <div className="col-start-1">
                <Typography.Text strong>
                  Incorporation Certificate Document
                </Typography.Text>
                <Controller
                  control={control}
                  rules={{
                    required: "This field is required",
                  }}
                  name={"company.incorporationCertificateDocumentId"}
                  render={({ field }) => (
                    <>
                      <CustomUpload
                        uploadCallback={uploadDocument}
                        fileName="companyIncorporationCertificateDocument"
                        accept="image/png, image/jpeg, image/jpg, application/pdf"
                        onUploaded={(e) => {
                          field.onChange(e.id);
                          setValue(
                            "company.incorporationCertificateDocumentUrl",
                            e.fileLink
                          );
                          setValue(
                            "company.incorporationCertificateDocumentType",
                            e.type
                          );
                          companyIncorporationCertificateDocument.current = [
                            {
                              originFileObj: {
                                uid: e.id,
                                url: e.fileLink,
                                type: e.type,
                              },
                              thumbUrl: e.fileLink,
                            },
                          ];
                        }}
                        maxCount={1}
                        filesList={companyIncorporationCertificateDocument?.current?.filter(
                          (item) => {
                            return !!item?.originFileObj?.uid;
                          }
                        )}
                        onRemove={() => {
                          field.onChange("");
                          setValue(
                            "company.incorporationCertificateDocumentUrl",
                            ""
                          );
                          setValue(
                            "company.incorporationCertificateDocumentType",
                            ""
                          );
                          companyIncorporationCertificateDocument.current = [];
                        }}
                      />
                      <ErrorText
                        message={
                          errors?.company
                            ?.companyIncorporationCertificateDocumentId?.message
                        }
                      />
                    </>
                  )}
                />
              </div>

              <div className="col-start-1">
                <Typography.Text strong>Proof of address</Typography.Text>

                <Controller
                  control={control}
                  rules={{
                    required: "This field is required",
                  }}
                  name={"company.proofOfAddressDocumentId"}
                  render={({ field }) => (
                    <>
                      <CustomUpload
                        uploadCallback={uploadDocument}
                        fileName="companyProofOfAddressDocument"
                        accept="image/jpeg, image/png, image/jpg, application/pdf"
                        onUploaded={(e) => {
                          field.onChange(e.id);
                          setValue(
                            "company.proofOfAddressDocumentUrl",
                            e.fileLink
                          );
                          setValue(
                            "company.proofOfAddressDocumentType",
                            e.type
                          );
                          companyProofOfAddressDocument.current = [
                            {
                              originFileObj: {
                                uid: e.id,
                                url: e.fileLink,
                                type: e.type,
                              },
                              thumbUrl: e.fileLink,
                            },
                          ];
                        }}
                        maxCount={1}
                        filesList={companyProofOfAddressDocument?.current?.filter(
                          (item) => {
                            return !!item?.originFileObj?.uid;
                          }
                        )}
                        onRemove={() => {
                          field.onChange("");
                          setValue("company.proofOfAddressDocumentUrl", "");
                          setValue("company.proofOfAddressDocumentType", "");
                          companyProofOfAddressDocument.current = [];
                        }}
                      />
                      <ErrorText
                        message={
                          errors?.company?.proofOfAddressDocumentId?.message
                        }
                      />
                    </>
                  )}
                />
              </div>
            </div>

            <Divider />

            {/* <Typography.Text strong className="text-lg">
                Bank account
              </Typography.Text>

              <div className="grid gap-2">
                <div className="grid gap-1">
                  <Typography.Text>Bank name</Typography.Text>
                  <Controller
                    control={control}
                    name="bankAccount.bankName"
                    rules={{
                      required: "This field is required",
                    }}
                    render={({ field }) => (
                      <>
                        <Input
                          {...field}
                          placeholder="Account name"
                          status={errors.bankAccount?.bankName && "error"}
                        />
                        <ErrorText
                          message={errors.bankAccount?.bankName?.message}
                        />
                      </>
                    )}
                  />
                </div>

                <div className="grid gap-1">
                  <Typography.Text>Account name</Typography.Text>
                  <Controller
                    control={control}
                    name="bankAccount.accountName"
                    rules={{
                      required: "This field is required",
                    }}
                    render={({ field }) => (
                      <>
                        <Input
                          {...field}
                          placeholder="Account name"
                          status={errors.bankAccount?.accountName && "error"}
                        />
                        <ErrorText
                          message={errors.bankAccount?.accountName?.message}
                        />
                      </>
                    )}
                  />
                </div>

                <div className="grid gap-1">
                  <Typography.Text>Account number</Typography.Text>
                  <Controller
                    control={control}
                    name="bankAccount.accountNumber"
                    rules={{
                      required: "This field is required",
                    }}
                    render={({ field }) => (
                      <>
                        <Input
                          {...field}
                          placeholder="Account number"
                          status={errors.bankAccount?.accountNumber && "error"}
                        />
                        <ErrorText
                          message={errors.bankAccount?.accountNumber?.message}
                        />
                      </>
                    )}
                  />
                </div>

                <div className="grid gap-1">
                  <Typography.Text>Routing number</Typography.Text>
                  <Controller
                    control={control}
                    name="bankAccount.routingNumber"
                    rules={{
                      required: "This field is required",
                    }}
                    render={({ field }) => (
                      <>
                        <Input
                          {...field}
                          placeholder="Account name"
                          status={errors.bankAccount?.routingNumber && "error"}
                          maxLength={6}
                          minLength={6}
                        />
                        <ErrorText
                          message={errors.bankAccount?.routingNumber?.message}
                        />
                      </>
                    )}
                  />
                </div>

                <div className="grid gap-1">
                  <Typography.Text>Account type</Typography.Text>
                  <Controller
                    control={control}
                    name="bankAccount.accountType"
                    rules={{
                      required: "This field is required",
                    }}
                    render={({ field }) => (
                      <>
                        <Select
                          {...field}
                          placeholder="Account type"
                          options={[
                            {
                              value: "checking",
                              label: "Checking",
                            },
                            {
                              value: "savings",
                              label: "Savings",
                            },
                          ]}
                          status={errors.bankAccount?.accountType && "error"}
                        />
                        <ErrorText
                          message={errors.bankAccount?.accountType?.message}
                        />
                      </>
                    )}
                  />
                </div>

                <div className="grid gap-1">
                  <Typography.Text>Holder type</Typography.Text>
                  <Controller
                    control={control}
                    name="bankAccount.accountHolderType"
                    rules={{
                      required: "This field is required",
                    }}
                    render={({ field }) => (
                      <>
                        <Select
                          {...field}
                          placeholder="Holder type"
                          options={[
                            {
                              value: "personal",
                              label: "Personal",
                            },
                            {
                              value: "business",
                              label: "Business",
                            },
                          ]}
                          status={
                            errors.bankAccount?.accountHolderType && "error"
                          }
                        />
                        <ErrorText
                          message={
                            errors.bankAccount?.accountHolderType?.message
                          }
                        />
                      </>
                    )}
                  />
                </div>
              </div> */}

            <br />

            <button hidden ref={submitRef} />
          </form>
        )}

        {isSentOTP && (
          <>
            <div>
              <Button
                icon={<IconArrowLeft />}
                onClick={() => {
                  setIsSentOTP(false);
                  setIdentity("");
                }}
                variant="text"
              />
            </div>
            <div className="flex justify-center w-full">
              <Input.OTP
                length={6}
                onChange={onVerify}
                disabled={verifyProfileMutation.isPending}
              />
            </div>
            <br />
            {import.meta.env.VITE_ENV !== "production" && (
              <Button
                disabled={verifyProfileMutation.isPending}
                onClick={() => {
                  onVerify("123456");
                }}
              >
                Use test OTP
              </Button>
            )}
          </>
        )}
      </>

      {/* {!!clientSecret && (
        <EmbeddedVerifyProfile onCancel={onClose} clientSecret={clientSecret} />
      )} */}
    </Modal>
  );
};

export default VerifyProfileFormModal;
