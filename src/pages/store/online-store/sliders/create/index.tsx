import ErrorText from "@/components/helpers/ErrorText";
import { useGetStoreDetailQuery } from "@/hooks/store";
import { createSlider } from "@/services/sdui/slider.api";
import { RoutesState } from "@/states/route.state";
import { UploadHeaders } from "@/utils/request";
import {
  DeleteOutlined,
  InboxOutlined,
  PlusCircleOutlined,
  SaveOutlined,
} from "@ant-design/icons";
import { useMutation } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import {
  Button,
  Card,
  Divider,
  Image,
  Input,
  InputNumber,
  message,
  Select,
  Tag,
  Typography,
  Upload,
} from "antd";
import { get } from "lodash";
import React, { useCallback, useEffect } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { useSetRecoilState } from "recoil";
import { ulid } from "ulid";

const routeApi = getRouteApi(
  "/_authenticated/$slug/online-store/sliders/create"
);

const CreateSliderPage = () => {
  const setRoutesPath = useSetRecoilState(RoutesState);
  const navigate = routeApi.useNavigate();

  const { slug } = routeApi.useParams();

  const { control, handleSubmit, setError } = useForm();
  const { fields, append, remove } = useFieldArray({
    control,
    name: "params",
  });

  const [image, setImage] = React.useState<any>(null);

  const { data: store } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
  });

  const createSliderMutation = useMutation({
    mutationFn: createSlider,
    onSuccess: () => {
      navigate({
        to: `/$slug/online-store/sliders`,
      });
      message.success("Create slider successfully");
    },
    onError(e: any) {
      message.error(e?.response?.data?.message || "Create slider failed");
    },
  });

  const onSubmit = useCallback(
    (values: any) => {
      if (!image) {
        return setError("image", { message: "This field is required" });
      }

      createSliderMutation.mutate({
        data: { ...values, image: image?.url },
        options: {
          storeId: store?.id,
        },
      });
    },
    [createSliderMutation, image, setError, store?.id]
  );

  useEffect(() => {
    setRoutesPath([
      {
        name: "Sliders",
        path: `/$slug/online-store/sliders`,
      },
      {
        name: `Create Slider`,
      },
    ]);
  }, [setRoutesPath]);

  return (
    <Card title="Create Slider">
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid md:grid-cols-2 gap-2 place-items-start ">
          <div className="grid gap-1 w-full">
            <Typography.Text strong>
              Name<span className="text-red-500">*</span>
            </Typography.Text>
            <Controller
              control={control}
              name="name"
              rules={{ required: "This field is required" }}
              render={({ field, fieldState: { error } }) => (
                <>
                  <Input {...field} placeholder="Name of slider" />
                  <ErrorText message={error?.message?.toString()} />
                </>
              )}
            />
          </div>

          <div className="grid gap-1 w-full">
            <Typography.Text strong>
              Index<span className="text-red-500">*</span>
            </Typography.Text>
            <Controller
              control={control}
              name="index"
              rules={{ required: "This field is required" }}
              render={({ field, fieldState: { error } }) => (
                <>
                  <div>
                    <InputNumber
                      {...field}
                      className="w-full"
                      controls={false}
                      min={1}
                      placeholder="Index of slider"
                    />
                    <Typography.Text type="secondary" className="text-xs">
                      (We will use index to sort sliders with ASC order)
                    </Typography.Text>
                  </div>
                  <ErrorText message={error?.message?.toString()} />
                </>
              )}
            />
          </div>

          <div className="grid gap-1 w-full">
            <Typography.Text strong>
              URL<span className="text-red-500">*</span>
            </Typography.Text>
            <Controller
              control={control}
              name="url"
              rules={{ required: "This field is required" }}
              render={({ field, fieldState: { error } }) => (
                <>
                  <div>
                    <Input {...field} placeholder="URL of slider" />
                  </div>
                  <ErrorText message={error?.message?.toString()} />
                </>
              )}
            />
          </div>

          <div className="grid gap-1 w-full">
            <Typography.Text strong>
              Status<span className="text-red-500">*</span>
            </Typography.Text>
            <Controller
              control={control}
              name="status"
              defaultValue={1}
              rules={{ required: "This field is required" }}
              render={({ field }) => (
                <>
                  <Select
                    {...field}
                    className="w-full"
                    placeholder="Select status"
                    options={[
                      {
                        value: 1,
                        label: <Tag color="green">Active</Tag>,
                      },
                      {
                        value: 0,
                        label: <Tag color="yellow">Inactive</Tag>,
                      },
                    ]}
                  />
                </>
              )}
            />
          </div>

          <div className="grid gap-1 w-full col-start-1">
            <div className="flex gap-1 items-center">
              <Typography.Text strong>Params of URL</Typography.Text>
              <Button
                onClick={() => {
                  append({});
                }}
                icon={<PlusCircleOutlined />}
              />
            </div>
            <Controller
              control={control}
              name="params"
              rules={{ required: "This field is required" }}
              render={() => (
                <>
                  <div>
                    {fields.map((field, index) => (
                      <div key={field.id} className="flex gap-2 items-end">
                        <div className="grid gap-1">
                          <Typography.Text strong>
                            Key<span className="text-red-500">*</span>
                          </Typography.Text>

                          <Controller
                            control={control}
                            name={`params.${index}.field`}
                            rules={{
                              validate: (value) => {
                                if (!value) {
                                  return "This field is required";
                                }
                              },
                            }}
                            render={({ field, fieldState: { error } }) => (
                              <>
                                <Input
                                  {...field}
                                  placeholder="Enter key of field URL"
                                  status={error ? "error" : ""}
                                />
                                <ErrorText
                                  message={error?.message?.toString()}
                                />
                              </>
                            )}
                          />
                        </div>

                        <div className="grid gap-1">
                          <Typography.Text strong>
                            Value<span className="text-red-500">*</span>
                          </Typography.Text>
                          <Controller
                            control={control}
                            name={`params.${index}.value`}
                            rules={{
                              validate: (value) => {
                                if (!value) {
                                  return "This field is required";
                                }
                              },
                            }}
                            render={({ field, fieldState: { error } }) => (
                              <>
                                <Input
                                  {...field}
                                  placeholder="Enter value of field URL"
                                  status={error ? "error" : ""}
                                />
                                <ErrorText
                                  message={error?.message?.toString()}
                                />
                              </>
                            )}
                          />
                        </div>

                        <div>
                          <Button
                            icon={<DeleteOutlined />}
                            danger
                            onClick={() => remove(index)}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            />
          </div>

          <div className="grid gap-1 col-span-2 w-full">
            <Typography.Text strong>
              Image<span className="text-red-500">*</span>
            </Typography.Text>
            <Controller
              name={"image"}
              control={control}
              render={({ fieldState: { error } }) => (
                <>
                  <Upload.Dragger
                    className="w-full"
                    headers={UploadHeaders}
                    action={`${
                      import.meta.env.VITE_MERCHANT_ADMIN_API_URL
                    }/api/v1/files`}
                    multiple={false}
                    onChange={(info) => {
                      const { status } = info.file;
                      if (status === "done") {
                        setImage({
                          uid: ulid(),
                          url: get(info, "file.response"),
                        });
                        message.success(
                          `${info.file.name} file uploaded successfully.`
                        );
                      } else if (status === "error") {
                        message.error(`${info.file.name} file upload failed.`);
                      }
                    }}
                    showUploadList={false}
                    accept="image/*"
                  >
                    {image ? (
                      <div className="relative inline-block">
                        <Image
                          src={image?.url}
                          onClick={(e) => {
                            e.stopPropagation();
                          }}
                        />
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <InboxOutlined />
                        <p className="ant-upload-text">
                          Click or drag file to this area to upload
                        </p>
                        <p className="ant-upload-hint">
                          Support for a single or bulk upload. Strictly
                          prohibited from uploading company data or other banned
                          files.
                        </p>
                      </div>
                    )}
                  </Upload.Dragger>
                  <ErrorText message={error?.message?.toString()} />
                </>
              )}
            />
          </div>
        </div>

        <Divider />

        <div>
          <Button
            loading={createSliderMutation.isPending}
            icon={<SaveOutlined />}
            htmlType="submit"
          >
            Create
          </Button>
        </div>
      </form>
    </Card>
  );
};

export default CreateSliderPage;
