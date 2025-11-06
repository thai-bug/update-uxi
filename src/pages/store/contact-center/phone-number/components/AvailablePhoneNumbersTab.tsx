import { Card, Input } from "antd";
import { useState } from "react";
import PhoneNumbersTable from "./PhoneNumbersTable";
import { useGetAvailablePhoneNumbersQuery } from "@/hooks/contact-center";
import { getRouteApi } from "@tanstack/react-router";

const routeApi = getRouteApi(
  "/_authenticated/$slug/contact-center/phone-numbers/"
);

const AvailablePhoneNumbersTab = () => {
  const { slug } = routeApi.useParams();
  const [searchPhone, setSearchPhone] = useState("");

  const {
    data: phoneNumbers,
    isLoading,
    refetch,
  } = useGetAvailablePhoneNumbersQuery(
    {
      keyword: searchPhone,
    },
    {
      refetchOnWindowFocus: false,
    }
  );

  return (
    <div className="container mx-auto">
      <Card title={<div className="text-lg">Phone numbers</div>}>
        <div className="grid gap-2">
          <Input.Search
            loading={isLoading}
            onSearch={(value) => {
              setSearchPhone(value);
            }}
            placeholder="Find your beautiful phone number"
            allowClear
            onClear={() => {
              setSearchPhone("");
            }}
          />

          <PhoneNumbersTable
            slug={slug as string}
            data={phoneNumbers}
            loading={isLoading}
            refetch={refetch}
          />
        </div>
      </Card>
    </div>
  );
};

export default AvailablePhoneNumbersTab;
