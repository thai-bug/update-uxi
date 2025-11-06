import { Avatar, List } from "antd";
import { FC, useCallback, useMemo } from "react";
import { useRecoilValue } from "recoil";
import styles from "@/assets/styles/contact-center/ContactCenter.module.scss";
import classNames from "classnames";
import dayjs, { Dayjs } from "dayjs";
import {
  SelectedContactState,
  SelectedConversationState,
} from "@/services/contact-center/contact-center.state";

interface MessageItemProps {
  message?: any;
}
const MessageItem: FC<MessageItemProps> = ({ message }) => {
  const selectedConversation = useRecoilValue(SelectedConversationState);
  const selectContact = useRecoilValue(SelectedContactState);

  const isMine = useMemo(() => {
    if (message?.sender === selectContact?.phoneNumber) {
      return true;
    }

    return false;
  }, [message?.sender, selectContact?.phoneNumber]);

  const renderMessageTime = useCallback((time: Dayjs) => {
    const toDay = dayjs();
    if (toDay.diff(time, "day") < 1) {
      return time.format("h:mm A");
    }

    if (toDay.diff(time, "year") < 1) {
      return time.format("DD/MM h:mm A");
    }

    return time?.format("DD/MM/YYYY h:mm A");
  }, []);

  const renderMessageContent = useCallback(() => {
    switch (message?.type) {
      case "call":
        return (
          <div>
            <div className="italic">Make a call</div>
            <div className="text-[10px] text-gray-600">
              Call lasts in : {message?.callDuration - 1} s
            </div>
          </div>
        );

      default:
        return message?.content;
    }
  }, [message]);

  return (
    <List.Item
      className={classNames(
        isMine && styles.mine_message_item,
        styles.message_item
      )}
    >
      <List.Item.Meta
        avatar={
          <Avatar
            src={isMine ? message?.avatar : selectedConversation?.avatar}
            size={"large"}
          />
        }
        title={renderMessageContent()}
        description={renderMessageTime(dayjs(message?.createdAt))}
        className={classNames(styles.message_info, { [styles.mine]: isMine })}
      />
    </List.Item>
  );
};

export default MessageItem;
