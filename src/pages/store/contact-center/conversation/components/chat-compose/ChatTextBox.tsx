import { SendOutlined } from "@ant-design/icons";
import { useMutation } from "@tanstack/react-query";
import { Button, Input, message } from "antd";
import React, { useCallback, useMemo } from "react";
import { useRecoilValue } from "recoil";
import styles from "@/assets/styles/contact-center/ContactCenter.module.scss";
import classNames from "classnames";
import { dayjs } from "@/utils/dayjs";
import { CurrentStoreState } from "@/services/store/store.state";
import { createMessage } from "@/services/contact-center/contact-center.api";
import {
  SelectedContactState,
  SelectedConversationState,
} from "@/services/contact-center/contact-center.state";

const ChatTextBox = () => {
  const store = useRecoilValue(CurrentStoreState);

  const selectedConversation = useRecoilValue(SelectedConversationState);
  const selectedContact = useRecoilValue(SelectedContactState);
  const [sentMessage, setSentMessage] = React.useState("");

  const isDisabledInTime = useMemo(() => {
    const currentDay = dayjs();
    if (!(currentDay?.hour() >= 6 && currentDay?.hour() < 23)) {
      return true;
    }

    return false;
  }, []);

  const createMessageMutate = useMutation({
    mutationFn: createMessage,
    onSuccess: () => setSentMessage(""),
    onError: () => {
      message.error({
        content: "Create message failed",
      });
    },
  });

  const handleCreateMessage = useCallback(() => {
    createMessageMutate.mutate({
      storeSlug: store?.slug,
      contactId: selectedConversation?.contactId,
      conversationId: selectedConversation?.id,
      content: sentMessage,
      phoneNumber: selectedConversation?.phoneNumber,
      sender: selectedContact?.phoneNumber,
    });
  }, [
    createMessageMutate,
    selectedContact?.phoneNumber,
    selectedConversation?.contactId,
    selectedConversation?.id,
    selectedConversation?.phoneNumber,
    sentMessage,
    store?.slug,
  ]);

  return (
    <div className="py-4 px-[16px]">
      <Input.Search
        enterButton={
          <Button
            loading={createMessageMutate.isPending}
            icon={<SendOutlined />}
            disabled={isDisabledInTime}
          />
        }
        disabled={isDisabledInTime}
        rootClassName={styles.input_chat_conversations_container}
        className={classNames(styles.input_chat_conversations)}
        autoFocus
        value={sentMessage}
        placeholder={
          isDisabledInTime
            ? "Only available between 6 AM to 11 PM"
            : "Text a message"
        }
        onChange={(e) => {
          setSentMessage(e.target.value);
        }}
        loading={createMessageMutate.isPending}
        onSearch={handleCreateMessage}
      />
    </div>
  );
};

export default ChatTextBox;
