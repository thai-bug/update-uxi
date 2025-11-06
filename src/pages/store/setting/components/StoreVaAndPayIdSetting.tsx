import { CurrentStoreState } from "@/services/store/store.state";
import { Alert, Button, Typography } from "antd";
import { useRecoilValue } from "recoil";

const StoreVaAndPayIdSetting = () => {
  const store = useRecoilValue(CurrentStoreState);

  if (!store?.setting?.helloZaiIsVerified) {
    return (
      <div className="grid gap-2">
        <Alert
          description="Please verify your business account."
          message="Verify Business Account"
          type="warning"
          showIcon
        />

        <div className="text-right">
          <Button
            type="link"
            href={`${store?.slug}/setting?tab=verify`}
            color="default"
            variant="dashed"
            className="text-[12px] md:text-[16px] p:3 md:p-5"
            block={false}
          >
            Verify
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-2 grid-cols-2">
      <div>
        <Typography.Text strong className="text-lg">
          Virtual Account:
        </Typography.Text>

        <div className="grid gap-2">
          <div>
            <Typography.Text strong> Account Name: </Typography.Text>{" "}
            <Typography.Text copyable>
              {store?.setting?.helloZaiVA?.account_name}
            </Typography.Text>
          </div>

          <div>
            <Typography.Text strong> Account Number: </Typography.Text>{" "}
            <Typography.Text copyable>
              {store?.setting?.helloZaiVA?.account_number}
            </Typography.Text>
          </div>

          <div>
            <Typography.Text strong> Account type: </Typography.Text>{" "}
            <Typography.Text copyable>
              {store?.setting?.helloZaiVA?.account_type}
            </Typography.Text>
          </div>

          <div>
            <Typography.Text strong> Routing Number: </Typography.Text>{" "}
            <Typography.Text copyable>
              {store?.setting?.helloZaiVA?.routing_number}
            </Typography.Text>
          </div>
        </div>
      </div>

      <div>
        <Typography.Text strong className="text-lg">
          Pay ID:
        </Typography.Text>

        <div className="grid gap-2">
          <div>
            <Typography.Text strong> Account Name: </Typography.Text>{" "}
            <Typography.Text copyable>
              {store?.setting?.helloZaiVA?.account_name}
            </Typography.Text>
          </div>

          <div>
            <Typography.Text strong> Account Number: </Typography.Text>{" "}
            <Typography.Text copyable>
              {store?.setting?.helloZaiVA?.account_number}
            </Typography.Text>
          </div>

          <div>
            <Typography.Text strong> Account type: </Typography.Text>{" "}
            <Typography.Text copyable>
              {store?.setting?.helloZaiVA?.account_type}
            </Typography.Text>
          </div>

          <div>
            <Typography.Text strong> Routing Number: </Typography.Text>{" "}
            <Typography.Text copyable>
              {store?.setting?.helloZaiVA?.routing_number}
            </Typography.Text>
          </div>

          <div>
            <Typography.Text strong> Email: </Typography.Text>{" "}
            <Typography.Text copyable>
              {store?.setting?.helloZaiPayId?.pay_id}
            </Typography.Text>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StoreVaAndPayIdSetting;
