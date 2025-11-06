import ChatComposeHeader from "./ChatComposeHeader";
import { Result } from "antd";
import MessagesFrame from "./MessagesFrame";
import ChatTextBox from "./ChatTextBox";
import { useRecoilValue } from "recoil";
import { MessageOutlined } from "@ant-design/icons";
import classNames from "classnames";
import { SelectedConversationState } from "@/services/contact-center/contact-center.state";

const ChatComposer = () => {
  const selectedConversation = useRecoilValue(SelectedConversationState);

  return (
    <div
      className={classNames("bg-[#E3F3FF] w-full h-full", {
        ["flex items-center justify-center"]: !selectedConversation,
      })}
    >
      {!!selectedConversation && (
        <>
          <ChatComposeHeader />
          <MessagesFrame />
          <ChatTextBox />
        </>
      )}
      {!selectedConversation && (
        <Result
          icon={<MessageOutlined />}
          title="Select a conversation to start messaging"
        />
      )}
    </div>
  );
};

export default ChatComposer;
