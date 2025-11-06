import { Button, List } from "antd";
import { FC, useMemo, useState } from "react";
import { useFieldArray, useFormContext } from "react-hook-form";
import VariantItem from "./VariantItem";
import ErrorText from "@/components/helpers/ErrorText";
import { get } from "lodash";
import { useDebounceCallback } from "usehooks-ts";
import { useGetAttributesQuery, useGetVariantsQuery } from "@/hooks/sale";
import { BUSINESS_TYPE } from "@/utils/enums";
import { CurrentStoreState } from "@/services/store/store.state";
import { useRecoilValue } from "recoil";
import CreateVariantModal from "../../../components/CreateVariantModal";
import CreateAttributeModal from "../../../components/CreateAttributeModal";
import { useMutation } from "@tanstack/react-query";
import { createAttribute } from "@/services/sale/attribute/attribute.api";
import { createVariant } from "@/services/sale/variant/variant.api";

interface VariantsListFormProps {
  name?: string;
}

const VariantsListForm: FC<VariantsListFormProps> = ({ name }) => {
  const store = useRecoilValue(CurrentStoreState);
  const {
    control,
    watch,
    formState: { errors },
  } = useFormContext();

  const fieldName = useMemo(() => {
    return name || "configs";
  }, [name]);
  const watchedValues = watch(fieldName);

  const { fields, append, remove } = useFieldArray({
    control,
    name: fieldName,
  });

  const [openCreateAttribute, setOpenCreateAttribute] = useState(false);
  const [openCreateVariant, setOpenCreateVariant] = useState(false);

  const [currentSearchAttributeIndex, setCurrentSearchAttributeIndex] =
    useState<any>(null);

  const [searchAttribute, setSearchAttribute] = useState<string>("");
  const debouncedSearchAttribute = useDebounceCallback(setSearchAttribute, 500);

  const [searchVariant, setSearchVariant] = useState<string>("");
  const debouncedSearchVariant = useDebounceCallback(setSearchVariant, 500);

  const {
    data: attributes,
    isLoading: isLoadingAttributes,
    refetch: refetchAttributes,
  } = useGetAttributesQuery(
    {
      storeId: store?.id,
      search: searchAttribute,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !![BUSINESS_TYPE.RETAIL, BUSINESS_TYPE.GROCERY].includes(
        store?.businessType
      ),
    }
  );

  const {
    data: variants,
    isLoading: isLoadingVariants,
    refetch: refetchVariants,
  } = useGetVariantsQuery(
    {
      storeId: store?.id,
      search: searchVariant,
      attributeId: watchedValues?.[currentSearchAttributeIndex]?.attributeId,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !![BUSINESS_TYPE.RETAIL, BUSINESS_TYPE.GROCERY].includes(
        store?.businessType
      ),
    }
  );

  const error = useMemo(() => {
    return get(errors, fieldName);
  }, [errors, fieldName]);

  // const isDuplicated = useMemo(() => {
  //   const attributeIds = watchedValues?.map((item: any) => item?.attributeId);

  //   const isDuplicated = attributeIds?.some((item: string, index: number) => {
  //     return attributeIds?.indexOf(item) !== index;
  //   });

  //   return isDuplicated;
  // }, [watchedValues]);

  const createAttributeMutation = useMutation({
    mutationFn: createAttribute,
    onSuccess: () => {
      refetchAttributes();
    },
  });

  const createVariantMutation = useMutation({
    mutationFn: createVariant,
    onSuccess: () => {
      refetchVariants();
    },
  });

  return (
    <>
      <div className="grid gap-2">
        <List
          bordered
          dataSource={fields || []}
          renderItem={({ id }, index: number) => {
            return (
              <List.Item className="!block" key={index}>
                <div>
                  {/* {(isCreate || isEdit) && (
                  <div className="text-right">
                    <Button
                      icon={<DeleteOutlined />}
                      danger
                      onClick={() => {
                        remove?.(Number(id));
                      }}
                      disabled={fields?.length === 1}
                    />
                  </div>
                )} */}

                  <div>
                    <VariantItem
                      name={`${fieldName}.${index}`}
                      variants={variants?.data || []}
                      isLoadingVariants={isLoadingVariants}
                      attributes={attributes?.data || []}
                      isLoadingAttributes={isLoadingAttributes}
                      onSearchAttribute={debouncedSearchAttribute}
                      onBlurVariant={() => {
                        setCurrentSearchAttributeIndex(null);
                        setSearchVariant("");
                      }}
                      onFocusVariant={() => {
                        setCurrentSearchAttributeIndex(index);
                      }}
                      onSearchVariant={(e) => {
                        setCurrentSearchAttributeIndex(index);
                        debouncedSearchVariant(e);
                      }}
                      onDelete={() => remove?.(Number(id))}
                      onCreateVariant={({ attributeId }) => {
                        createVariantMutation.mutate({
                          data: {
                            value: searchVariant,
                            attribute: {
                              id: attributeId,
                            },
                          },
                          storeId: store?.id,
                        });
                      }}
                      onCreateAttribute={() => {
                        createAttributeMutation.mutate({
                          name: searchAttribute,
                          storeId: store?.id,
                        });
                      }}
                      onChangeAttribute={() => {
                        setSearchAttribute("");
                      }}
                      onChangeVariant={() => {
                        setSearchVariant("");
                      }}
                    />
                    {/* <Controller
                      control={control}
                      name={`defaultModel.config.${index}`}
                      render={({ field }) => (
                        <Select
                          {...field}
                          showSearch
                          filterOption={false}
                          className="w-full"
                          placeholder="Select attribute"
                          variant="borderless"
                          options={attributes?.data?.map((item) => ({
                            label: item.name,
                            value: item.id,
                          }))}
                          onSearch={debouncedSearchAttribute}
                          notFoundContent={
                            isLoadingAttributes ? (
                              <div className="flex justify-center">
                                <Spin />
                              </div>
                            ) : (
                              <>
                                <Empty
                                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                                  description="No data"
                                />
                                <div className="flex justify-center">
                                  <Button
                                    onClick={() => {
                                      setOpenCreateAttribute(true);
                                    }}
                                  >
                                    Create attribute
                                  </Button>
                                </div>
                              </>
                            )
                          }
                        />
                      )}
                    /> */}
                  </div>
                </div>
              </List.Item>
            );
          }}
          footer={<ErrorText message={error?.message?.toString()} />}
        />

        <Button
          onClick={() => {
            append({});
          }}
        >
          Add variant
        </Button>
      </div>

      <CreateVariantModal
        open={openCreateVariant}
        onClose={() => {
          setOpenCreateVariant(false);
        }}
        onSuccess={() => {
          setOpenCreateVariant(false);
          refetchVariants();
        }}
      />

      <CreateAttributeModal
        open={openCreateAttribute}
        onClose={() => {
          setOpenCreateAttribute(false);
        }}
        onSuccess={() => {
          setOpenCreateAttribute(false);
          refetchAttributes();
        }}
      />
    </>
  );
};

export default VariantsListForm;
