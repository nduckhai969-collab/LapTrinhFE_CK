import { SOCKET_EVENTS } from '../constants/socket.constants';
import { ensureAuthenticated } from './authSevices';
import { sendSocket } from './websocket.service';

interface UserStatusResponse {
    status: boolean;
}

const sendUserStatusRequest = async (
    username: string,
    event: typeof SOCKET_EVENTS.CHECK_USER_EXIST | typeof SOCKET_EVENTS.CHECK_USER_ONLINE,
): Promise<boolean> => {
    const response = await sendSocket<UserStatusResponse>(event, { user: username });
    return response.status;
};

export const checkUserExists = async (username: string): Promise<boolean> => {
    const normalizedUsername = username.trim();

    if (!normalizedUsername) {
        throw new Error('Vui lòng nhập tên đăng nhập.');
    }

    await ensureAuthenticated();
    return sendUserStatusRequest(normalizedUsername, SOCKET_EVENTS.CHECK_USER_EXIST);
};

export const checkUserOnline = async (username: string): Promise<boolean> => {
    const normalizedUsername = username.trim();

    if (!normalizedUsername) {
        throw new Error('Tên đăng nhập không hợp lệ.');
    }

    await ensureAuthenticated();
    return sendUserStatusRequest(normalizedUsername, SOCKET_EVENTS.CHECK_USER_ONLINE);
};
