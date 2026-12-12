import { useEffect, useRef } from 'react';
import type { Message } from '../../types/message.types';
import MessageItem from './MessageItem';

export interface MessageListProps {
  messages?: Message[];
  currentUserId?: string;
  senderNames?: Record<string, string>;
  isLoading?: boolean;
  hasOlderMessages?: boolean;
  isLoadingOlderMessages?: boolean;
  onLoadOlderMessages?: () => void;
}

const MessageList = ({
  messages,
  currentUserId,
  senderNames,
  isLoading,
  hasOlderMessages,
  isLoadingOlderMessages,
  onLoadOlderMessages,
}: MessageListProps) => {
  const listRef = useRef<HTMLDivElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const previousFirstMessageIdRef = useRef<string | null>(null);
  const previousLastMessageIdRef = useRef<string | null>(null);
  const previousScrollHeightRef = useRef(0);

  const firstMessageId = messages === undefined || messages.length === 0 ? null : messages[0].id;
  const lastMessageId = messages === undefined || messages.length === 0
    ? null
    : messages[messages.length - 1].id;

  useEffect(() => {
    const list = listRef.current;
    const hasAppendedMessage = lastMessageId !== previousLastMessageIdRef.current;
    const hasPrependedMessages = firstMessageId !== previousFirstMessageIdRef.current;

    if (hasAppendedMessage) {
      if (bottomRef.current !== null) {
        bottomRef.current.scrollIntoView({ block: 'end' });
      }
    } else if (hasPrependedMessages && list !== null) {
      list.scrollTop += list.scrollHeight - previousScrollHeightRef.current;
    }

    previousFirstMessageIdRef.current = firstMessageId;
    previousLastMessageIdRef.current = lastMessageId;
    if (list !== null) {
      previousScrollHeightRef.current = list.scrollHeight;
    }
  }, [firstMessageId, lastMessageId]);

  if (messages === undefined || messages.length === 0) {
    return (
      <div className="message-empty">
        {isLoading === true ? 'Đang tải tin nhắn...' : 'Chưa có tin nhắn nào'}
      </div>
    );
  }

  return (
    <div className="message-list" ref={listRef}>
      {hasOlderMessages === true && (
        <button
          type="button"
          className="message-load-more"
          onClick={onLoadOlderMessages}
          disabled={isLoadingOlderMessages === true}
        >
          {isLoadingOlderMessages === true ? 'Đang tải tin cũ hơn...' : 'Tải tin nhắn cũ hơn'}
        </button>
      )}
      {messages.map((message) => {
        let senderName: string | undefined = undefined;
        if (senderNames !== undefined) {
          senderName = senderNames[message.senderId];
        }

        return (
          <MessageItem
            key={message.id}
            message={message}
            isOwnMessage={message.senderId === currentUserId}
            senderName={senderName}
          />
        );
      })}
      <div ref={bottomRef} />
    </div>
  );
};

export default MessageList;
