import FFMStatusTag from "@/components/helpers/FFMStatusTag";
import {
  submitInboundRequest,
  updateInboundRequestDetail,
} from "@/services/fulfillment/inbound-requests/inbound-request.api";
import { IInboundRequest } from "@/services/fulfillment/inbound-requests/inbound-request.type";
import { CurrentStoreState } from "@/services/store/store.state";
import { dayjs } from "@/utils/dayjs";
import { FFMStatus } from "@/utils/enums";
import { SaveOutlined } from "@ant-design/icons";
import { useMutation } from "@tanstack/react-query";
import { Button, Input, message, Typography } from "antd";
import { FC, useCallback } from "react";
import { Controller, useForm } from "react-hook-form";
import { useRecoilValue } from "recoil";

interface EditInboundRequestGeneralInfoProps {
  data?: IInboundRequest;
}

const EditInboundRequestGeneralInfo: FC<EditInboundRequestGeneralInfoProps> = ({
  data,
}) => {
  const { control, handleSubmit } = useForm<Partial<IInboundRequest>>({
    defaultValues: {
      note: data?.note,
    },
  });

  const store = useRecoilValue(CurrentStoreState);
  const updateInboundRequestMutation = useMutation({
    mutationFn: updateInboundRequestDetail,
    onSuccess: () => {
      window.location.href = `/${store?.slug}/fulfillment/inbound-requests/${data?.code}`;
    },
    onError(error: any) {
      message.error(
        error.response?.data?.message || "Update inbound request failed"
      );
    },
  });

  const submitInboundRequestMutation = useMutation({
    mutationFn: submitInboundRequest,
    onSuccess: () => {
      message.success("Submit inbound request successfully");
      window.location.href = `/${store?.slug}/fulfillment/inbound-requests/${data?.code}`;
    },
    onError(error: any) {
      message.error(
        error.response?.data?.message || "Update inbound request failed"
      );
    },
  });

  const onSubmit = useCallback(
    (values: Partial<IInboundRequest>) => {
      updateInboundRequestMutation.mutate({
        code: data?.code,
        data: values,
        options: {
          storeSlug: store?.slug,
        },
      });
    },
    [data?.code, store?.slug, updateInboundRequestMutation]
  );

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="grid md:grid-cols-2 gap-2 ">
        <div className="grid gap-2">
          <div>
            <Typography.Text strong>Code: </Typography.Text>
            <Typography.Text copyable>{data?.code}</Typography.Text>
          </div>

          <div className="">
            <Typography.Text strong>Created at: </Typography.Text>
            <Typography.Text>
              {dayjs(data?.createdAt).format("HH:mm DD/MM/YYYY")}
            </Typography.Text>
          </div>
        </div>

        <div className="grid gap-2">
          <div className="">
            <Typography.Text strong>Status: </Typography.Text>
            <FFMStatusTag status={data?.status} />
          </div>
        </div>

        <div className="col-span-2">
          <Typography.Text strong>Note: </Typography.Text>
          <Controller
            control={control}
            render={({ field }) => (
              <Input.TextArea {...field} placeholder="Note..." />
            )}
            name="note"
          />
        </div>
      </div>

      <div className="my-2 text-right flex justify-end gap-2">
        {data?.status === FFMStatus.INITIALIZED && (
          <>
            <Button
              type="primary"
              loading={submitInboundRequestMutation.isPending}
              onClick={() => {
                submitInboundRequestMutation.mutate({
                  code: data?.code,
                  option: {
                    storeSlug: store?.slug,
                  },
                });
              }}
            >
              Submit
            </Button>
            <Button
              icon={<SaveOutlined />}
              onClick={handleSubmit(onSubmit)}
              loading={updateInboundRequestMutation.isPending}
            >
              Save
            </Button>
          </>
        )}
      </div>
    </form>
  );
};

export default EditInboundRequestGeneralInfo;
