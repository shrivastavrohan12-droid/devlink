import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useSelector, useDispatch } from 'react-redux';
import { incrementPostLike, deletePost, getAllComments } from '@/store/actions/postActions';
import { getAvatarUrl, getMediaUrl, DEFAULT_AVATAR } from '@/utils/media';
import CommentModal from '../CommentModal';
import styles from './index.module.css';

export default function PostCard({ post }) {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [isCommentModalOpen, setIsCommentModalOpen] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [copied, setCopied] = useState(false);
  const shareRef = useRef(null);

  useEffect(() => {
    if (!showShareMenu) return;
    const handleOutsideClick = (e) => {
      if (shareRef.current && !shareRef.current.contains(e.target)) {
        setShowShareMenu(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        setShowShareMenu(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [showShareMenu]);

  if (!post || !post.active) return null;

  const author = post.userId || {};
  const authorId = author._id || author;
  const currentUserId = user?._id;
  const isOwner = currentUserId && String(authorId) === String(currentUserId);

  const isLiked =
    currentUserId &&
    Array.isArray(post.likedBy) &&
    post.likedBy.some((id) => String(id?._id || id) === String(currentUserId));

  const handleLike = () => {
    dispatch(incrementPostLike({ post_id: post._id }));
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      dispatch(deletePost({ post_id: post._id }));
    }
  };

  const handleOpenComments = () => {
    dispatch(getAllComments({ post_id: post._id }));
    setIsCommentModalOpen(true);
  };

  const handleCopyLink = () => {
    const postUrl = typeof window !== 'undefined' ? `${window.location.origin}/dashboard#${post._id}` : '';
    if (navigator.clipboard) {
      navigator.clipboard.writeText(postUrl);
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
        setShowShareMenu(false);
      }, 1200);
    }
  };

  const shareText = encodeURIComponent(`Check out this post on DevLink: ${post.body?.slice(0, 80) || ''}...`);
  const shareUrl = typeof window !== 'undefined' ? encodeURIComponent(`${window.location.origin}/dashboard#${post._id}`) : '';

  return (
    <article className={styles.card} id={post._id}>
      {/* Top Author Row */}
      <div className={styles.header}>
        <div className={styles.authorInfo}>
          <Link href={`/view_profile/${author.username || ''}`} className={styles.avatarLink}>
            <img
              src={getAvatarUrl(author.profilePicture)}
              alt={author.name || 'User Avatar'}
              className={styles.avatar}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = DEFAULT_AVATAR;
              }}
            />
          </Link>
          <div className={styles.names}>
            <Link href={`/view_profile/${author.username || ''}`} className={styles.authorName}>
              {author.name || 'Anonymous User'}
            </Link>
            {author.username && (
              <span className={styles.authorUsername}>@{author.username}</span>
            )}
          </div>
        </div>

        {/* Delete Trash Button (Only for Author) */}
        {isOwner && (
          <button
            onClick={handleDelete}
            className={styles.deleteBtn}
            title="Delete post"
            aria-label="Delete post"
          >
            <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
          </button>
        )}
      </div>

      {/* Post Body Text */}
      {post.body && <p className={styles.postText}>{post.body}</p>}

      {/* Post Media / Image */}
      {post.media && (
        <div className={styles.mediaContainer}>
          <img
            src={getMediaUrl(post.media)}
            alt="Post content"
            className={styles.postImage}
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        </div>
      )}

      {/* Action Row: Like, Comment, Share */}
      <div className={styles.actionRow}>
        <button
          onClick={handleLike}
          className={`${styles.actionBtn} ${isLiked ? styles.likedBtn : ''}`}
          aria-label="Like post"
        >
          <svg
            width="18"
            height="18"
            fill={isLiked ? 'currentColor' : 'none'}
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5"
            />
          </svg>
          <span>{post.likes || 0}</span>
        </button>

        <button onClick={handleOpenComments} className={styles.actionBtn} aria-label="Comments">
          <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          </svg>
          <span>Comment</span>
        </button>

        <div className={styles.shareWrapper} ref={shareRef}>
          <button
            onClick={() => setShowShareMenu(!showShareMenu)}
            className={styles.actionBtn}
            title="Share post"
            aria-label="Share post"
          >
            <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
              />
            </svg>
            <span>Share</span>
          </button>

          {showShareMenu && (
            <div className={styles.shareMenu}>
              <button onClick={handleCopyLink} className={styles.shareMenuItem}>
                {copied ? '✓ Copied!' : 'Copy Link'}
              </button>
              <a
                href={`https://api.whatsapp.com/send?text=${shareText}%20${shareUrl}`}
                target="_blank"
                rel="noreferrer"
                className={styles.shareMenuItem}
                onClick={() => setShowShareMenu(false)}
              >
                WhatsApp
              </a>
              <a
                href={`https://twitter.com/intent/tweet?text=${shareText}&url=${shareUrl}`}
                target="_blank"
                rel="noreferrer"
                className={styles.shareMenuItem}
                onClick={() => setShowShareMenu(false)}
              >
                Twitter / X
              </a>
              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`}
                target="_blank"
                rel="noreferrer"
                className={styles.shareMenuItem}
                onClick={() => setShowShareMenu(false)}
              >
                LinkedIn
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Embedded Comment Modal */}
      <CommentModal
        postId={post._id}
        postAuthorId={authorId}
        isOpen={isCommentModalOpen}
        onClose={() => setIsCommentModalOpen(false)}
      />
    </article>
  );
}
