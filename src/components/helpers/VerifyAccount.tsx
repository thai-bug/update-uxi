import { genOTP, verifyAccount } from "@/services/user/user.api";
import { useMutation } from "@tanstack/react-query";
import { Button, Card, Input, message } from "antd";
import { FC, useCallback, useState } from "react";

interface VerifyAccountProps {
  onVerified?: () => void;
}

const VerifyAccount: FC<VerifyAccountProps> = ({ onVerified }) => {
  const [isSent, setIsSent] = useState(false);
  const [identity, setIdentity] = useState("");

  const genOTPMutation = useMutation({
    mutationFn: genOTP,
    onSuccess: (data) => {
      setIdentity(data?.identity);
      setIsSent(true);
    },
    onError: (error: any) => {
      message.error(error?.response?.data?.message || "Gen OTP failed");
    },
  });

  const verifyOTPMutation = useMutation({
    mutationFn: verifyAccount,
    onSuccess: () => {
      onVerified?.();
    },
    onError: (error: any) => {
      message.error(error?.response?.data?.message || "Verify OTP failed");
    },
  });

  const handleGenOTP = useCallback(() => {
    genOTPMutation.mutate();
  }, [genOTPMutation]);

  const handleSubmitOTP = useCallback(
    (value: string) => {
      verifyOTPMutation.mutate({
        identity,
        otp: value,
      });
    },
    [identity, verifyOTPMutation]
  );

  return (
    <div className="grid place-items-center h-screen">
      <Card
        title="Verify account"
        className=" w-full lg:w-1/2 xl:w-1/2 2xl:max-w-[600px] md:w-full"
      >
        <div className="flex flex-col justify-between items-center gap-2">
          <div>
            <Input.OTP
              length={6}
              disabled={!isSent || verifyOTPMutation.isPending}
              onChange={handleSubmitOTP}
            />
          </div>
          <Button onClick={handleGenOTP} loading={genOTPMutation.isPending}>
            Send OTP
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default VerifyAccount;
