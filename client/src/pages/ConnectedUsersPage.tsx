import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, UserPlus, UserCheck, Users as UsersIcon, X, Radio } from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { Avatar } from '../components/Avatar';
import { EmptyState } from '../components/EmptyState';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { useToast } from '../contexts/ToastContext';
import { api } from '../services/api';
import { UserCard } from '../types';

export function ConnectedUsersPage() {
  const { user: currentUser } = useAuth();
  const { connected, onlineUserIds, socket } = useSocket();
  const { showToast } = useToast();

  const [users, setUsers] = useState<UserCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'online'>('all');

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(() => {
      setLoading(true);
      api
        .getUsers(search.trim())
        .then((res) => {
          if (!cancelled) setUsers(res.users);
        })
        .catch((err) => {
          if (!cancelled) {
            showToast(err instanceof Error ? err.message : 'Failed to load users.', 'error');
          }
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 200);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [search, showToast]);

  useEffect(() => {
    let cancelled = false;

    const silentFetch = () => {
      if (document.visibilityState !== 'visible') return;
      api
        .getUsers(search.trim())
        .then((res) => {
          if (cancelled) return;
          setUsers((prev) => {
            if (
              prev.length === res.users.length &&
              JSON.stringify(prev) === JSON.stringify(res.users)
            ) {
              return prev;
            }
            return res.users;
          });
        })
        .catch(() => {
          // silent background refresh ignores transient errors
        });
    };

    const intervalId = window.setInterval(silentFetch, 10000);
    window.addEventListener('focus', silentFetch);
    document.addEventListener('visibilitychange', silentFetch);
    socket?.on('connect', silentFetch);
    socket?.on('user_profile_updated', silentFetch);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
      window.removeEventListener('focus', silentFetch);
      document.removeEventListener('visibilitychange', silentFetch);
      socket?.off('connect', silentFetch);
      socket?.off('user_profile_updated', silentFetch);
    };
  }, [search, socket]);

  const enrichedUsers = users.map((u) => ({
    ...u,
    is_online: connected ? onlineUserIds.has(u.id) : u.is_online,
  }));

  const displayedUsers =
    filter === 'online' ? enrichedUsers.filter((u) => u.is_online) : enrichedUsers;

  const onlineCount = enrichedUsers.filter((u) => u.is_online).length;

  const handleToggleFollow = async (target: UserCard) => {
    try {
      const res = target.is_following
        ? await api.unfollowUser(target.id)
        : await api.followUser(target.id);
      setUsers((prev) =>
        prev.map((u) =>
          u.id === target.id
            ? { ...u, is_following: res.following, followers_count: res.followers_count }
            : u
        )
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not update follow status.', 'error');
    }
  };

  return (
    <AppLayout>
      <div className="space-y-5">
        {/* People Radar Header */}
        <div className="togo-card rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-300">
              <Radio className="w-3.5 h-3.5 animate-pulse" />
              Local Network Directory
            </div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight mt-0.5">
              People on TOGO
            </h1>
            <p className="text-xs text-purple-900/65 dark:text-purple-200/70 mt-0.5">
              {onlineCount} active right now · {enrichedUsers.length} members in this network
            </p>
          </div>

          <div className="inline-flex rounded-2xl bg-purple-500/10 dark:bg-[#120720] border border-purple-300/30 dark:border-purple-500/25 p-1">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                filter === 'all'
                  ? 'togo-gradient-primary text-white shadow-md'
                  : 'text-purple-900/70 dark:text-purple-200/70 hover:text-[#1A0B2E] dark:hover:text-white'
              }`}
            >
              All ({enrichedUsers.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('online')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                filter === 'online'
                  ? 'togo-gradient-primary text-white shadow-md'
                  : 'text-purple-900/70 dark:text-purple-200/70 hover:text-[#1A0B2E] dark:hover:text-white'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              Online ({onlineCount})
            </button>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-purple-500 dark:text-purple-300 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search people by name or @username..."
            className="w-full rounded-2xl togo-card pl-11 pr-10 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/60 transition-all"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-purple-400 hover:text-rose-500"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {loading ? (
          <LoadingSpinner label="Scanning network members..." />
        ) : displayedUsers.length === 0 ? (
          <EmptyState
            title={filter === 'online' ? 'No users online matching filter' : 'No users found'}
            description={
              search
                ? `No community members matched "${search}".`
                : 'Invite friends on the same Wi-Fi hotspot to create a TOGO account!'
            }
          />
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {displayedUsers.map((person) => (
              <div
                key={person.id}
                className="togo-card rounded-3xl overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-0.5 hover:border-rose-400/40 animate-fade-slide-up"
              >
                {/* Signature Top Accent Strip */}
                <div className="h-2 w-full bg-gradient-to-r from-[#881337] via-[#E11D48] to-[#7C3AED]" />

                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <Link to={`/users/${person.id}`} className="shrink-0">
                      <Avatar
                        name={person.full_name}
                        src={person.profile_image}
                        size="md"
                        isOnline={person.is_online}
                      />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <Link
                          to={`/users/${person.id}`}
                          className="font-display font-bold text-sm truncate hover:text-rose-600 dark:hover:text-rose-300 transition-colors"
                        >
                          {person.full_name}
                        </Link>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                            person.is_online
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-400/25'
                              : 'bg-purple-500/10 text-purple-700/70 dark:text-purple-300/60'
                          }`}
                        >
                          {person.is_online ? 'Online' : 'Offline'}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-purple-900/55 dark:text-purple-300/65 truncate">
                        @{person.username}
                      </p>
                      {person.bio && (
                        <p className="text-xs text-purple-950/75 dark:text-purple-100/75 mt-2 line-clamp-2 leading-relaxed">
                          {person.bio}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-purple-200/40 dark:border-purple-500/15">
                    <span className="text-xs font-semibold text-purple-900/60 dark:text-purple-200/65 flex items-center gap-1.5">
                      <UsersIcon className="w-3.5 h-3.5 text-purple-500" />
                      {person.posts_count ?? 0} posts
                    </span>
                    <div className="flex items-center gap-2">
                      {currentUser?.id !== person.id && (
                        <button
                          type="button"
                          onClick={() => handleToggleFollow(person)}
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-all togo-btn ${
                            person.is_following
                              ? 'bg-purple-500/12 dark:bg-purple-400/15 text-purple-900 dark:text-purple-100'
                              : 'togo-gradient-primary text-white shadow-sm'
                          }`}
                        >
                          {person.is_following ? (
                            <>
                              <UserCheck className="w-3.5 h-3.5" />
                              Following
                            </>
                          ) : (
                            <>
                              <UserPlus className="w-3.5 h-3.5" />
                              Follow
                            </>
                          )}
                        </button>
                      )}
                      <Link
                        to={`/users/${person.id}`}
                        className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#1A0B2E] dark:bg-white text-white dark:text-[#1A0B2E] hover:opacity-90 transition-opacity togo-btn"
                      >
                        Profile
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
