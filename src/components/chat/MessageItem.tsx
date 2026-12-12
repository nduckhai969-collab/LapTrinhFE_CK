import type { Message } from '../../types/message.types';
import { DateTimeHelper } from '../../utils/datetime';

export interface MessageItemProps {
  message: Message;
  isOwnMessage?: boolean;
  senderName?: string;
}

const MessageItem = ({ message, isOwnMessage, senderName }: MessageItemProps) => {
  const isOwn = isOwnMessage === true;
  const rowClassName = isOwn ? 'message-row message-row-own' : 'message-row';

  const displayName = senderName === undefined || senderName === '' ? message.senderId : senderName;
  const avatarText = displayName.trim().charAt(0).toUpperCase() || '?';

  return (
    <div className={rowClassName}>
      <div className="message-body">
        {!isOwn && <span className="message-sender">{displayName}</span>}
        <div className="message-line">
          {!isOwn && <span className="message-avatar">{avatarText}</span>}
          <div className="message-bubble">
            <span className="message-content">{message.content}</span>
          </div>
        </div>
        <span className="message-time">{DateTimeHelper.from(message.createdAt).formatMessage()}</span>
      </div>
    </div>
  );
};

export default MessageItem;
