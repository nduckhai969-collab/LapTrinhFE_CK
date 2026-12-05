import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import type { Conversation } from '../../types/conversation.types';
import ConversationList from '../chat/ConversationList';

export interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
  title?: string;
  conversations?: Conversation[];
  activeConversationId?: string;
  onSelectConversation?: (id: string) => void;
  children?: ReactNode;
}

const Sidebar = ({
  isOpen = false,
  onClose,
  title = 'Cuộc trò chuyện',
  conversations,
  activeConversationId,
  onSelectConversation,
  children,
}: SidebarProps) => {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="sidebar-overlay" onClick={onClose}>
      <aside
        className="sidebar-drawer"
        onClick={(event) => event.stopPropagation()}
        aria-label={title}
      >
        <div className="sidebar-header">
          <h2 className="sidebar-title">{title}</h2>
          {onClose !== undefined && (
            <button type="button" className="sidebar-close-button" onClick={onClose} title="Đóng">
              <X size={18} />
            </button>
          )}
        </div>
        <div className="sidebar-body">
          {children ?? (
            <ConversationList
              conversations={conversations}
              activeId={activeConversationId}
              onSelectConversation={onSelectConversation}
            />
          )}
        </div>
      </aside>
    </div>
  );
};

export default Sidebar;
