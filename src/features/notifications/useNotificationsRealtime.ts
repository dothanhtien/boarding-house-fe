import { useEffect, useState } from "react";
import {
  HttpTransportType,
  HubConnectionBuilder,
  LogLevel,
} from "@microsoft/signalr";
import { useQueryClient } from "@tanstack/react-query";
import { notificationsApi } from "./api";
import { RECONNECT_DELAYS_MS } from "./constants";
import { notificationKeys } from "./queries";

export function useNotificationsRealtime(): boolean {
  const queryClient = useQueryClient();
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    let isStopped = false;
    let failedAttempts = 0;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;

    const hubUrl = new URL(
      "/hubs/notifications",
      process.env.NEXT_PUBLIC_BASE_API_URL,
    ).toString();
    const connection = new HubConnectionBuilder()
      .withUrl(hubUrl, {
        transport: HttpTransportType.WebSockets,
        skipNegotiation: true,
      })
      .configureLogging(LogLevel.None)
      .build();

    const refresh = () =>
      queryClient.invalidateQueries({ queryKey: notificationKeys.all });

    const connect = async () => {
      try {
        await connection.start();
      } catch {
        scheduleReconnect(connect);
        return;
      }
      if (isStopped) return;

      failedAttempts = 0;
      setIsConnected(true);
      // A signal sent while there was no connection is lost
      void refresh();
    };

    const reconnect = async () => {
      await queryClient
        .fetchQuery({
          queryKey: notificationKeys.unreadCount(),
          queryFn: ({ signal }) => notificationsApi.getUnreadCount(signal),
          staleTime: 0,
          retry: false,
        })
        .catch(() => undefined);
      if (!isStopped) await connect();
    };

    const scheduleReconnect = (attempt: () => Promise<void>) => {
      if (isStopped) return;
      const delay =
        RECONNECT_DELAYS_MS[
          Math.min(failedAttempts, RECONNECT_DELAYS_MS.length - 1)
        ];
      failedAttempts += 1;
      retryTimer = setTimeout(attempt, delay * (0.5 + Math.random()));
    };

    connection.on("NotificationsChanged", refresh);
    connection.onclose(() => {
      if (isStopped) return;
      setIsConnected(false);
      scheduleReconnect(reconnect);
    });
    void connect();

    return () => {
      isStopped = true;
      clearTimeout(retryTimer);
      void connection.stop();
    };
  }, [queryClient]);

  return isConnected;
}
