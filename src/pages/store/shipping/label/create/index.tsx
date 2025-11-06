import { Card } from "antd";
import ShippingLabelPage from "./components";

const CreateLabelPage = () => {
  return (
    <Card title={"Create label"}>
      <ShippingLabelPage isCreate />
    </Card>
  );
};

export default CreateLabelPage;
