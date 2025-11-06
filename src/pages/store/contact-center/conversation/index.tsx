import { Card } from "antd";
import ConversationsList from "./components/ConversationsList";
import styles from "@/assets/styles/contact-center/ContactCenter.module.scss";
import ChatComposer from "./components/chat-compose/ChatComposer";
import { useEffect, useRef } from "react";
import CallDevice from "./components/call/CallDevice";
import { getRouteApi } from "@tanstack/react-router";
import { useGetStoreDetailQuery } from "@/hooks/store";
import emitter from "@/services/base/base.event";
import { socket } from "@/client/socket";

const routeApi = getRouteApi(
  "/_authenticated/$slug/contact-center/conversations/"
);

const ConversationsPage = () => {
  const { slug } = routeApi.useParams();

  const { data: store } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
  });

  const socketRef = useRef<any>(null);

  useEffect(() => {
    if (!store?.slug) return;

    if (!socketRef.current) {
      socketRef.current = socket({ channel: [store?.id] });

      socketRef.current.on(`contact.center.message.created`, (data: any) => {
        emitter.emit("message.created", data);
      });
    }

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [store?.id, store?.slug]);

  return (
    <div className="container mx-auto">
      <Card
        className={styles.conversation_container}
        bordered={false}
        title={<div className="text-lg text-[#1879F4]">Conversations</div>}
      >
        <div className="grid grid-cols-3">
          <div className={styles.conversations_list_container}>
            <ConversationsList />
          </div>

          <div className="col-span-2">
            <ChatComposer />
          </div>
        </div>

        <CallDevice />
      </Card>
    </div>
  );
};

export default ConversationsPage;
