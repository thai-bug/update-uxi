import { useCallback, useEffect, useState } from "react";
import { useRecoilValue } from "recoil";
import { List, Skeleton } from "antd";
import MessageItem from "./MessageItem";
import dayjs from "dayjs";
import { uniqBy } from "lodash";
import { CurrentStoreState } from "@/services/store/store.state";
import { SelectedConversationState } from "@/services/contact-center/contact-center.state";
import { getMessages } from "@/services/contact-center/contact-center.api";
import emitter from "@/services/base/base.event";
import InfiniteScroll from "@/components/helpers/InfinityScroll";

const MessagesFrame = () => {
  const store = useRecoilValue(CurrentStoreState);

  const selectedConversation = useRecoilValue(SelectedConversationState);
  const [messages, setMessages] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  const handleFetchMessages = useCallback(() => {
    if (!selectedConversation?.id || !store?.slug) return;

    if (!currentPage) {
      setCurrentPage(1);

      return;
    }

    setIsLoading(true);
    return getMessages({
      conversationId: selectedConversation?.id,
      storeSlug: store?.slug,
      page: currentPage,
      limit: 10,
    })
      .then((res) => {
        setMessages((prev) => {
          if (currentPage === 1) {
            return res?.data?.sort((a: any, b: any) => {
              return dayjs(a?.createdAt).isAfter(dayjs(b?.createdAt)) ? 1 : -1;
            });
          }

          prev.push(...(res?.data || []));

          return prev?.sort((a, b) => {
            return dayjs(a?.createdAt).isAfter(dayjs(b?.createdAt)) ? 1 : -1;
          });
        });
        setTotal(res?.total || 0);
      })
      .finally(() => {
        setTimeout(() => {
          setIsLoading(false);
        }, 100);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, store?.slug]);

  useEffect(() => {
    handleFetchMessages();
  }, [handleFetchMessages]);

  useEffect(() => {
    emitter.on("message.created", (data) => {
      if (data?.conversationId !== selectedConversation?.id) {
        return;
      }

      setMessages((prev) => {
        prev.push(data);
        return prev;
      });

      setTotal((prev) => prev + 1);
    });

    return () => {
      emitter.off("message.created", () => {});
    };
  }, [selectedConversation?.id]);

  useEffect(() => {
    setIsLoading(true);
    setCurrentPage(0);
  }, [selectedConversation?.id]);

  return (
    <div className=" mr-[36px] ml-[36px]">
      <InfiniteScroll
        loader={
          <Skeleton
            avatar
            paragraph={{ rows: 1 }}
            active={messages?.length < total}
          />
        }
        className=" mx-auto my-10 min-h-[580px] max-h-[580px] overflow-y-hidden flex flex-col-reverse"
        fetchMore={() => {
          setCurrentPage((prev) => prev + 1);
        }}
        hasMore={messages?.length < total}
        endMessage={<></>}
      >
        <List
          dataSource={uniqBy(messages || [], "_id")}
          loading={isLoading}
          renderItem={(item) => <MessageItem key={item?.id} message={item} />}
        />
      </InfiniteScroll>
    </div>
  );
};

export default MessagesFrame;
