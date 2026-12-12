import { useState } from 'react';
import { LogOut, Trash2, Users, X } from 'lucide-react';
import type { Conversation } from '../../types/conversation.types';

export interface ChatDetailPanelProps {
  conversation?: Conversation;
  isOpen?: boolean;
  onClose?: () => void;
  onDelete?: (id: string) => void;
  onLeaveRoom?: (id: string, name: string) => void;
}

type PendingAction = 'delete' | 'leave';

const ChatDetailPanel = ({
  conversation,
  isOpen,
  onClose,
  onDelete,
  onLeaveRoom,
}: ChatDetailPanelProps) => {
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);

  if (isOpen !== true || conversation === undefined) {
    return null;
  }

  const isRoom = conversation.type === 'group';
  const memberCount = conversation.participants.length;
  const roomName = conversation.name;

  let displayName = conversation.name;
  if (displayName === undefined) {
    displayName = isRoom ? 'Phòng chat' : 'Cuộc hội thoại';
  }

  const avatarClassName = isRoom ? 'chat-avatar room-avatar' : 'chat-avatar';
  const avatarText = isRoom ? '#' : displayName.charAt(0);

  const handleClose = () => {
    setPendingAction(null);
    if (onClose !== undefined) {
      onClose();
    }
  };

  const handleConfirm = () => {
    if (pendingAction === 'leave') {
      if (onLeaveRoom !== undefined && roomName !== undefined) {
        onLeaveRoom(conversation.id, roomName);
      }
    } else if (pendingAction === 'delete' && onDelete !== undefined) {
      onDelete(conversation.id);
    }
    setPendingAction(null);
  };

  const confirmText = pendingAction === 'leave'
    ? 'Rời khỏi phòng này? Bạn sẽ không còn nhận tin nhắn của phòng.'
    : 'Xóa đoạn chat này? Hành động không thể hoàn tác.';

  return (
    <>
      <div className="modal-overlay" onClick={handleClose}>
        <div className="modal-card" onClick={(event) => event.stopPropagation()}>
          <div className="modal-header">
            <h2 className="modal-title">Quản lý đoạn chat</h2>
            <button type="button" className="modal-close-button" onClick={handleClose} title="Đóng">
              <X size={18} />
            </button>
          </div>

          <div className="modal-body">
            <div className="detail-summary">
              <span className={avatarClassName}>{avatarText}</span>
              <div className="chat-title">
                <span className="chat-name">{displayName}</span>
                <span className="chat-members">
                  <Users size={12} />
                  {isRoom ? `${memberCount} thành viên` : 'Trò chuyện trực tiếp'}
                </span>
              </div>
            </div>

            <div className="form-field">
              <span className="form-label">Thành viên ({memberCount})</span>
              <div className="member-list">
                {conversation.participants.map((user) => (
                  <div key={user.id} className="member-item">
                    <span className="member-avatar">{user.fullName.charAt(0)}</span>
                    <span className="member-name">{user.fullName}</span>
                    <span
                      className={
                        user.status === 'online' ? 'status-dot' : 'status-dot status-dot-offline'
                      }
                      title={user.status === 'online' ? 'Đang hoạt động' : 'Không hoạt động'}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="modal-footer">
            {isRoom ? (
              <button
                type="button"
                className="modal-button modal-button-danger"
                onClick={() => setPendingAction('leave')}
                title="Rời khỏi phòng"
              >
                <LogOut size={16} />
                Rời phòng
              </button>
            ) : (
              <button
                type="button"
                className="modal-button modal-button-danger"
                onClick={() => setPendingAction('delete')}
              >
                <Trash2 size={16} />
                Xóa đoạn chat
              </button>
            )}
            <button
              type="button"
              className="modal-button modal-button-secondary"
              onClick={handleClose}
            >
              Đóng
            </button>
          </div>
        </div>
      </div>

      {pendingAction !== null && (
        <div className="modal-overlay" onClick={() => setPendingAction(null)}>
          <div className="modal-card confirm-card" onClick={(event) => event.stopPropagation()}>
            <p className="confirm-text">{confirmText}</p>
            <div className="confirm-actions">
              <button
                type="button"
                className="modal-button modal-button-danger"
                onClick={handleConfirm}
              >
                {pendingAction === 'leave' ? <LogOut size={16} /> : <Trash2 size={16} />}
                {pendingAction === 'leave' ? 'Rời phòng' : 'Xóa'}
              </button>
              <button
                type="button"
                className="modal-button modal-button-secondary"
                onClick={() => setPendingAction(null)}
              >
                Hủy
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatDetailPanel;
