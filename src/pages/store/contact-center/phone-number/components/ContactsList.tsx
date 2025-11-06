import { Card } from "antd";
import { useEffect } from "react";
import ContactsListTable from "./ContactsListTable";
import emitter from "@/services/base/base.event";
import { getRouteApi } from "@tanstack/react-router";
import { useGetStoreDetailQuery } from "@/hooks/store";
import { useGetContactsQuery } from "@/hooks/contact-center";

const routeApi = getRouteApi(
  "/_authenticated/$slug/contact-center/phone-numbers/"
);

const ContactsList = () => {
  const { slug } = routeApi.useParams();
  const { data: store } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
  });

  const { data, isLoading, refetch } = useGetContactsQuery(
    {
      storeSlug: store?.slug,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!store?.slug,
    }
  );

  useEffect(() => {
    emitter.on("contact.modified", () => {
      refetch();
    });

    return () => {
      emitter.off("contact.modified", () => {});
    };
  }, [refetch]);

  return (
    <Card title={<div className="text-lg">Contacts</div>}>
      <ContactsListTable
        data={data?.data || []}
        loading={isLoading}
        total={data?.total}
      />
    </Card>
  );
};

export default ContactsList;
