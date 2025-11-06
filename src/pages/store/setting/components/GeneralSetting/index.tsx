import MerchantStatusTag from "@/components/helpers/MerchantStatusTag";
import { CurrentStoreState } from "@/services/store/store.state";
import { dayjs } from "@/utils/dayjs";
import { BUSINESS_TYPE } from "@/utils/enums";
import { Button, Image, Typography } from "antd";
import { startCase, toLower } from "lodash";
import { useRecoilValue } from "recoil";
import UploadImageModal from "./UploadImageModal";
import { useState } from "react";
import { useGetStoreDetailQuery } from "@/hooks/store";

const GeneralSetting = () => {
  const store = useRecoilValue(CurrentStoreState);

  const { refetch: refetchStore } = useGetStoreDetailQuery(
    store?.slug as string,
    {
      enabled: false,
      refetchOnWindowFocus: false,
    }
  );

  const [openUploadImage, setOpenUploadImage] = useState(false);
  const [openUploadLogo, setOpenUploadLogo] = useState(false);

  return (
    <>
      <div className="grid md:grid-cols-2 gap-2">
        <div className="col-span-2 grid gap-1">
          <div className="flex gap-2 items-center">
            <Typography.Text strong>Banner:</Typography.Text>
            <Button type="text" onClick={() => setOpenUploadImage(true)}>
              Edit
            </Button>
          </div>
          <Image
            src={store?.image || "/images/product-placeholder.png"}
            width={120}
            height={120}
            className="object-contain"
          />
        </div>

        <div className="col-span-2 grid gap-1">
          <div className="flex gap-2 items-center">
            <Typography.Text strong>Logo:</Typography.Text>
            <Button type="text" onClick={() => setOpenUploadLogo(true)}>
              Edit
            </Button>
          </div>
          <Image
            src={store?.logo || "/images/product-placeholder.png"}
            width={120}
            height={120}
            className="object-contain"
          />
        </div>

        <div className="flex gap-1">
          <Typography.Text strong>Store name:</Typography.Text>
          <Typography.Text>{store?.name}</Typography.Text>
        </div>
        <div className="flex gap-1">
          <Typography.Text strong>Business type:</Typography.Text>
          <Typography.Text>
            {startCase(toLower(store?.businessType))}
          </Typography.Text>
        </div>

        <div className="flex gap-1">
          <Typography.Text strong>Status:</Typography.Text>
          <Typography.Text>
            <MerchantStatusTag statusId={store?.statusId} />
          </Typography.Text>
        </div>

        <div className="flex gap-1">
          <Typography.Text strong>Created at:</Typography.Text>
          <Typography.Text>
            {dayjs(store?.createdAt).format("HH:mm DD/MM/YYYY")}
          </Typography.Text>
        </div>

        {store?.businessType === BUSINESS_TYPE.RESTAURANT && (
          <div className="flex gap-1">
            <Typography.Text strong>Restaurant type:</Typography.Text>
            <Typography.Text>
              {startCase(toLower(store?.metadata?.restaurantType))}
            </Typography.Text>
          </div>
        )}
      </div>

      <UploadImageModal
        open={openUploadImage}
        onClose={() => setOpenUploadImage(false)}
        onUploaded={() => {
          setOpenUploadLogo(false);
          refetchStore();
        }}
      />

      <UploadImageModal
        type="logo"
        open={openUploadLogo}
        onClose={() => setOpenUploadLogo(false)}
        onUploaded={() => {
          setOpenUploadLogo(false);
          refetchStore();
        }}
      />
    </>
  );
};

export default GeneralSetting;
