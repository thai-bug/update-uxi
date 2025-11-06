import { integrateStore } from "@/services/store/store.api";
import { useMutation } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { Button, Image, message, Result } from "antd";
import { FC, useEffect, useState } from "react";

interface EBayIntegrationResultProps {
  isSuccess: string;
  code: string;
}

const routeApi = getRouteApi("/integrations/$platform");

const EBayIntegrationResult: FC<EBayIntegrationResultProps> = ({
  isSuccess,
  code,
}) => {
  const navigate = routeApi.useNavigate();
  const [storeId, setStoreId] = useState<string>("");
  const [result, setResult] = useState<any>("");

  const integrateStoreMutation = useMutation({
    mutationFn: integrateStore,
    onSuccess: () => {
      setResult("SUCCEED");
      localStorage.removeItem("eBayIntegration");
    },
    onError: (error: any) => {
      message.error(error?.response?.data?.message || "Integrate store failed");
    },
  });

  useEffect(() => {
    const currentStoreIntegration = localStorage.getItem("eBayIntegration");

    if (!currentStoreIntegration) {
      message.error("Store integration not found");
      return;
    }

    setStoreId(currentStoreIntegration);
  }, []);

  useEffect(() => {
    if (storeId && isSuccess) {
      integrateStoreMutation.mutate({
        storeId,
        code,
        platform: "E_BAY",
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storeId, isSuccess, code]);

  return (
    <div className="h-screen w-screen flex justify-center items-center flex-col">
      <Image
        preview={false}
        height={400}
        src="https://image-cdn.episcloud.com/01K86GZP8NWG35BMEBBTZPRNA0.png"
      />
      {result === "SUCCEED" && (
        <Result
          status="success"
          title="🎉 Congratulations!"
          subTitle="Your account has been integrated successfully!"
          extra={[
            <Button
              type="primary"
              key="continue"
              onClick={() => {
                navigate({
                  to: `/${storeId}`,
                });
              }}
            >
              Continue
            </Button>,
          ]}
        />
      )}
    </div>
  );
};

export default EBayIntegrationResult;
