import { Tabs, TabsProps } from "antd";
import { useMemo } from "react";
import ContactsList from "./components/ContactsList";
import AvailablePhoneNumbersTab from "./components/AvailablePhoneNumbersTab";

const PhoneNumbersPage = () => {
  const tabItems: TabsProps["items"] = useMemo(() => {
    return [
      {
        key: "contacts",
        label: "Contacts",
        children: <ContactsList />,
      },
      {
        key: "available-phone-numbers",
        label: "Available phone numbers",
        children: <AvailablePhoneNumbersTab />,
      },
    ];
  }, []);

  return (
    <div className="container mx-auto">
      <Tabs items={tabItems} />
    </div>
  );
};

export default PhoneNumbersPage;
