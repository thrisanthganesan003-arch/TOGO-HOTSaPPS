import React, { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Camera,
  Edit3,
  UserPlus,
  UserCheck,
  Calendar,
  Save,
  X,
} from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { Avatar } from '../components/Avatar';
import { PostCard } from '../components/PostCard';
import { EmptyState } from '../components/EmptyState';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { useToast } from '../contexts/ToastContext';
import { api } from '../services/api';
import { Post, UserCard } from '../types';
import { formatFullDate } from '../utils/format';

export function ProfilePage() {
  const { id } = useParams();
  const { user: currentUser, setUser: setCurrentUser } = useAuth();
  const { connected, onlineUserIds, socket } = useSocket();
  const { showToast } = useToast();

  const targetUserId = id ? Number(id) : currentUser?.id;
  const isOwnProfile = Boolean(currentUser && targetUserId === currentUser.id);

  const [profile, setProfile] = useState<UserCard | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editBio, setEditBio] = useState('');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!targetUserId) return;

    setLoading(true);
    setEditing(false);
    api
      .getUserProfile(targetUserId)
      .then((res) => {
        setProfile(res.user);
        setPosts(res.posts);
        setEditName(res.user.full_name);
        setEditBio(res.user.bio || '');
      })
      .catch((err) => {
        showToast(err instanceof Error ? err.message : 'Failed to load profile.', 'error');
        setProfile(null);
      })
      .finally(() => setLoading(false));
  }, [targetUserId, showToast]);

  useEffect(() => {
    if (!socket || !profile) return;

    const onPostLiked = (payload: { postId: number; userId: number; likesCount: number }) => {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === payload.postId
            ? {
                ...p,
                likes_count: payload.likesCount,
                liked_by_me: payload.userId === currentUser?.id ? true : p.liked_by_me,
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
                liked_by_me: payload.userId === currentUser?.id ? false : p.liked_by_me,
              }
            : p
        )
      );
    };

    const onPostDeleted = (payload: { postId: number }) => {
      setPosts((prev) => prev.filter((p) => p.id !== payload.postId));
    };

    socket.on('post_liked', onPostLiked);
    socket.on('post_unliked', onPostUnliked);
    socket.on('post_deleted', onPostDeleted);

    return () => {
      socket.off('post_liked', onPostLiked);
      socket.off('post_unliked', onPostUnliked);
      socket.off('post_deleted', onPostDeleted);
    };
  }, [socket, profile?.id, currentUser?.id]);

  useEffect(() => {
    if (!targetUserId || editing) return;

    const silentFetch = () => {
      if (document.visibilityState !== 'visible') return;
      api
        .getUserProfile(targetUserId)
        .then((res) => {
          setProfile((prev) =>
            prev && JSON.stringify(prev) === JSON.stringify(res.user) ? prev : res.user
          );
          setPosts((prev) =>
            prev.length === res.posts.length && JSON.stringify(prev) === JSON.stringify(res.posts)
              ? prev
              : res.posts
          );
        })
        .catch(() => {
          // silent background sync
        });
    };

    const intervalId = window.setInterval(silentFetch, 12000);
    window.addEventListener('focus', silentFetch);
    document.addEventListener('visibilitychange', silentFetch);
    socket?.on('connect', silentFetch);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', silentFetch);
      document.removeEventListener('visibilitychange', silentFetch);
      socket?.off('connect', silentFetch);
    };
  }, [targetUserId, editing, socket]);

  const handleAvatarChange = (file: File | undefined) => {
    if (!file) return;
    if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type.toLowerCase())) {
      showToast('Only JPG, PNG, and WEBP images are allowed.', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('Profile image must be 5 MB or less.', 'error');
      return;
    }
    if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editName.trim().length < 2) {
      showToast('Full name must be at least 2 characters.', 'error');
      return;
    }

    const formData = new FormData();
    formData.append('full_name', editName.trim());
    formData.append('bio', editBio.trim());
    if (avatarFile) {
      formData.append('profile_image', avatarFile);
    }

    setSaving(true);
    try {
      const res = await api.updateProfile(formData);
      setCurrentUser(res.user);
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              full_name: res.user.full_name,
              bio: res.user.bio,
              profile_image: res.user.profile_image,
            }
          : prev
      );
      setPosts((prev) =>
        prev.map((p) =>
          p.user_id === res.user.id
            ? {
                ...p,
                author: {
                  ...p.author,
                  full_name: res.user.full_name,
                  profile_image: res.user.profile_image,
                },
              }
            : p
        )
      );
      setEditing(false);
      setAvatarFile(null);
      if (avatarPreview) URL.revokeObjectURL(avatarPreview);
      setAvatarPreview(null);
      showToast('Profile updated!', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleFollow = async () => {
    if (!profile) return;
    try {
      const res = profile.is_following
        ? await api.unfollowUser(profile.id)
        : await api.followUser(profile.id);
      setProfile({
        ...profile,
        is_following: res.following,
        followers_count: res.followers_count,
      });
      showToast(
        res.following ? `Following @${profile.username}` : `Unfollowed @${profile.username}`,
        'info'
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Action failed.', 'error');
    }
  };

  const isProfileOnline = profile ? onlineUserIds.has(profile.id) || profile.is_online : false;

  return (
    <AppLayout>
      {loading ? (
        <LoadingSpinner label="Loading profile..." />
      ) : !profile ? (
        <EmptyState
          title="User not found"
          description="This user profile could not be found on the local network."
        />
      ) : (
        <div className="space-y-6">
          {/* Hero Profile Showcase Card */}
          <div className="togo-card rounded-[2rem] overflow-hidden">
            {/* Animated Deep-Red & Royal-Purple Cover Canvas */}
            <div className="relative h-36 sm:h-44 overflow-hidden bg-gradient-to-br from-[#140724] via-[#4C0519] to-[#6D28D9]">
              <div className="togo-aurora-1 absolute -top-12 -left-12 w-56 h-56 rounded-full bg-rose-500/35 blur-2xl" />
              <div className="togo-aurora-2 absolute -bottom-12 right-0 w-64 h-64 rounded-full bg-purple-400/30 blur-2xl" />
              <svg
                viewBox="0 0 800 200"
                fill="none"
                className="absolute inset-0 w-full h-full opacity-25"
                preserveAspectRatio="none"
              >
                <path
                  d="M0 150 C 200 60, 420 190, 800 80"
                  stroke="#DDD6FE"
                  strokeWidth="1.5"
                />
                <path
                  d="M0 110 C 250 180, 520 30, 800 130"
                  stroke="#FB7185"
                  strokeWidth="1.5"
                />
              </svg>
            </div>

            <div className="px-5 sm:px-7 pb-6">
              <div className="flex flex-wrap items-end justify-between gap-4 -mt-13 mb-4 relative z-10">
                <div className="p-1 rounded-full bg-white dark:bg-[#190D2E] shadow-xl">
                  <Avatar
                    name={profile.full_name}
                    src={avatarPreview || profile.profile_image}
                    size="xl"
                    isOnline={connected ? onlineUserIds.has(profile.id) : profile.is_online}
                  />
                </div>

                {isOwnProfile ? (
                  <button
                    type="button"
                    onClick={() => setEditing((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold bg-purple-500/12 dark:bg-purple-400/15 text-[#1A0B2E] dark:text-purple-100 hover:bg-purple-500/20 border border-purple-300/40 dark:border-purple-400/25 togo-btn"
                  >
                    {editing ? <X className="w-4 h-4" /> : <Edit3 className="w-4 h-4 text-rose-500" />}
                    {editing ? 'Cancel' : 'Edit Profile'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleToggleFollow}
                    className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-2xl text-sm font-bold transition-all togo-btn ${
                      profile.is_following
                        ? 'bg-purple-500/12 dark:bg-purple-400/15 text-[#1A0B2E] dark:text-purple-100 border border-purple-300/40 dark:border-purple-400/25'
                        : 'togo-gradient-primary text-white shadow-lg shadow-rose-600/25'
                    }`}
                  >
                    {profile.is_following ? (
                      <>
                        <UserCheck className="w-4 h-4" />
                        Following
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4" />
                        Follow
                      </>
                    )}
                  </button>
                )}
              </div>

              {editing ? (
                <form onSubmit={handleSaveProfile} className="space-y-4 pt-2 animate-fade-slide-up">
                  <div className="flex items-center gap-3">
                    <input
                      ref={avatarInputRef}
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                      onChange={(e) => handleAvatarChange(e.target.files?.[0])}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => avatarInputRef.current?.click()}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold bg-rose-500/12 text-rose-700 dark:text-rose-200 hover:bg-rose-500/20 border border-rose-400/30 togo-btn"
                    >
                      <Camera className="w-4 h-4" />
                      Change Profile Picture
                    </button>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-purple-900/65 dark:text-purple-200/70 mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      required
                      maxLength={60}
                      className="w-full rounded-2xl border border-purple-200/80 dark:border-purple-500/25 bg-purple-50/50 dark:bg-[#120720]/75 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/60"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-purple-900/65 dark:text-purple-200/70 mb-1.5">
                      Bio
                    </label>
                    <textarea
                      value={editBio}
                      onChange={(e) => setEditBio(e.target.value)}
                      rows={3}
                      maxLength={300}
                      placeholder="Tell the local TOGO community about yourself..."
                      className="w-full rounded-2xl border border-purple-200/80 dark:border-purple-500/25 bg-purple-50/50 dark:bg-[#120720]/75 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/60"
                    />
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-bold togo-gradient-primary text-white shadow-lg shadow-rose-600/25 disabled:opacity-60 togo-btn"
                    >
                      <Save className="w-4 h-4" />
                      {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h1 className="font-display text-2xl sm:text-3xl font-extrabold">
                        {profile.full_name}
                      </h1>
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          isProfileOnline
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-400/25'
                            : 'bg-purple-500/10 text-purple-700/70 dark:text-purple-300/60'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isProfileOnline ? 'bg-emerald-400 animate-pulse' : 'bg-purple-400'
                          }`}
                        />
                        {isProfileOnline ? 'Online' : 'Offline'}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-purple-900/55 dark:text-purple-300/65 mt-0.5">
                      @{profile.username}
                    </p>
                  </div>

                  {profile.bio && (
                    <p className="text-sm text-[#24103B] dark:text-purple-100/85 whitespace-pre-wrap leading-relaxed">
                      {profile.bio}
                    </p>
                  )}

                  {/* Metric Pills Row */}
                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <div className="px-3.5 py-2 rounded-2xl bg-purple-500/8 dark:bg-white/5 border border-purple-200/50 dark:border-purple-500/20 text-xs">
                      <span className="font-extrabold text-[#1A0B2E] dark:text-white">
                        {posts.length}
                      </span>{' '}
                      <span className="text-purple-900/60 dark:text-purple-200/65">Posts</span>
                    </div>
                    <div className="px-3.5 py-2 rounded-2xl bg-purple-500/8 dark:bg-white/5 border border-purple-200/50 dark:border-purple-500/20 text-xs">
                      <span className="font-extrabold text-[#1A0B2E] dark:text-white">
                        {profile.followers_count ?? 0}
                      </span>{' '}
                      <span className="text-purple-900/60 dark:text-purple-200/65">Followers</span>
                    </div>
                    <div className="px-3.5 py-2 rounded-2xl bg-purple-500/8 dark:bg-white/5 border border-purple-200/50 dark:border-purple-500/20 text-xs">
                      <span className="font-extrabold text-[#1A0B2E] dark:text-white">
                        {profile.following_count ?? 0}
                      </span>{' '}
                      <span className="text-purple-900/60 dark:text-purple-200/65">Following</span>
                    </div>
                    <div className="flex items-center gap-1.5 px-3 py-2 text-xs text-purple-900/55 dark:text-purple-300/60">
                      <Calendar className="w-3.5 h-3.5 text-rose-500" />
                      Joined {formatFullDate(profile.created_at)}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* User's Posts */}
          <div className="space-y-4">
            <h2 className="font-display text-lg font-extrabold px-1">
              Posts by {profile.full_name}
            </h2>
            {posts.length === 0 ? (
              <EmptyState
                title="No posts yet"
                description={
                  isOwnProfile
                    ? "You haven't published any posts yet. Share something on the Pulse Feed!"
                    : `@${profile.username} hasn't shared any posts yet.`
                }
              />
            ) : (
              posts.map((post) => (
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
              ))
            )}
          </div>
        </div>
      )}
    </AppLayout>
  );
}
