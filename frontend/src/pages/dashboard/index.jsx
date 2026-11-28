import React, { useState, useEffect, useRef } from 'react';
import Head from 'next/head';
import { useSelector, useDispatch } from 'react-redux';
import DashboardLayout from '@/layout/DashboardLayout';
import PostCard from '@/components/PostCard';
import Loader from '@/components/Loader';
import { getAllPosts, createPost } from '@/store/actions/postActions';
import { getAvatarUrl, validateImageFile, DEFAULT_AVATAR } from '@/utils/media';
import styles from './index.module.css';

export default function DashboardPage() {
  const dispatch = useDispatch();
  const { posts, postFetched, isLoading } = useSelector((state) => state.posts);
  const { user } = useSelector((state) => state.auth);

  const [postText, setPostText] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [isPosting, setIsPosting] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    dispatch(getAllPosts());
  }, [dispatch]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      setUploadError(validationError);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setUploadError('');
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleClearFile = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl('');
    setUploadError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if ((!postText.trim() && !selectedFile) || isPosting) return;

    setIsPosting(true);
    setUploadError('');
    const formData = new FormData();
    if (postText.trim()) {
      formData.append('body', postText.trim());
    }
    if (selectedFile) {
      formData.append('media', selectedFile);
    }

    const res = await dispatch(createPost(formData));
    if (res.meta.requestStatus === 'fulfilled') {
      setPostText('');
      handleClearFile();
    } else {
      setUploadError(res.payload || 'Failed to publish post. Please try again.');
    }
    setIsPosting(false);
  };

  return (
    <DashboardLayout>
      <Head>
        <title>Scroll | DevLink</title>
      </Head>

      <div className={styles.dashboardContainer}>
        {/* Composer Row */}
        <form onSubmit={handleCreatePost} className={styles.composerCard}>
          <div className={styles.composerTop}>
            <div className={styles.avatarFrame}>
              <img
                src={getAvatarUrl(user?.profilePicture)}
                alt={user?.name || 'My Avatar'}
                className={styles.userAvatar}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = DEFAULT_AVATAR;
                }}
              />
            </div>
            <div className={styles.textareaWrapper}>
              <textarea
                placeholder="What's in your mind?"
                value={postText}
                onChange={(e) => setPostText(e.target.value)}
                className={styles.textarea}
                rows={2}
              />
            </div>
            <button
              type="submit"
              disabled={(!postText.trim() && !selectedFile) || isPosting}
              className={styles.roundPlusBtn}
              title="Publish post"
              aria-label="Publish post"
            >
              {isPosting ? '...' : '+'}
            </button>
          </div>

          {uploadError && <div className={styles.errorBanner}>{uploadError}</div>}

          {/* Media attachment preview */}
          {previewUrl && (
            <div className={styles.previewContainer}>
              <img src={previewUrl} alt="Preview" className={styles.previewImg} />
              <button
                type="button"
                onClick={handleClearFile}
                className={styles.removeMediaBtn}
                title="Remove image"
                aria-label="Remove image"
              >
                ✕
              </button>
            </div>
          )}

          <div className={styles.composerBottom}>
            <label className={styles.attachMediaLabel}>
              <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              <span>Photo</span>
              <input
                type="file"
                ref={fileInputRef}
                accept="image/jpeg,image/jpg,image/png,image/webp"
                onChange={handleFileChange}
                className={styles.hiddenFileInput}
              />
            </label>
          </div>
        </form>

        {/* Divider */}
        <hr className={styles.feedDivider} />

        {/* Posts Feed */}
        <div className={styles.feedList}>
          {isLoading && !postFetched ? (
            <Loader size="medium" text="Loading posts..." />
          ) : posts && posts.length > 0 ? (
            posts.map((post) => <PostCard key={post._id} post={post} />)
          ) : (
            <div className={styles.emptyFeed}>
              <p>No posts yet. Be the first to share something!</p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
