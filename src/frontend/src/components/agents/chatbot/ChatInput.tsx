import React, { useState, useEffect, useRef } from "react";
import { Button } from "@fluentui/react-components";
import {
  ChatInput as ChatInputFluent,
  ImperativeControlPlugin,
  ImperativeControlPluginRef,
} from "@fluentui-copilot/react-copilot";
import { ChatInputProps } from "./types";
import styles from "./ChatInput.module.css";

export const ChatInput: React.FC<ChatInputProps> = ({
  onSubmit,
  isGenerating,
  currentUserMessage,
}) => {
  const [inputText, setInputText] = useState<string>("");
  const [selectedFile, setSelectedFile] = useState<File | undefined>(undefined);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const controlRef = useRef<ImperativeControlPluginRef>(null);

  useEffect(() => {
    if (currentUserMessage !== undefined) {
      controlRef.current?.setInputText(currentUserMessage ?? "");
    }
  }, [currentUserMessage]);
  const onMessageSend = (text: string): void => {
    const trimmedText = text?.trim() ?? "";
    if (trimmedText !== "" || selectedFile) {
      onSubmit(trimmedText, selectedFile);
      setInputText("");
      setSelectedFile(undefined);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      controlRef.current?.setInputText("");
    }
  };

  return (
    <div className={styles.chatInputContainer}>
      <div className={styles.uploadRow}>
        <Button
          appearance="subtle"
          disabled={isGenerating}
          onClick={() => fileInputRef.current?.click()}
          size="small"
        >
          Upload document
        </Button>
        <input
          ref={fileInputRef}
          className={styles.hiddenFileInput}
          onChange={(event) => {
            const file = event.target.files?.[0];
            setSelectedFile(file);
          }}
          type="file"
        />
        {selectedFile ? (
          <>
            <span className={styles.selectedFileName}>{selectedFile.name}</span>
            <Button
              appearance="primary"
              disabled={isGenerating}
              onClick={() => onMessageSend(inputText ?? "")}
              size="small"
            >
              Send document
            </Button>
          </>
        ) : null}
      </div>
      <ChatInputFluent
        aria-label="Chat Input"
        charactersRemainingMessage={(_value: number) => ``} // needed per fluentui-copilot API
        data-testid="chat-input"
        disableSend={isGenerating}
        history={true}
        isSending={isGenerating}
        onChange={(
          _: React.ChangeEvent<HTMLInputElement>,
          d: { value: string }
        ) => {
          setInputText(d.value);
        }}
        onSubmit={() => {
          onMessageSend(inputText ?? "");
        }}
        placeholderValue="Type your message here..."
      >
        <ImperativeControlPlugin ref={controlRef} />
      </ChatInputFluent>
    </div>
  );
};

export default ChatInput;
