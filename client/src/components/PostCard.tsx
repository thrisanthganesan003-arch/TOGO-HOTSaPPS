import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Heart,
  MessageCircle,
  Share2,
  MoreHorizontal,
  Trash2,
  Pencil,
  Send,
  X,
  Check,
  Maximize2,
} from 'lucide-react';
import { Comment, Post } from '../types';
import { Avatar } from './Avatar';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { useToast } from '../contexts/ToastContext';
import { api } from '../services/api';
import { copyToClipboard, formatFullDate, formatRelativeTime } from '../utils/format';

interface PostCardProps {
  post: Post;
  defaultShowComments?: boolean;
  onPostUpdated?: (updated: Post) => void;
  onPostDeleted?: (postId: number) => void;
}

export function PostCard({
  post,
  defaultShowComments = false,
  onPostUpdated,
  onPostDeleted,
}: PostCardProps) {
  const { user } = useAuth();
  const { socket, onlineUserIds } = useSocket();
  const { showToast } = useToast();

  const isOwner = user?.id === post.user_id;
  const isAuthorOnline = onlineUserIds.has(post.author.id);

  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(post.content);
  const [savingEdit, setSavingEdit] = useState(false);

  const [showComments, setShowComments] = useState(defaultShowComments);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [commentsLoaded, setCommentsLoaded] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [liking, setLiking] = useState(false);
  const [likeBurst, setLikeBurst] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    setEditText(post.content);
  }, [post.content]);

  useEffect(() => {
    if (!showComments || commentsLoaded) return;

    let cancelled = false;
    setLoadingComments(true);
    api
      .getComments(post.id)
      .then((res) => {
        if (!cancelled) {
          setComments(res.comments);
          setCommentsLoaded(true);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          showToast(err instanceof Error ? err.message : 'Failed to load comments.', 'error');
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingComments(false);
      });

    return () => {
      cancelled = true;
    };
  }, [showComments, commentsLoaded, post.id, showToast]);

  useEffect(() => {
    if (!socket) return;

    const handleNewComment = (payload: {
      postId: number;
      comment: Comment;
      commentsCount: number;
    }) => {
      if (payload.postId !== post.id) return;
      setComments((prev) => {
        if (prev.some((c) => c.id === payload.comment.id)) return prev;
        return [...prev, payload.comment];
      });
    };

    const handleCommentDeleted = (payload: {
      postId: number;
      commentId: number;
      commentsCount: number;
    }) => {
      if (payload.postId !== post.id) return;
      setComments((prev) => prev.filter((c) => c.id !== payload.commentId));
    };

    socket.on('new_comment', handleNewComment);
    socket.on('comment_deleted', handleCommentDeleted);

    return () => {
      socket.off('new_comment', handleNewComment);
      socket.off('comment_deleted', handleCommentDeleted);
    };
  }, [socket, post.id]);

  const handleToggleLike = async () => {
    if (liking) return;
    setLiking(true);

    const prevLiked = post.liked_by_me;
    const prevCount = post.likes_count;

    if (!prevLiked) {
      setLikeBurst(true);
      setTimeout(() => setLikeBurst(false), 450);
    }

    onPostUpdated?.({
      ...post,
      liked_by_me: !prevLiked,
      likes_count: prevLiked ? Math.max(0, prevCount - 1) : prevCount + 1,
    });

    try {
      const res = prevLiked ? await api.unlikePost(post.id) : await api.likePost(post.id);
      onPostUpdated?.({
        ...post,
        liked_by_me: res.liked,
        likes_count: res.likes_count,
      });
    } catch (err) {
      onPostUpdated?.({
        ...post,
        liked_by_me: prevLiked,
        likes_count: prevCount,
      });
      showToast(err instanceof Error ? err.message : 'Could not update like.', 'error');
    } finally {
      setLiking(false);
    }
  };

  const handleSaveEdit = async () => {
    if (savingEdit) return;
    setSavingEdit(true);
    try {
      const res = await api.updatePost(post.id, editText);
      onPostUpdated?.(res.post);
      setEditing(false);
      showToast('Post updated.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update post.', 'error');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeletePost = async () => {
    try {
      await api.deletePost(post.id);
      onPostDeleted?.(post.id);
      showToast('Post deleted.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete post.', 'error');
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed || submittingComment) return;

    setSubmittingComment(true);
    try {
      const res = await api.addComment(post.id, trimmed);
      setCommentText('');
      setComments((prev) => {
        if (prev.some((c) => c.id === res.comment.id)) return prev;
        return [...prev, res.comment];
      });
      onPostUpdated?.({
        ...post,
        comments_count: res.comments_count,
      });
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to post comment.', 'error');
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDeleteComment = async (commentId: number) => {
    try {
      const res = await api.deleteComment(commentId);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
      onPostUpdated?.({
        ...post,
        comments_count: res.comments_count,
      });
      showToast('Comment removed.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not delete comment.', 'error');
    }
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/posts/${post.id}`;
    const copied = await copyToClipboard(shareUrl);
    if (copied) {
      showToast('Post link copied to clipboard!', 'success');
    } else {
      showToast(`Share URL: ${shareUrl}`, 'info');
    }
  };

  return (
    <>
      <article className="togo-card rounded-3xl overflow-hidden transition-all duration-300 hover:border-purple-400/40 dark:hover:border-rose-400/30 hover:shadow-xl hover:shadow-purple-900/10 animate-fade-slide-up">
        {/* Subtle Crimson-Purple Top Gleam */}
        <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-rose-500/40 to-purple-500/40 opacity-70" />

        {/* Post Header */}
        <div className="flex items-start justify-between gap-3 p-4 sm:p-5 pb-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link to={`/users/${post.author.id}`} className="shrink-0">
              <Avatar
                name={post.author.full_name}
                src={post.author.profile_image}
                size="md"
                isOnline={isAuthorOnline}
              />
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <Link
                  to={`/users/${post.author.id}`}
                  className="font-display font-bold text-[#1A0B2E] dark:text-white hover:text-rose-600 dark:hover:text-rose-300 truncate transition-colors"
                >
                  {post.author.full_name}
                </Link>
                <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-700 dark:text-purple-300 truncate">
                  @{post.author.username}
                </span>
              </div>
              <Link
                to={`/posts/${post.id}`}
                title={formatFullDate(post.created_at)}
                className="text-xs text-purple-900/50 dark:text-purple-200/50 hover:text-rose-500 transition-colors"
              >
                {formatRelativeTime(post.created_at)}
                {post.updated_at !== post.created_at && ' · edited'}
              </Link>
            </div>
          </div>

          {isOwner && (
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen((prev) => !prev);
                  setConfirmDelete(false);
                }}
                className="p-2 rounded-xl text-purple-400 hover:text-[#1A0B2E] dark:hover:text-white hover:bg-purple-500/10 transition-colors"
                aria-label="Post options"
              >
                <MoreHorizontal className="w-5 h-5" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-1 w-44 togo-glass border border-purple-200/70 dark:border-purple-500/30 rounded-2xl shadow-xl py-1.5 z-20 animate-fade-slide-up">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(true);
                      setMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm font-medium text-[#1A0B2E] dark:text-purple-100 hover:bg-purple-500/10"
                  >
                    <Pencil className="w-4 h-4 text-purple-600 dark:text-purple-300" />
                    Edit post
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmDelete(true);
                      setMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete post
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Confirm delete inline banner */}
        {confirmDelete && (
          <div className="mx-4 sm:mx-5 mb-3 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-between gap-3">
            <span className="text-xs sm:text-sm font-semibold text-rose-700 dark:text-rose-200">
              Delete this post permanently?
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-3 py-1 text-xs font-semibold rounded-xl bg-white/80 dark:bg-purple-950/70 text-[#1A0B2E] dark:text-purple-100 border border-purple-200/60 dark:border-purple-500/30"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeletePost}
                className="px-3 py-1 text-xs font-bold rounded-xl bg-rose-600 text-white hover:bg-rose-700 togo-btn"
              >
                Delete
              </button>
            </div>
          </div>
        )}

        {/* Post Content */}
        <div className="px-4 sm:px-5 pb-3.5">
          {editing ? (
            <div className="space-y-2.5">
              <textarea
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                rows={3}
                maxLength={2000}
                className="w-full rounded-2xl border border-purple-300/60 dark:border-purple-500/30 bg-purple-50/60 dark:bg-[#120720]/70 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditing(false);
                    setEditText(post.content);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-purple-800 dark:text-purple-200 hover:bg-purple-500/10"
                >
                  <X className="w-3.5 h-3.5" />
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={savingEdit}
                  onClick={handleSaveEdit}
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl text-xs font-bold togo-gradient-primary text-white disabled:opacity-60 togo-btn"
                >
                  <Check className="w-3.5 h-3.5" />
                  {savingEdit ? 'Saving...' : 'Save'}
                </button>
              </div>
            </div>
          ) : (
            post.content && (
              <p className="text-[15px] text-[#24103B] dark:text-purple-50/90 whitespace-pre-wrap break-words leading-relaxed">
                {post.content}
              </p>
            )
          )}
        </div>

        {/* Post Image */}
        {post.image_path && (
          <div className="px-4 sm:px-5 pb-3.5">
            <div className="relative group rounded-2xl overflow-hidden bg-purple-950/10 dark:bg-[#10061E] border border-purple-200/60 dark:border-purple-500/20">
              <img
                src={post.image_path}
                alt="Post attachment"
                loading="lazy"
                onClick={() => setLightboxOpen(true)}
                className="w-full max-h-[460px] object-cover cursor-zoom-in transition-transform duration-500 group-hover:scale-[1.02]"
              />
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="absolute bottom-3 right-3 p-2 rounded-xl bg-[#1A0B2E]/75 text-white backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all hover:bg-rose-600"
                aria-label="Expand image"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Action Bar */}
        <div className="px-4 sm:px-5 py-2.5 border-t border-purple-200/40 dark:border-purple-500/15 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={handleToggleLike}
              disabled={liking}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-2xl text-sm font-semibold transition-all togo-btn ${
                post.liked_by_me
                  ? 'bg-gradient-to-r from-rose-500/15 to-purple-500/15 text-rose-600 dark:text-rose-300 border border-rose-400/30'
                  : 'text-purple-900/65 dark:text-purple-200/70 hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-300'
              }`}
            >
              <Heart
                className={`w-4 h-4 transition-transform ${
                  post.liked_by_me ? 'fill-current text-rose-500' : ''
                } ${likeBurst ? 'togo-like-burst' : ''}`}
              />
              <span>{post.likes_count}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowComments((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-2xl text-sm font-semibold transition-all togo-btn ${
                showComments
                  ? 'bg-purple-500/15 text-purple-700 dark:text-purple-200 border border-purple-400/30'
                  : 'text-purple-900/65 dark:text-purple-200/70 hover:bg-purple-500/10 hover:text-purple-700 dark:hover:text-purple-200'
              }`}
            >
              <MessageCircle className="w-4 h-4" />
              <span>{post.comments_count}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-2xl text-sm font-semibold text-purple-900/65 dark:text-purple-200/70 hover:bg-purple-500/10 hover:text-rose-600 dark:hover:text-rose-300 transition-all togo-btn"
          >
            <Share2 className="w-4 h-4" />
            <span className="hidden sm:inline">Share</span>
          </button>
        </div>

        {/* Comments Section */}
        {showComments && (
          <div className="px-4 sm:px-5 py-4 bg-purple-50/70 dark:bg-[#110622]/70 border-t border-purple-200/40 dark:border-purple-500/15 space-y-3">
            {loadingComments ? (
              <p className="text-xs text-purple-800/60 dark:text-purple-200/60 py-2">
                Loading replies...
              </p>
            ) : comments.length === 0 ? (
              <p className="text-xs text-purple-800/60 dark:text-purple-200/60 py-1">
                No replies yet. Start the conversation!
              </p>
            ) : (
              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {comments.map((comment) => (
                  <div
                    key={comment.id}
                    className="flex items-start gap-2.5 group animate-fade-slide-up"
                  >
                    <Link to={`/users/${comment.author.id}`} className="shrink-0 mt-0.5">
                      <Avatar
                        name={comment.author.full_name}
                        src={comment.author.profile_image}
                        size="xs"
                      />
                    </Link>
                    <div className="flex-1 min-w-0 bg-white/85 dark:bg-[#1C0E35]/85 border border-purple-200/50 dark:border-purple-500/20 rounded-2xl px-3.5 py-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <Link
                            to={`/users/${comment.author.id}`}
                            className="text-xs font-bold text-[#1A0B2E] dark:text-white hover:text-rose-500 truncate"
                          >
                            {comment.author.full_name}
                          </Link>
                          <span className="text-[11px] text-purple-900/45 dark:text-purple-300/50">
                            @{comment.author.username}
                          </span>
                          <span className="text-[11px] text-purple-900/45 dark:text-purple-300/50">
                            · {formatRelativeTime(comment.created_at)}
                          </span>
                        </div>
                        {user?.id === comment.user_id && (
                          <button
                            type="button"
                            onClick={() => handleDeleteComment(comment.id)}
                            className="text-purple-400 hover:text-rose-500 transition-colors p-0.5"
                            title="Delete comment"
                            aria-label="Delete comment"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      <p className="text-sm text-[#24103B] dark:text-purple-100/90 mt-0.5 break-words whitespace-pre-wrap">
                        {comment.comment_text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Add Comment Form */}
            <form onSubmit={handleAddComment} className="flex items-center gap-2 pt-1">
              <Avatar
                name={user?.full_name || 'Me'}
                src={user?.profile_image}
                size="xs"
              />
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Drop a reply..."
                maxLength={1000}
                className="flex-1 rounded-2xl border border-purple-200/70 dark:border-purple-500/25 bg-white/90 dark:bg-[#190D2E] px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/60"
              />
              <button
                type="submit"
                disabled={!commentText.trim() || submittingComment}
                className="p-2.5 rounded-2xl togo-gradient-primary text-white shadow-md shadow-rose-600/20 disabled:opacity-45 togo-btn shrink-0"
                aria-label="Post comment"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}
      </article>

      {/* Lightbox Modal */}
      {lightboxOpen && post.image_path && (
        <div
          className="fixed inset-0 z-50 bg-[#0B0414]/90 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 text-white hover:bg-rose-600 transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={post.image_path}
            alt="Full size post"
            className="max-w-full max-h-[90vh] rounded-2xl object-contain shadow-2xl border border-purple-300/20"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}
