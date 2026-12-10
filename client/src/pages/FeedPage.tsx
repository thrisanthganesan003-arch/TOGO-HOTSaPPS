import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ImagePlus, Send, X, Maximize2, RefreshCw, Sparkles, Radio } from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { Avatar } from '../components/Avatar';
import { PostCard } from '../components/PostCard';
import { EmptyState } from '../components/EmptyState';
import { PostSkeleton } from '../components/LoadingSpinner';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { useToast } from '../contexts/ToastContext';
import { api } from '../services/api';
import { Post } from '../types';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

export function FeedPage() {
  const { user } = useAuth();
  const { socket, onlineUsers, connected } = useSocket();
  const { showToast } = useToast();

  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [quickText, setQuickText] = useState('');
  const [quickImage, setQuickImage] = useState<File | null>(null);
  const [quickPreview, setQuickPreview] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const loadFeed = useCallback(async (mode: 'initial' | 'manual' | 'silent' = 'initial') => {
    if (mode === 'manual') setRefreshing(true);
    try {
      const res = await api.getPosts();
      setPosts((prev) => {
        if (
          prev.length === res.posts.length &&
          JSON.stringify(prev) === JSON.stringify(res.posts)
        ) {
          return prev;
        }
        return res.posts;
      });
    } catch (err) {
      if (mode !== 'silent') {
        showToast(err instanceof Error ? err.message : 'Failed to load feed.', 'error');
      }
    } finally {
      if (mode !== 'silent') {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, [showToast]);

  useEffect(() => {
    loadFeed('initial');
  }, [loadFeed]);

  useEffect(() => {
    const silentSync = () => {
      if (document.visibilityState === 'visible') {
        loadFeed('silent');
      }
    };

    const intervalId = window.setInterval(silentSync, 8000);
    window.addEventListener('focus', silentSync);
    document.addEventListener('visibilitychange', silentSync);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', silentSync);
      document.removeEventListener('visibilitychange', silentSync);
    };
  }, [loadFeed]);

  useEffect(() => {
    if (!socket) return;

    const onNewPost = (newPost: Post) => {
      setPosts((prev) => {
        if (prev.some((p) => p.id === newPost.id)) return prev;
        return [newPost, ...prev];
      });
    };

    const onPostUpdated = (payload: { id: number; content: string; updated_at: string }) => {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === payload.id
            ? { ...p, content: payload.content, updated_at: payload.updated_at }
            : p
        )
      );
    };

    const onPostDeleted = (payload: { postId: number }) => {
      setPosts((prev) => prev.filter((p) => p.id !== payload.postId));
    };

    const onPostLiked = (payload: { postId: number; userId: number; likesCount: number }) => {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === payload.postId
            ? {
                ...p,
                likes_count: payload.likesCount,
                liked_by_me: payload.userId === user?.id ? true : p.liked_by_me,
              }
            : p
        )
      );
    };

    const onPostUnliked = (payload: { postId: number; userId: number; likesCount: number }) => {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === payload.postId
            ? {
                ...p,
                likes_count: payload.likesCount,
                liked_by_me: payload.userId === user?.id ? false : p.liked_by_me,
              }
            : p
        )
      );
    };

    const onNewComment = (payload: { postId: number; commentsCount: number }) => {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === payload.postId ? { ...p, comments_count: payload.commentsCount } : p
        )
      );
    };

    const onCommentDeleted = (payload: { postId: number; commentsCount: number }) => {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === payload.postId ? { ...p, comments_count: payload.commentsCount } : p
        )
      );
    };

    const onProfileUpdated = (payload: {
      id: number;
      full_name: string;
      username: string;
      profile_image: string | null;
    }) => {
      setPosts((prev) =>
        prev.map((p) =>
          p.user_id === payload.id
            ? {
                ...p,
                author: {
                  ...p.author,
                  full_name: payload.full_name,
                  username: payload.username,
                  profile_image: payload.profile_image,
                },
              }
            : p
        )
      );
    };

    const onSocketConnect = () => {
      loadFeed('silent');
    };

    socket.on('connect', onSocketConnect);
    socket.on('new_post', onNewPost);
    socket.on('post_updated', onPostUpdated);
    socket.on('post_deleted', onPostDeleted);
    socket.on('post_liked', onPostLiked);
    socket.on('post_unliked', onPostUnliked);
    socket.on('new_comment', onNewComment);
    socket.on('comment_deleted', onCommentDeleted);
    socket.on('user_profile_updated', onProfileUpdated);

    return () => {
      socket.off('connect', onSocketConnect);
      socket.off('new_post', onNewPost);
      socket.off('post_updated', onPostUpdated);
      socket.off('post_deleted', onPostDeleted);
      socket.off('post_liked', onPostLiked);
      socket.off('post_unliked', onPostUnliked);
      socket.off('new_comment', onNewComment);
      socket.off('comment_deleted', onCommentDeleted);
      socket.off('user_profile_updated', onProfileUpdated);
    };
  }, [socket, user?.id, loadFeed]);

  const handleQuickImage = (file: File | undefined) => {
    if (!file) return;
    if (!ALLOWED_TYPES.includes(file.type.toLowerCase())) {
      showToast('Only JPG, JPEG, PNG, and WEBP images are supported.', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('Image must be 5 MB or smaller.', 'error');
      return;
    }
    if (quickPreview) URL.revokeObjectURL(quickPreview);
    setQuickImage(file);
    setQuickPreview(URL.createObjectURL(file));
  };

  const clearQuickImage = () => {
    if (quickPreview) URL.revokeObjectURL(quickPreview);
    setQuickImage(null);
    setQuickPreview(null);
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleQuickPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickText.trim() && !quickImage) return;

    const formData = new FormData();
    formData.append('content', quickText.trim());
    if (quickImage) formData.append('image', quickImage);

    setPublishing(true);
    try {
      const res = await api.createPost(formData);
      setPosts((prev) => {
        if (prev.some((p) => p.id === res.post.id)) return prev;
        return [res.post, ...prev];
      });
      setQuickText('');
      clearQuickImage();
      showToast('Broadcasted to TOGO!', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to publish post.', 'error');
    } finally {
      setPublishing(false);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-5">
        {/* Pulse Header Banner */}
        <div className="relative overflow-hidden rounded-3xl p-5 bg-gradient-to-r from-[#1A0B2E] via-[#2E1065] to-[#580923] text-white shadow-xl shadow-purple-950/25 border border-purple-300/20">
          <div className="absolute -right-10 -top-10 w-36 h-36 rounded-full bg-rose-500/25 blur-2xl pointer-events-none" />
          <div className="relative flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-rose-300">
                <Radio className="w-3.5 h-3.5 animate-pulse" />
                {connected ? 'Live Wi-Fi Stream' : 'Syncing Stream'}
              </div>
              <h1 className="font-display text-2xl font-extrabold tracking-tight mt-0.5">
                TOGO Pulse Feed
              </h1>
              <p className="text-xs text-purple-200/80 mt-0.5">
                Real-time stories, photos, and discussions across your local space
              </p>
            </div>
            <button
              type="button"
              onClick={() => loadFeed('manual')}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold bg-white/12 hover:bg-white/20 text-white border border-white/15 backdrop-blur-md togo-btn"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Active Nearby Strip */}
        {onlineUsers.length > 0 && (
          <div className="xl:hidden togo-card rounded-3xl p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-[#1A0B2E] dark:text-purple-100 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Active Nearby ({onlineUsers.length})
              </span>
              <Link
                to="/users"
                className="text-xs font-bold text-rose-600 dark:text-rose-300 hover:underline"
              >
                See all →
              </Link>
            </div>
            <div className="flex items-center gap-3.5 overflow-x-auto pb-1">
              {onlineUsers.map((onlineUser) => (
                <Link
                  key={onlineUser.id}
                  to={`/users/${onlineUser.id}`}
                  className="flex flex-col items-center gap-1.5 shrink-0 w-14 group"
                >
                  <div className="p-0.5 rounded-full bg-gradient-to-tr from-rose-500 to-purple-600">
                    <Avatar
                      name={onlineUser.full_name}
                      src={onlineUser.profile_image}
                      size="sm"
                      isOnline={true}
                    />
                  </div>
                  <span className="text-[11px] font-medium text-purple-900/75 dark:text-purple-200/80 truncate w-full text-center group-hover:text-rose-500">
                    {onlineUser.username}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Quick Broadcast Composer */}
        <form onSubmit={handleQuickPost} className="togo-card rounded-3xl p-4 sm:p-5 space-y-3.5">
          <div className="flex items-start gap-3">
            <Link to="/profile" className="shrink-0">
              <Avatar
                name={user?.full_name || ''}
                src={user?.profile_image}
                size="md"
                isOnline={true}
              />
            </Link>
            <textarea
              value={quickText}
              onChange={(e) => setQuickText(e.target.value)}
              rows={2}
              maxLength={2000}
              placeholder={`What's moving on the network, ${user?.full_name.split(' ')[0] || 'friend'}?`}
              className="flex-1 rounded-2xl border border-purple-200/70 dark:border-purple-500/25 bg-purple-50/60 dark:bg-[#120720]/75 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/60 resize-none transition-all"
            />
          </div>

          {quickPreview && (
            <div className="relative rounded-2xl overflow-hidden border border-purple-200/70 dark:border-purple-500/25 bg-purple-950/10 dark:bg-[#10061E]">
              <img src={quickPreview} alt="Preview" className="w-full max-h-64 object-contain" />
              <button
                type="button"
                onClick={clearQuickImage}
                className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-[#1A0B2E]/80 text-white hover:bg-rose-600 transition-colors"
                aria-label="Remove image"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-2">
              <input
                ref={fileRef}
                type="file"
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                onChange={(e) => handleQuickImage(e.target.files?.[0])}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold bg-purple-500/10 dark:bg-purple-400/15 text-purple-800 dark:text-purple-200 hover:bg-purple-500/20 transition-colors togo-btn"
              >
                <ImagePlus className="w-4 h-4 text-rose-500" />
                Add Photo
              </button>
              <Link
                to="/create"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-semibold text-purple-900/65 dark:text-purple-200/70 hover:bg-purple-500/10 transition-colors"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                Post Studio
              </Link>
            </div>

            <button
              type="submit"
              disabled={publishing || (!quickText.trim() && !quickImage)}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-2xl text-xs sm:text-sm font-bold togo-gradient-primary text-white shadow-lg shadow-rose-600/20 disabled:opacity-45 togo-btn"
            >
              <Send className="w-3.5 h-3.5" />
              {publishing ? 'Posting...' : 'Broadcast'}
            </button>
          </div>
        </form>

        {/* Feed Stream */}
        {loading ? (
          <div className="space-y-4">
            <PostSkeleton />
            <PostSkeleton />
          </div>
        ) : posts.length === 0 ? (
          <EmptyState
            title="The TOGO pulse is quiet"
            description="No posts have been shared on this Wi-Fi network yet. Publish the first update or photo above!"
            action={
              <Link
                to="/create"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-bold togo-gradient-primary text-white shadow-lg shadow-rose-600/25 togo-btn"
              >
                <Sparkles className="w-4 h-4" />
                Create First Post
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onPostUpdated={(updated) =>
                  setPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
                }
                onPostDeleted={(postId) =>
                  setPosts((prev) => prev.filter((p) => p.id !== postId))
                }
              />
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
