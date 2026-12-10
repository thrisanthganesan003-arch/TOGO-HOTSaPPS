import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ImagePlus, Send, X, ArrowLeft, Sparkles, UploadCloud } from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { Avatar } from '../components/Avatar';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { api } from '../services/api';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

export function CreatePostPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [content, setContent] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = (file: File | undefined) => {
    setError('');
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type.toLowerCase())) {
      setError('Only JPG, JPEG, PNG, and WEBP images are supported.');
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      setError('Image size must be 5 MB or less.');
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const clearImage = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!content.trim() && !imageFile) {
      setError('Write a message or choose an image before publishing.');
      return;
    }

    const formData = new FormData();
    formData.append('content', content.trim());
    if (imageFile) {
      formData.append('image', imageFile);
    }

    setSubmitting(true);
    try {
      await api.createPost(formData);
      showToast('Post published to TOGO feed!', 'success');
      navigate('/feed');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to publish post.');
    } finally {
      setSubmitting(false);
    }
  };

  const progressPct = Math.min(100, Math.round((content.length / 2000) * 100));

  return (
    <AppLayout>
      <div className="space-y-5">
        {/* Studio Header */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl togo-card text-xs font-bold text-purple-900 dark:text-purple-100 hover:border-rose-400/50 togo-btn"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-rose-500/15 to-purple-500/15 border border-purple-300/30 text-xs font-bold text-rose-700 dark:text-purple-200">
            <Sparkles className="w-3.5 h-3.5 text-rose-500" />
            TOGO Post Studio
          </div>
        </div>

        <form onSubmit={handleSubmit} className="togo-card rounded-[2rem] overflow-hidden">
          {/* Studio Top Ribbon */}
          <div className="px-6 py-4 bg-gradient-to-r from-[#1A0B2E] via-[#2E1065] to-[#580923] text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Avatar name={user?.full_name || ''} src={user?.profile_image} size="md" isOnline />
              <div>
                <p className="font-display font-bold text-sm">{user?.full_name}</p>
                <p className="text-xs text-purple-200/75">@{user?.username} · Local Broadcast</p>
              </div>
            </div>
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-white/10 text-rose-200">
              {content.length} / 2000
            </span>
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            {error && (
              <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-sm font-medium text-rose-700 dark:text-rose-200">
                {error}
              </div>
            )}

            <div>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={6}
                maxLength={2000}
                placeholder="Craft your message for everyone connected on this Wi-Fi network..."
                className="w-full rounded-2xl border border-purple-200/70 dark:border-purple-500/25 bg-purple-50/50 dark:bg-[#120720]/75 p-4 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-rose-500/60 resize-y leading-relaxed"
              />
              {/* Character Meter Bar */}
              <div className="mt-2 h-1 w-full rounded-full bg-purple-200/50 dark:bg-purple-900/40 overflow-hidden">
                <div
                  className="h-full rounded-full togo-gradient-primary transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* Media Drop / Preview Zone */}
            <input
              ref={fileInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              onChange={(e) => handleFileChange(e.target.files?.[0])}
              className="hidden"
            />

            {previewUrl ? (
              <div className="relative rounded-2xl overflow-hidden border border-purple-300/40 dark:border-purple-500/30 bg-purple-950/10 dark:bg-[#10061E]">
                <img
                  src={previewUrl}
                  alt="Upload preview"
                  className="w-full max-h-96 object-contain"
                />
                <button
                  type="button"
                  onClick={clearImage}
                  className="absolute top-3 right-3 p-2 rounded-full bg-[#1A0B2E]/80 text-white hover:bg-rose-600 transition-colors"
                  aria-label="Remove selected image"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full rounded-2xl border-2 border-dashed border-purple-300/60 dark:border-purple-500/30 bg-purple-50/40 dark:bg-[#120720]/45 hover:border-rose-400 dark:hover:border-rose-400/60 py-7 px-4 flex flex-col items-center justify-center gap-2 text-center transition-colors group"
              >
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-rose-500/15 to-purple-500/20 flex items-center justify-center text-rose-600 dark:text-rose-300 group-hover:scale-110 transition-transform">
                  <UploadCloud className="w-5 h-5" />
                </div>
                <p className="text-sm font-bold text-[#1A0B2E] dark:text-purple-100">
                  Attach a photo to your post
                </p>
                <p className="text-xs text-purple-900/55 dark:text-purple-300/60">
                  Supports JPG, PNG, WEBP up to 5 MB
                </p>
              </button>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-purple-200/40 dark:border-purple-500/15">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold bg-purple-500/10 dark:bg-purple-400/15 text-purple-800 dark:text-purple-200 hover:bg-purple-500/20 togo-btn"
              >
                <ImagePlus className="w-4 h-4 text-rose-500" />
                {imageFile ? 'Replace Image' : 'Choose Image'}
              </button>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => navigate('/feed')}
                  className="px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold text-purple-800 dark:text-purple-200 hover:bg-purple-500/10 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || (!content.trim() && !imageFile)}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl text-sm font-bold togo-gradient-primary text-white shadow-lg shadow-rose-600/25 disabled:opacity-45 togo-btn"
                >
                  <Send className="w-4 h-4" />
                  {submitting ? 'Publishing...' : 'Publish to TOGO'}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
