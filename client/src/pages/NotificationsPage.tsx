import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageCircle, UserPlus, CheckCheck, BellRing } from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { Avatar } from '../components/Avatar';
import { EmptyState } from '../components/EmptyState';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useSocket } from '../contexts/SocketContext';
import { useToast } from '../contexts/ToastContext';
import { api } from '../services/api';
import { NotificationItem } from '../types';
import { formatRelativeTime } from '../utils/format';

export function NotificationsPage() {
  const { socket, setUnreadNotifications } = useSocket();
  const { showToast } = useToast();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'all' | 'unread'>('all');

  useEffect(() => {
    api
      .getNotifications()
      .then((res) => {
        setNotifications(res.notifications);
        setUnreadNotifications(res.unreadCount);
      })
      .catch((err) => {
        showToast(err instanceof Error ? err.message : 'Failed to load notifications.', 'error');
      })
      .finally(() => setLoading(false));
  }, [setUnreadNotifications, showToast]);

  useEffect(() => {
    if (!socket) return;

    const onNewNotif = (notif: NotificationItem) => {
      setNotifications((prev) => {
        if (prev.some((n) => n.id === notif.id)) return prev;
        return [notif, ...prev];
      });
    };

    socket.on('new_notification', onNewNotif);
    return () => {
      socket.off('new_notification', onNewNotif);
    };
  }, [socket]);

  useEffect(() => {
    const silentFetch = () => {
      if (document.visibilityState !== 'visible') return;
      api
        .getNotifications()
        .then((res) => {
          setNotifications((prev) => {
            if (
              prev.length === res.notifications.length &&
              JSON.stringify(prev) === JSON.stringify(res.notifications)
            ) {
              return prev;
            }
            return res.notifications;
          });
          setUnreadNotifications(res.unreadCount);
        })
        .catch(() => {
          // ignore transient background poll errors
        });
    };

    const intervalId = window.setInterval(silentFetch, 10000);
    window.addEventListener('focus', silentFetch);
    document.addEventListener('visibilitychange', silentFetch);
    socket?.on('connect', silentFetch);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', silentFetch);
      document.removeEventListener('visibilitychange', silentFetch);
      socket?.off('connect', silentFetch);
    };
  }, [socket, setUnreadNotifications]);

  const handleMarkRead = async (notif: NotificationItem) => {
    if (notif.is_read) return;
    try {
      const res = await api.markNotificationRead(notif.id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === notif.id ? { ...n, is_read: true } : n))
      );
      setUnreadNotifications(res.unreadCount);
    } catch {
      // ignore
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadNotifications(0);
      showToast('All activity marked as read.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Action failed.', 'error');
    }
  };

  const unreadCount = notifications.filter((n) => !n.is_read).length;
  const visibleNotifications =
    tab === 'unread' ? notifications.filter((n) => !n.is_read) : notifications;

  return (
    <AppLayout>
      <div className="space-y-5">
        {/* Activity Header */}
        <div className="togo-card rounded-3xl p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-300">
              <BellRing className="w-3.5 h-3.5" />
              Real-Time Alerts
            </div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight mt-0.5">
              Activity Center
            </h1>
            <p className="text-xs text-purple-900/65 dark:text-purple-200/70 mt-0.5">
              {unreadCount > 0 ? `${unreadCount} unread updates` : 'You are all caught up'}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="inline-flex rounded-2xl bg-purple-500/10 dark:bg-[#120720] border border-purple-300/30 dark:border-purple-500/25 p-1">
              <button
                type="button"
                onClick={() => setTab('all')}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                  tab === 'all'
                    ? 'togo-gradient-primary text-white shadow-sm'
                    : 'text-purple-900/70 dark:text-purple-200/70'
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setTab('unread')}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                  tab === 'unread'
                    ? 'togo-gradient-primary text-white shadow-sm'
                    : 'text-purple-900/70 dark:text-purple-200/70'
                }`}
              >
                Unread ({unreadCount})
              </button>
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold bg-rose-500/12 text-rose-700 dark:text-rose-300 hover:bg-rose-500/20 border border-rose-400/25 togo-btn"
              >
                <CheckCheck className="w-4 h-4" />
                Mark all read
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading activity..." />
        ) : visibleNotifications.length === 0 ? (
          <EmptyState
            title={tab === 'unread' ? 'No unread notifications' : 'No activity yet'}
            description={
              tab === 'unread'
                ? 'Every recent notification has been viewed.'
                : 'When people on your local Wi-Fi like, comment on your posts, or follow you, updates will appear here.'
            }
          />
        ) : (
          <div className="space-y-3">
            {visibleNotifications.map((notif) => {
              const targetUrl =
                notif.type === 'follow' || !notif.post_id
                  ? `/users/${notif.sender_id}`
                  : `/posts/${notif.post_id}`;

              const icon =
                notif.type === 'like' ? (
                  <Heart className="w-3.5 h-3.5 text-rose-500 fill-current" />
                ) : notif.type === 'comment' ? (
                  <MessageCircle className="w-3.5 h-3.5 text-purple-600 dark:text-purple-300" />
                ) : (
                  <UserPlus className="w-3.5 h-3.5 text-emerald-500" />
                );

              const label =
                notif.type === 'like'
                  ? 'liked your post'
                  : notif.type === 'comment'
                    ? 'commented on your post'
                    : 'started following you';

              return (
                <Link
                  key={notif.id}
                  to={targetUrl}
                  onClick={() => handleMarkRead(notif)}
                  className={`flex items-start gap-3.5 p-4 rounded-3xl border transition-all duration-200 animate-fade-slide-up hover:border-rose-400/45 ${
                    notif.is_read
                      ? 'togo-card'
                      : 'bg-gradient-to-r from-rose-500/12 via-purple-500/12 to-violet-500/10 dark:from-rose-950/50 dark:via-purple-950/60 dark:to-[#190D2E] border-rose-400/40 dark:border-purple-400/40 shadow-lg shadow-purple-950/10'
                  }`}
                >
                  <div className="relative shrink-0">
                    <Avatar
                      name={notif.sender.full_name}
                      src={notif.sender.profile_image}
                      size="md"
                    />
                    <span className="absolute -bottom-1 -right-1 p-1.5 rounded-full bg-white dark:bg-[#190D2E] shadow-md border border-purple-200/70 dark:border-purple-500/30">
                      {icon}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-[#1A0B2E] dark:text-purple-50 leading-snug">
                      <span className="font-bold">{notif.sender.full_name}</span>{' '}
                      <span className="text-purple-900/55 dark:text-purple-300/60">
                        (@{notif.sender.username})
                      </span>{' '}
                      <span className="text-purple-950/80 dark:text-purple-100/85">{label}</span>
                    </p>
                    {notif.post_excerpt && (
                      <p className="text-xs text-purple-900/60 dark:text-purple-200/65 mt-1.5 px-3 py-1.5 rounded-xl bg-purple-500/8 dark:bg-white/5 truncate italic">
                        &ldquo;{notif.post_excerpt}&rdquo;
                      </p>
                    )}
                    <p className="text-[11px] font-medium text-purple-900/50 dark:text-purple-300/55 mt-1.5">
                      {formatRelativeTime(notif.created_at)}
                    </p>
                  </div>

                  {!notif.is_read && (
                    <span className="w-2.5 h-2.5 rounded-full togo-gradient-primary shrink-0 mt-1.5 shadow-[0_0_8px_rgba(225,29,72,0.65)]" />
                  )}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
