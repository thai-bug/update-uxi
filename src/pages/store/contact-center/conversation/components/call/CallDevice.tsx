import { useCallback, useEffect, useRef, useState } from "react";

import * as Voice from "@twilio/voice-sdk";
import { Button, message, Modal } from "antd";
import { PhoneFilled } from "@ant-design/icons";
import classNames from "classnames";
import styles from "@/assets/styles/contact-center/ContactCenter.module.scss";
import dayjs from "dayjs";
import { useRecoilValue } from "recoil";
import { CurrentStoreState } from "@/services/store/store.state";
import { SelectedConversationState } from "@/services/contact-center/contact-center.state";
import { getVoiceToken } from "@/services/contact-center/contact-center.api";
import emitter from "@/services/base/base.event";

const CallDevice = () => {
  const store = useRecoilValue(CurrentStoreState);
  const selectedConversation = useRecoilValue(SelectedConversationState);
  const [count, setCount] = useState(0);
  const [incomingCall, setIncomingCall] = useState<any>(null);
  const [activeCall, setActiveCall] = useState<Voice.Call>();

  const [isModalVisible, setIsModalVisible] = useState(false);
  const deviceRef = useRef<Voice.Device | null>(null);
  const savedCallback = useRef<any>();

  const handleFetchToken = useCallback(async () => {
    if (!store?.slug) {
      return;
    }

    const result = await getVoiceToken({
      storeSlug: store?.slug,
    });

    return result;
  }, [store?.slug]);

  const handleDialCall = useCallback(
    async (phoneNumber: string) => {
      const currentDay = dayjs();
      if (!(currentDay?.hour() >= 6 && currentDay?.hour() < 23)) {
        message.error({
          content: "Only available between 6 AM to 11 PM",
        });
        return;
      }

      const params: any = {
        To: phoneNumber,
        callerId: selectedConversation?.id,
      };

      if (deviceRef.current) {
        try {
          const call = await deviceRef.current?.connect({
            params,
            rtcConstraints: {
              audio: true,
            },
          });
          if (call) {
            setIsModalVisible(true);
            setActiveCall(call);
          }

          call.on("accept", () => {
            savedCallback.current = setInterval(() => {
              setCount((count) => count + 1);
            }, 1000);
          });

          call.on("disconnect", () => {
            clearInterval(savedCallback.current);
            savedCallback.current = undefined;
            setCount(0);
            setIsModalVisible(false);
            setActiveCall(undefined);
          });

          call.on("cancel", () => {
            clearInterval(savedCallback.current);
            savedCallback.current = undefined;
            setCount(0);
            setIsModalVisible(false);
            setActiveCall(undefined);
          });
        } catch {
          message.error("Dial call failed");
        }
      }
    },
    [selectedConversation?.id]
  );

  const handleConnect = useCallback(async () => {
    deviceRef.current?.register();

    deviceRef?.current?.audio?.setAudioConstraints({
      autoGainControl: false,
      echoCancellation: false,
      noiseSuppression: true,
    });

    deviceRef.current?.on("incoming", (data) => {
      setIsModalVisible(true);
      setIncomingCall(data);
    });
  }, []);

  useEffect(() => {
    emitter.on("call.dial", handleDialCall);

    return () => {
      emitter.off("call.dial", handleDialCall);
    };
  }, [handleDialCall]);

  useEffect(() => {
    handleFetchToken().then((token) => {
      deviceRef.current = new Voice.Device(token);
      if (deviceRef.current) {
        handleConnect();
      }
    });

    return () => {
      deviceRef?.current?.disconnectAll();
      deviceRef?.current?.unregister();
      deviceRef?.current?.destroy();
    };
  }, [handleConnect, handleFetchToken]);

  useEffect(() => {
    return () => {
      if (savedCallback.current) {
        clearInterval(savedCallback.current);
      }
      savedCallback.current = undefined;
      setCount(0);
    };
  }, []);

  useEffect(() => {
    if (!incomingCall) return;

    incomingCall.on("disconnect", () => {
      if (savedCallback.current) {
        clearInterval(savedCallback.current);
      }
      savedCallback.current = undefined;
      setCount(0);
      setIsModalVisible(false);
    });
  }, [incomingCall]);

  return (
    <Modal centered closable={false} open={isModalVisible} footer={null}>
      <div className="grid gap-2">
        {(incomingCall || activeCall) && (
          <div className="text-center text-gray-500 text-lg font-semibold">
            {incomingCall?.parameters?.From ||
              activeCall?.customParameters?.get("To")}
          </div>
        )}

        {savedCallback.current && (
          <div className="text-center text-gray-300 text-sm">
            {dayjs(count?.toString(), "ss").format("mm:ss")}
          </div>
        )}

        <div className="flex justify-around">
          {!savedCallback.current && !activeCall && (
            <Button
              onClick={() => {
                if (incomingCall) {
                  incomingCall?.accept({
                    rtcConfiguration: {
                      sdpSemantics: "unified-plan",
                      enableDtlsSrtp: true,
                    },
                  });
                  savedCallback.current = setInterval(() => {
                    setCount((prev) => prev + 1);
                  }, 1000);
                }
              }}
              icon={<PhoneFilled className="text-xl animate-ping " />}
              className={classNames(
                styles.accept_incoming_call,
                "rounded-[50%] "
              )}
            />
          )}

          <Button
            danger
            onClick={() => {
              if (incomingCall) {
                incomingCall?.disconnect();
                incomingCall.reject();
                setIncomingCall(null);
              } else if (activeCall) {
                activeCall.disconnect();
              }
              if (savedCallback.current) {
                clearInterval(savedCallback.current);
                savedCallback.current = undefined;
              }
              setCount(0);

              setIsModalVisible(false);
            }}
            className={classNames(
              styles.reject_incoming_call,
              "rounded-[50%] "
            )}
          >
            Cancel
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default CallDevice;
