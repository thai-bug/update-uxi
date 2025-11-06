import { useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useState } from "react";

import { Avatar, Button, List, Typography } from "antd";
import styles from "@/assets/styles/contact-center/ContactCenter.module.scss";
import { MoreOutlined } from "@ant-design/icons";
import { dayjs } from "@/utils/dayjs";
import { Dayjs } from "dayjs";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";

import ModifyConversationModal from "./ModifyConversationModal";
import classNames from "classnames";
import { uniqBy } from "lodash";
import { CurrentStoreState } from "@/services/store/store.state";
import {
  SelectedContactState,
  SelectedConversationState,
} from "@/services/contact-center/contact-center.state";
import { getRouteApi } from "@tanstack/react-router";
import { IContactConversation } from "@/services/contact-center/contact-center.type";
import {
  getContactDetail,
  getConversationDetail,
  getConversations,
} from "@/services/contact-center/contact-center.api";
import emitter from "@/services/base/base.event";
import InfiniteScroll from "@/components/helpers/InfinityScroll";

const routeApi = getRouteApi(
  "/_authenticated/$slug/contact-center/conversations/"
);

const ConversationsList = () => {
  const store = useRecoilValue(CurrentStoreState);

  const [selectedConversation, setSelectedConversation] = useRecoilState(
    SelectedConversationState
  );
  const setSelectedContact = useSetRecoilState(SelectedContactState);

  const searchParams: any = routeApi.useSearch();
  const navigate = routeApi.useNavigate();

  const conversationId = useMemo(() => {
    return searchParams?.["conversationId"];
  }, [searchParams]);

  const [openModifyConversationModal, setOpenModifyConversationModal] =
    useState(false);
  const [conversations, setConversations] = useState<IContactConversation[]>(
    []
  );
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  const { data: conversation } = useQuery({
    queryKey: ["contact-centers", "conversations", conversationId, store?.slug],
    queryFn: () =>
      getConversationDetail({
        id: conversationId || "",
        storeSlug: store?.slug,
      }),
    refetchOnWindowFocus: false,
    enabled: !!conversationId,
  });

  const { data: contactDetail } = useQuery({
    queryKey: [
      "contact-centers",
      "contacts",
      selectedConversation?.contactId,
      store?.slug,
    ],
    queryFn: () =>
      getContactDetail({
        id: selectedConversation?.contactId || "",
        storeSlug: store?.slug,
      }),
    refetchOnWindowFocus: false,
    enabled: !!selectedConversation,
  });

  const handleFetchConversations = useCallback(
    (page?: number) => {
      setIsLoading(true);
      if (!store?.slug) return;

      return getConversations({
        storeSlug: store?.slug,
        page: page || currentPage,
        limit: 20,
        sorters: [["updatedAt", "desc"]],
      })
        .then((res) => {
          setConversations((prev) => {
            prev.push(...(res?.data || []));

            return prev?.sort((a, b) => {
              return dayjs(a?.updatedAt).isAfter(dayjs(b?.updatedAt)) ? -1 : 1;
            });
          });

          setTotal(res?.total || 0);
        })
        .finally(() => {
          setIsLoading(false);
        });
    },
    [currentPage, store?.slug]
  );

  const renderUpdateTime = useCallback((time: Dayjs) => {
    const toDay = dayjs();
    if (toDay.diff(time, "day") < 1) {
      return time.format("HH:mm");
    }

    if (toDay.diff(time, "year") < 1) {
      return time.format("DD/MM HH:mm");
    }

    return time?.format("DD/MM/YYYY HH:mm");
  }, []);

  useEffect(() => {
    if (!conversation) {
      return;
    }

    setSelectedConversation(conversation);
  }, [conversation, setSelectedConversation]);

  useEffect(() => {
    if (!contactDetail) {
      return;
    }

    setSelectedContact(contactDetail);
  }, [contactDetail, setSelectedContact]);

  useEffect(() => {
    handleFetchConversations();
  }, [handleFetchConversations]);

  useEffect(() => {
    emitter.on("message.created", () => {
      handleFetchConversations(0);
    });

    return () => {
      emitter.off("message.created", () => {});
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <div className="flex items-center justify-between px-2">
        <Typography className="text-[#1879F4] text-[32px] font-bold">
          Conversations
        </Typography>
        <Button
          type="link"
          icon={<img src="/addConversationIcon.svg" />}
          onClick={() => setOpenModifyConversationModal(true)}
        />
      </div>
      <InfiniteScroll
        loader={<p>loading...</p>}
        className=" mx-auto my-10 max-h-[700px] overflow-y-scroll"
        fetchMore={() => {
          setCurrentPage((prev) => prev + 1);
        }}
        hasMore={conversations?.length < total}
        endMessage={null}
      >
        <List
          dataSource={uniqBy(conversations || [], "id")}
          loading={isLoading}
          rowKey={"id"}
          renderItem={(item) => (
            <List.Item
              key={item?.id}
              extra={
                <div
                  className="text-right"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="self-start text-gray-500 text-xs">
                    {renderUpdateTime(dayjs(item?.updatedAt))}
                  </div>
                  <Button type="text" icon={<MoreOutlined />} />
                </div>
              }
              className={classNames(
                styles.conversation_item,
                conversationId === item?.id &&
                  styles?.selected_conversation_item
              )}
              onClick={() => {
                navigate({
                  search: {
                    ...searchParams,
                    conversationId: item?.id,
                  },
                });
                // searchParams.set("conversationId", item?.id);
                // setSearchParams(searchParams, { replace: true });
              }}
            >
              <List.Item.Meta
                avatar={<Avatar src={item.avatar} size={"large"} />}
                title={item.name || item?.phoneNumber}
                // className={classNames(styles.a)}
                description={
                  <>
                    {item.phoneNumber}
                    <br />
                    {item?.lastMessage}
                  </>
                }
                children={item.lastMessage}
              />
            </List.Item>
          )}
        />
      </InfiniteScroll>

      <ModifyConversationModal
        onClose={() => {
          setOpenModifyConversationModal(false);
        }}
        onOk={() => {
          handleFetchConversations(1);
          setOpenModifyConversationModal(false);
        }}
        open={openModifyConversationModal}
      />
    </>
  );
};

export default ConversationsList;
