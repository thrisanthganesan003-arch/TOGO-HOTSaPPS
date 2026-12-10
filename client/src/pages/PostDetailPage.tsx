import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Radio } from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { PostCard } from '../components/PostCard';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { EmptyState } from '../components/EmptyState';
import { useSocket } from '../contexts/SocketContext';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';
import { Post } from '../types';

export function PostDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { socket } = useSocket();

  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const postId = Number(id);
    if (!postId) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    setLoading(true);
    api
      .getPost(postId)
      .then((res) => {
        setPost(res.post);
        setNotFound(false);
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!socket || !post) return;

    const onPostUpdated = (payload: { id: number; content: string; updated_at: string }) => {
      if (payload.id === post.id) {
        setPost((prev) =>
          prev ? { ...prev, content: payload.content, updated_at: payload.updated_at } : prev
        );
      }
    };

    const onPostDeleted = (payload: { postId: number }) => {
      if (payload.postId === post.id) {
        setPost(null);
        setNotFound(true);
      }
    };

    const onPostLiked = (payload: { postId: number; userId: number; likesCount: number }) => {
      if (payload.postId === post.id) {
        setPost((prev) =>
          prev
            ? {
                ...prev,
                likes_count: payload.likesCount,
                liked_by_me: payload.userId === user?.id ? true : prev.liked_by_me,
              }
            : prev
        );
      }
    };

    const onPostUnliked = (payload: { postId: number; userId: number; likesCount: number }) => {
      if (payload.postId === post.id) {
        setPost((prev) =>
          prev
            ? {
                ...prev,
                likes_count: payload.likesCount,
                liked_by_me: payload.userId === user?.id ? false : prev.liked_by_me,
              }
            : prev
        );
      }
    };

    const onCommentCount = (payload: { postId: number; commentsCount: number }) => {
      if (payload.postId === post.id) {
        setPost((prev) => (prev ? { ...prev, comments_count: payload.commentsCount } : prev));
      }
    };

    socket.on('post_updated', onPostUpdated);
    socket.on('post_deleted', onPostDeleted);
    socket.on('post_liked', onPostLiked);
    socket.on('post_unliked', onPostUnliked);
    socket.on('new_comment', onCommentCount);
    socket.on('comment_deleted', onCommentCount);

    return () => {
      socket.off('post_updated', onPostUpdated);
      socket.off('post_deleted', onPostDeleted);
      socket.off('post_liked', onPostLiked);
      socket.off('post_unliked', onPostUnliked);
      socket.off('new_comment', onCommentCount);
      socket.off('comment_deleted', onCommentCount);
    };
  }, [socket, post?.id, user?.id]);

  useEffect(() => {
    const postId = Number(id);
    if (!postId) return;

    const silentFetch = () => {
      if (document.visibilityState !== 'visible') return;
      api
        .getPost(postId)
        .then((res) => {
          setPost((prev) => {
            if (prev && JSON.stringify(prev) === JSON.stringify(res.post)) return prev;
            return res.post;
          });
        })
        .catch(() => {
          // silent background sync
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
  }, [id, socket]);

  return (
    <AppLayout>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('/feed')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl togo-card text-xs font-bold text-purple-900 dark:text-purple-100 hover:border-rose-400/50 togo-btn"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Pulse Feed
          </button>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 dark:text-purple-300">
            <Radio className="w-3.5 h-3.5 animate-pulse" />
            Live Thread
          </span>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading post..." />
        ) : notFound || !post ? (
          <EmptyState
            title="Post not found"
            description="This post may have been deleted or the link is invalid."
          />
        ) : (
          <PostCard
            post={post}
            defaultShowComments={true}
            onPostUpdated={setPost}
            onPostDeleted={() => navigate('/feed')}
          />
        )}
      </div>
    </AppLayout>
  );
}
