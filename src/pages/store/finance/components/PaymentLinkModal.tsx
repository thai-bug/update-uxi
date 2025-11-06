import { Modal, QRCode, Typography } from "antd";
import { FC } from "react";

interface PaymentLinkModalProps {
  open?: boolean;
  onClose?: () => void;
  data?: any;
}

const PaymentLinkModal: FC<PaymentLinkModalProps> = ({
  data,
  open,
  onClose,
}) => {
  return (
    <Modal
      open={open}
      title={`Payment link ${data?.code}`}
      onCancel={onClose}
      footer={null}
    >
      <div className="flex justify-center">
        <QRCode value={data?.paymentLink} size={300} />
      </div>

      <br />
      <div>
        <Typography.Link href={data?.paymentLink} target="_blank" copyable>
          {data?.paymentLink}
        </Typography.Link>
      </div>
    </Modal>
  );
};

export default PaymentLinkModal;
