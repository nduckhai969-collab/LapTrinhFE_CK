import { useEffect, useRef } from 'react';
import type { SocketResponse } from '../types/socket.types';
import { onSocketMessage } from '../services/websocket.service';

export function useSocket(listener: (response: SocketResponse) => void): void {
  const listenerRef = useRef(listener);

  useEffect(
    function keepLatestListener() {
      listenerRef.current = listener;
    },
    [listener],
  );

  useEffect(function subscribeSocketMessages() {
    const unsubscribe = onSocketMessage((response) => {
      listenerRef.current(response);
    });
    return unsubscribe;
  }, []);
}
