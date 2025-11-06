import emitter from "@/services/base/base.event";
import { SelectedConversationState } from "@/services/contact-center/contact-center.state";
import { Avatar, Button, Typography } from "antd";

import { useRecoilValue } from "recoil";

const ChatComposeHeader = () => {
  const selectedConversation = useRecoilValue(SelectedConversationState);

  return (
    <div className=" mb-[-34px] bg-white">
      {selectedConversation && (
        <div className="flex justify-between items-center  mr-[36px] ml-[36px]">
          <div className="py-3 flex gap-[12px]">
            <Avatar className="h-[60px] w-[60px]" />
            <div className="grid place-items-center">
              <Typography.Title level={5} className="my-0">
                {selectedConversation?.name ||
                  selectedConversation?.phoneNumber}
              </Typography.Title>
              <Typography.Text className="text-xs text-gray-400">
                {selectedConversation?.phoneNumber}
              </Typography.Text>
            </div>
          </div>
          <div className="flex gap-[12px] height-[32px]">
            <Button
              onClick={() => {
                emitter.emit("call.dial", selectedConversation?.phoneNumber);
              }}
              icon={<img src="/phoneIcon.svg" />}
              className="border-none"
            >
              <Typography className=" text-[20px] text-[#1879F4] font-bold w-auto">
                Voice Call
              </Typography>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatComposeHeader;
