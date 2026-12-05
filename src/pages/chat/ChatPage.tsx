import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import type { Conversation, CreateConversationPayload, Message, User } from '../../types';
import SearchInput from '../../components/common/SearchInput';
import ConversationList from '../../components/chat/ConversationList';
import ChatHeader from '../../components/chat/ChatHeader';
import MessageList from '../../components/chat/MessageList';
import MessageInput from '../../components/chat/MessageInput';
import CreateRoomModal from '../../components/chat/CreateRoomModal';
import ChatDetailPanel from '../../components/chat/ChatDetailPanel';
import { mockUsers, mockCurrentUser } from '../../data/mockData';
import { getAuthSession, getUserList } from '../../services/authSevices';
import { ROOM_TYPE } from '../../constants/app.constants';
import { useOnlineStatusPolling } from '../../hooks/useOnlineStatusPolling';
import { onSocketMessage } from '../../services/websocket.service';
import { getConversationMessages, mapIncomingChatResponse, sendConversationMessage } from '../../services/chatService';
import './chat.css';

const ChatPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const session = getAuthSession();
  const currentUserId = session?.username ?? mockCurrentUser.id;
  const senderNames: Record<string, string> = {
    [currentUserId]: session?.username ?? mockCurrentUser.fullName,
  };
  mockUsers.forEach((user) => {
    senderNames[user.id] = user.fullName;
  });
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isCreateRoomOpen, setIsCreateRoomOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isLoadingConversations, setIsLoadingConversations] = useState(true);
  const [conversationError, setConversationError] = useState('');
  const [messageError, setMessageError] = useState('');
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const selectedConversation = conversations.find(
    (conversation) => conversation.id === selectedConversationId,
  ) ?? null;

  useEffect(() => {
    const routeState = location.state as { notificationConversationId?: unknown } | null;
    const conversationId = routeState?.notificationConversationId;
    if (typeof conversationId !== 'string' || conversations.length === 0) return;

    const applyRouteSelection = () => {
      if (conversations.some((conversation) => conversation.id === conversationId)) {
        setSelectedConversationId(conversationId);
      }
    };

    applyRouteSelection();
    navigate(`${location.pathname}${location.search}`, { replace: true, state: null });
  }, [conversations, location.pathname, location.search, location.state, navigate]);

  useEffect(() => {
    let isCurrent = true;

    getUserList()
      .then((entries) => {
        if (!isCurrent) {
          return;
        }

        const serverConversations: Conversation[] = entries.map((entry) => {
          const isGroup = entry.type === ROOM_TYPE;
          const participant: User = {
            id: entry.name,
            fullName: entry.name,
            email: '',
            status: 'offline',
          };

          return {
            id: `${entry.type}:${entry.name}`,
            type: isGroup ? 'group' : 'direct',
            name: entry.name,
            participants: isGroup ? [] : [participant],
            unreadCount: 0,
            updatedAt: entry.actionTime,
          };
        });

        setConversations(serverConversations);
      })
      .catch((error: unknown) => {
        if (isCurrent) {
          setConversationError(
            error instanceof Error ? error.message : 'Không tải được danh sách hội thoại.',
          );
        }
      })
      .finally(() => {
        if (isCurrent) {
          setIsLoadingConversations(false);
        }
      });

    return () => {
      isCurrent = false;
    };
  }, []);

  useOnlineStatusPolling(conversations);

  useEffect(() => {
    if (selectedConversation === null) return;
    let isCurrent = true;

    const loadMessages = async () => {
      setIsLoadingMessages(true);
      setMessageError('');
      try {
        const loadedMessages = await getConversationMessages(selectedConversation);
        if (!isCurrent) return;
        setMessages((current) => [
          ...current.filter((message) => message.conversationId !== selectedConversation.id),
          ...loadedMessages,
        ]);
      } catch (error: unknown) {
        if (isCurrent) {
          setMessageError(error instanceof Error ? error.message : 'Không tải được lịch sử tin nhắn.');
        }
      } finally {
        if (isCurrent) {
          setIsLoadingMessages(false);
        }
      }
    };

    void loadMessages();
    return () => { isCurrent = false; };
  }, [selectedConversation]);

  useEffect(() => onSocketMessage((response) => {
    if (response.event === 'SEND_CHAT' && response.status === 'error') {
      setMessageError(response.mes ?? 'Máy chủ từ chối gửi tin nhắn.');
      return;
    }
    const incomingMessage = mapIncomingChatResponse(response, conversations);
    if (incomingMessage === null) return;
    setMessages((current) => {
      if (current.some((message) => message.id === incomingMessage.id)) return current;
      const isOwnEcho = incomingMessage.senderId === currentUserId
        && current.some((message) => message.id.startsWith('local-')
          && message.senderId === incomingMessage.senderId
          && message.conversationId === incomingMessage.conversationId
          && message.content === incomingMessage.content);
      return isOwnEcho ? current : [...current, incomingMessage];
    });
  }), [conversations, currentUserId]);

  let activeConversationId: string | undefined = undefined;
  if (selectedConversationId !== null) {
    activeConversationId = selectedConversationId;
  }

  const conversationMessages = messages.filter(
    (message) => message.conversationId === selectedConversationId,
  );

  const keyword = searchValue.trim().toLowerCase();
  const filteredConversations = keyword === ''
    ? conversations
    : conversations.filter(
      (conversation) => (conversation.name ?? '').toLowerCase().includes(keyword),
    );

  const handleSelectConversation = (id: string) => {
    setSelectedConversationId(id);
    setConversations((prevConversations) =>
      prevConversations.map((conversation) => {
        if (conversation.id === id && conversation.unreadCount > 0) {
          return { ...conversation, unreadCount: 0 };
        }
        return conversation;
      }),
    );
  };

  const handleSendMessage = async (content: string) => {
    if (selectedConversation === null) {
      return;
    }
    setMessageError('');
    try {
      const sentMessage = await sendConversationMessage(selectedConversation, content);
      setMessages((current) => current.some((message) => message.id === sentMessage.id)
        ? current
        : [...current, sentMessage]);
    } catch (error: unknown) {
      setMessageError(error instanceof Error ? error.message : 'Không gửi được tin nhắn.');
    }
  };

  const handleCreateRoom = (payload: CreateConversationPayload) => {
    const participants: User[] = [];
    payload.participantIds.forEach((id) => {
      const user = mockUsers.find((item) => item.id === id);
      if (user !== undefined) {
        participants.push(user);
      }
    });

    let roomName = payload.name;
    if (payload.type === 'direct' && participants.length > 0) {
      roomName = participants[0].fullName;
    }
    if (roomName === undefined || roomName === '') {
      roomName = 'Phòng mới';
    }

    const newConversation: Conversation = {
      id: `conversation-${Date.now()}`,
      type: payload.type,
      name: roomName,
      participants,
      unreadCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setConversations((prevConversations) => [newConversation, ...prevConversations]);
    setSelectedConversationId(newConversation.id);
  };

  const handleRenameConversation = (id: string, name: string) => {
    setConversations((prevConversations) =>
      prevConversations.map((conversation) => {
        if (conversation.id === id) {
          return { ...conversation, name, updatedAt: new Date().toISOString() };
        }
        return conversation;
      }),
    );
  };

  const handleDeleteConversation = (id: string) => {
    setConversations((prevConversations) =>
      prevConversations.filter((conversation) => conversation.id !== id),
    );
    if (selectedConversationId === id) {
      setSelectedConversationId(null);
    }
    setIsDetailOpen(false);
  };

  return (
    <div className="chat-page">
      <aside className="conversation-panel">
        <div className="conversation-toolbar">
          <SearchInput
            className="conversation-search"
            placeholder="Tìm kiếm cuộc trò chuyện"
            value={searchValue}
            onChange={setSearchValue}
          />
          <button
            type="button"
            className="create-room-button"
            onClick={() => setIsCreateRoomOpen(true)}
            title="Tạo phòng chat"
          >
            <Plus size={24} />
          </button>
        </div>
        {conversationError && <p className="error-message">{conversationError}</p>}
        {isLoadingConversations ? (
          <div className="conversation-empty">Đang tải hội thoại...</div>
        ) : (
          <ConversationList
            conversations={filteredConversations}
            activeId={activeConversationId}
            emptyMessage={keyword === '' ? undefined : 'Không tìm thấy cuộc trò chuyện phù hợp.'}
            onSelectConversation={handleSelectConversation}
          />
        )}
      </aside>

      <section className="chat-area">
        {selectedConversation !== null ? (
          <>
            <ChatHeader
              conversation={selectedConversation}
              onOpenDetail={() => setIsDetailOpen(true)}
            />
            <MessageList
              messages={conversationMessages}
              currentUserId={currentUserId}
              senderNames={senderNames}
            />
            {isLoadingMessages && <p className="message-empty">Đang tải tin nhắn...</p>}
            {messageError && <p className="error-message">{messageError}</p>}
            <MessageInput onSendMessage={(content) => { void handleSendMessage(content); }} />
          </>
        ) : (
          <div className="chat-placeholder">Chọn một cuộc hội thoại để bắt đầu</div>
        )}
      </section>

      <CreateRoomModal
        isOpen={isCreateRoomOpen}
        users={mockUsers}
        onClose={() => setIsCreateRoomOpen(false)}
        onCreate={handleCreateRoom}
      />

      <ChatDetailPanel
        key={selectedConversationId === null ? 'none' : selectedConversationId}
        conversation={selectedConversation === null ? undefined : selectedConversation}
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        onRename={handleRenameConversation}
        onDelete={handleDeleteConversation}
      />
    </div>
  );
};

export default ChatPage;
