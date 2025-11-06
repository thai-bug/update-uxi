import React, {
  FC,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Steps, Button, Spin, message } from "antd";
import { FormProvider, useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import {
  UserOutlined,
  BankOutlined,
  SafetyOutlined,
  ProfileOutlined,
} from "@ant-design/icons";
import { updateKYCProfile } from "@/services/store/store.api";
import { cloneDeep, get } from "lodash";
import BusinessTypeStep from "./BusinessInfoStep";
import OwnerInfoStep from "./OwnerInfoStep";
import CompanyInfoStep from "./CompanyInfoStep";
import BankAccountStep from "./BankAccountStep";
import CreateStoreAccountStep from "./CreateStoreAccountStep";
import AcceptedTermsStep from "./AcceptedTermsStep";
import { dayjs } from "@/utils/dayjs";
import { useRecoilValue } from "recoil";
import { CurrentStoreState } from "@/services/store/store.state";
import { useGetCountriesQuery } from "@/hooks/setting";
import { ICountry } from "@/services/setting";
import { socket } from "@/client/socket";
import RepresentativeInfo from "./RepresentativeInfo";
// import { useGetKYCRequirements } from "@/hooks/kyc";

interface SubmitKYCTabProps {
  refetchStore?: () => void;
  onSuccess?: () => void;
}

const SubmitKYCTab: FC<SubmitKYCTabProps> = ({ refetchStore, onSuccess }) => {
  const store = useRecoilValue(CurrentStoreState);

  const [current, setCurrent] = useState(0);

  const methods = useForm<any>();
  const socketRef = useRef<any>();

  const { data: countries } = useGetCountriesQuery({
    refetchOnWindowFocus: false,
  });

  const watchedValues = methods.watch();

  const steps = useMemo(() => {
    const initColumns: any = [];
    // const pastDues = get(requirements, "requirements.past_due", []);

    initColumns.push({
      title: "Business Type",
      icon: <UserOutlined />,
      fields: ["businessType", "businessInfo"],
      request: "business-type",
    });
    initColumns.push({
      title: "Owner Info",
      icon: <UserOutlined />,
      fields: ["ownerInfo"],
      request: "owner-info",
    });

    initColumns.push({
      title: "Representative Info",
      icon: <ProfileOutlined />,
      request: "representative-info",
      fields: ["representativeInfo"],
    });

    initColumns.push({
      title: "Company Info",
      icon: <SafetyOutlined />,
      fields: ["companyInfo"],
      request: "company-info",
    });

    initColumns.push({
      title: "Bank Details",
      icon: <BankOutlined />,
      request: "bank-account",
      fields: ["bankAccountInfo"],
    });

    initColumns.push({
      title: "Accept Terms & Conditions",
      icon: <SafetyOutlined />,
      request: "tos-acceptance",
      fields: ["acceptedTerms"],
    });

    return initColumns;
  }, []);

  const currentStep = useMemo(() => {
    return steps?.[current];
  }, [current, steps]);

  const updateMutation = useMutation({
    mutationFn: updateKYCProfile,
    onSuccess: () => {
      refetchStore?.();
      if (currentStep?.request === "tos-acceptance") {
        message.success(
          "Submit KYC profile successfully. Your profile is in review."
        );
        onSuccess?.();
        return;
      }

      setCurrent((prev) => prev + 1);
    },
    onError(e: any) {
      message.error(e?.response?.data?.message || "Update KYC profile failed");
    },
  });

  const next = useCallback(async () => {
    const currentStep: any = steps?.[current];
    const isValid = await methods.trigger();

    if (isValid && !updateMutation.isPending) {
      switch (currentStep?.request) {
        case "tos-acceptance": {
          updateMutation.mutate({
            storeId: store?.id as string,
            payload: { acceptedTerms: watchedValues?.acceptedTerms },
            options: {
              type: "tos-acceptance",
            },
          });

          break;
        }

        case "business-type": {
          const businessPayload: Record<any, any> = cloneDeep(
            get(watchedValues, "businessInfo", {})
          );
          updateMutation.mutate({
            storeId: store?.id as string,
            payload: {
              businessType: watchedValues?.businessType,
              country: watchedValues?.country,
              businessInfo: { ...watchedValues?.business, ...businessPayload },
            },
            options: {
              type: "business-type",
            },
          });

          break;
        }

        case "owner-info": {
          const requestPayload: Record<any, any> = cloneDeep(
            get(watchedValues, "ownerInfo", {})
          );

          const dob = get(requestPayload, "dob")?.clone();

          requestPayload["dob"] = {
            day: dob.date(),
            month: dob.month() + 1,
            year: dob.year(),
          };

          updateMutation.mutate({
            storeId: store?.id as string,
            payload: requestPayload,
            options: {
              type: "owner-info",
            },
          });

          break;
        }

        case "representative-info": {
          const requestPayload: Record<any, any> = cloneDeep(
            get(watchedValues, "representativeInfo", {})
          );

          if (!requestPayload?.isSameOwner) {
            const dob = get(requestPayload, "dob")?.clone();
            requestPayload["dob"] = {
              day: dob.date(),
              month: dob.month() + 1,
              year: dob.year(),
            };
          }

          updateMutation.mutate({
            storeId: store?.id as string,
            payload: {
              ...watchedValues?.representativeInfo,
              ...requestPayload,
            },
            options: {
              type: "representative-info",
            },
          });

          break;
        }

        case "company-info": {
          const requestPayload: Record<any, any> = cloneDeep(
            get(watchedValues, "companyInfo", {})
          );
          const registeredDate = get(requestPayload, "registeredDate");

          requestPayload["registeredDate"] = {
            day: registeredDate.date(),
            month: registeredDate.month() + 1,
            year: registeredDate.year(),
          };

          updateMutation.mutate({
            storeId: store?.id as string,
            payload: requestPayload,
            options: {
              type: "company-info",
            },
          });

          break;
        }

        case "bank-account": {
          const requestPayload: Record<any, any> = cloneDeep(
            get(watchedValues, "bankAccountInfo", {})
          );

          updateMutation.mutate({
            storeId: store?.id as string,
            payload: requestPayload,
            options: {
              type: "bank-account",
            },
          });
          break;
        }
      }
    }
  }, [current, methods, steps, store?.id, updateMutation, watchedValues]);

  const prev = useCallback(() => {
    setCurrent(current - 1);
  }, [current]);

  const onSubmit = useCallback(async () => {
    updateMutation.mutate({
      storeId: store?.id as string,
      payload: {},
      options: {
        type: "tos-acceptance",
      },
    });
  }, [store?.id, updateMutation]);

  const stepContent = useMemo(() => {
    switch (currentStep?.request) {
      case "business-type":
        return <BusinessTypeStep />;

      case "owner-info": {
        return <OwnerInfoStep />;
      }

      case "representative-info": {
        return (
          <RepresentativeInfo
            onSameOwner={() => setCurrent((prev) => prev - 1)}
          />
        );
      }

      case "company-info": {
        return <CompanyInfoStep />;
      }

      case "bank-account":
        return <BankAccountStep />;

      case "tos-acceptance":
        return <AcceptedTermsStep />;

      default:
        return null;
    }
  }, [currentStep?.request]);

  useEffect(() => {
    if (store?.setting?.kycMetadata) {
      methods.reset(store?.setting?.kycMetadata || {});

      const kycMetadata = get(store, "setting.kycMetadata", {});
      if (kycMetadata?.ownerInfo?.dob) {
        let dob = dayjs();
        dob = dob.set("date", kycMetadata?.ownerInfo?.dob?.day);
        dob = dob.set("month", kycMetadata?.ownerInfo?.dob?.month - 1);
        dob = dob.set("year", kycMetadata?.ownerInfo?.dob?.year);
        methods.setValue("ownerInfo.dob", dob);
      }

      if (
        !kycMetadata?.representativeInfo?.isSameOwner &&
        kycMetadata?.representativeInfo?.dob
      ) {
        let dob = dayjs();
        dob = dob.set("date", kycMetadata?.ownerInfo?.dob?.day);
        dob = dob.set("month", kycMetadata?.ownerInfo?.dob?.month - 1);
        dob = dob.set("year", kycMetadata?.ownerInfo?.dob?.year);
        methods.setValue("representativeInfo.dob", dob);
      }

      if (kycMetadata?.companyInfo?.registeredDate) {
        let registeredDate = dayjs();
        registeredDate = registeredDate.set(
          "date",
          kycMetadata?.companyInfo?.registeredDate?.day
        );
        registeredDate = registeredDate.set(
          "month",
          kycMetadata?.companyInfo?.registeredDate?.month - 1
        );
        registeredDate = registeredDate.set(
          "year",
          kycMetadata?.companyInfo?.registeredDate?.year
        );
        methods.setValue("companyInfo.registeredDate", registeredDate);
      }
    }

    const matchedCountry = (countries || [])?.find(
      (country: ICountry) => country.iso === store?.setting?.country
    );

    methods.setValue("businessInfo.country", matchedCountry?.iso);
    methods.setValue("businessInfo.dialCode", matchedCountry?.phoneCode);
  }, [
    countries,
    methods,
    methods.setValue,
    store,
    store?.setting?.kycMetadata,
  ]);

  // useEffect(() => {}, [countries, methods, store?.setting?.country]);

  useEffect(() => {
    if (!store?.id) {
      return;
    }

    if (!socketRef.current) {
      socketRef.current = socket({ channel: store?.id });

      socketRef.current.on(`kyc.owner.verified`, (data: any) => {
        message.info("Owner info verified successfully");
        const currentValues = methods.getValues("ownerInfo");

        let dob = dayjs();
        dob = dob.set("date", data?.dob?.day);
        dob = dob.set("month", data?.dob?.month - 1);
        dob = dob.set("year", data?.dob?.year);

        methods.setValue("ownerInfo", {
          ...currentValues,
          ...data,
          dob,
        });
      });

      socketRef.current.on(`kyc.owner.unverified`, () => {
        message.warning("Owner info unverified");
      });

      socketRef.current.on(`kyc.representative.verified`, (data: any) => {
        message.info("Representative info verified successfully");
        const currentValues = methods.getValues("representativeInfo");

        let dob = dayjs();
        dob = dob.set("date", data?.dob?.day);
        dob = dob.set("month", data?.dob?.month - 1);
        dob = dob.set("year", data?.dob?.year);

        methods.setValue("representativeInfo", {
          ...currentValues,
          ...data,
          dob,
        });
      });

      socketRef.current.on(`kyc.representative.unverified`, () => {
        message.warning("Representative info unverified");
      });
    }

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [current, methods, store?.id, store?.slug]);

  return (
    <>
      {!store?.setting?.stripeAccountId ? (
        <CreateStoreAccountStep onSuccess={refetchStore} />
      ) : (
        <div className=" p-6 bg-white rounded-lg shadow-md">
          <Steps
            type="navigation"
            className="mb-8"
            items={steps}
            current={current}
            onChange={(current) => setCurrent(current)}
          />

          <FormProvider {...methods}>
            <form onSubmit={methods.handleSubmit(onSubmit)}>
              <Spin spinning={updateMutation.isPending}>{stepContent}</Spin>
              <div className="flex justify-between mt-6">
                {current > 0 && (
                  <Button
                    onClick={prev}
                    className="bg-gray-300 hover:bg-gray-400"
                    loading={updateMutation.isPending}
                  >
                    Previous
                  </Button>
                )}
                {current < steps.length - 1 && (
                  <Button
                    type="primary"
                    onClick={next}
                    className="ml-auto"
                    loading={updateMutation.isPending}
                  >
                    Next
                  </Button>
                )}
                {current === steps.length - 1 && (
                  <Button
                    type="primary"
                    htmlType="submit"
                    className="ml-auto"
                    loading={updateMutation.isPending}
                  >
                    Submit
                  </Button>
                )}
              </div>
            </form>
          </FormProvider>
        </div>
      )}
    </>
  );
};

export default SubmitKYCTab;
