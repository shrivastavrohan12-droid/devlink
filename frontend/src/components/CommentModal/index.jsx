import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { postComment, deleteComment } from '@/store/actions/postActions';
import { clearComments } from '@/store/slices/postSlice';
import { getAvatarUrl, DEFAULT_AVATAR } from '@/utils/media';
import Loader from '../Loader';
import styles from './index.module.css';

export default function CommentModal({ postId, postAuthorId, isOpen, onClose }) {
  const dispatch = useDispatch();
  const { comments, isCommentLoading } = useSelector((state) => state.posts);
  const { user } = useSelector((state) => state.auth);
  const [commentText, setCommentText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleClose = () => {
    setCommentText('');
    dispatch(clearComments());
    onClose();
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        setCommentText('');
        dispatch(clearComments());
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, dispatch]);

  if (!isOpen) return null;

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim() || isSubmitting) return;

    setIsSubmitting(true);
    await dispatch(postComment({ post_id: postId, body: commentText.trim() }));
    setCommentText('');
    setIsSubmitting(false);
  };

  const handleDeleteComment = async (commentId) => {
    await dispatch(deleteComment({ comment_id: commentId, post_id: postId }));
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      handleClose();
    }
  };

  return (
    <div className={styles.backdrop} onClick={handleBackdropClick} role="dialog" aria-modal="true">
      <div className={styles.modalCard}>
        <div className={styles.modalHeader}>
          <h4 className={styles.modalTitle}>Comments</h4>
          <button
            onClick={handleClose}
            className={styles.closeBtn}
            aria-label="Close comment modal"
          >
            ✕
          </button>
        </div>

        <div className={styles.commentsList}>
          {isCommentLoading ? (
            <Loader size="medium" text="Loading comments..." />
          ) : comments && comments.length > 0 ? (
            comments.map((comment) => {
              const commentUserId = comment.userId?._id || comment.userId;
              const isOwner =
                user &&
                (String(user._id) === String(commentUserId) ||
                  String(user._id) === String(postAuthorId));

              return (
                <div key={comment._id} className={styles.commentItem}>
                  <img
                    src={getAvatarUrl(comment.userId?.profilePicture)}
                    alt={comment.userId?.name || 'Commenter'}
                    className={styles.commentAvatar}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = DEFAULT_AVATAR;
                    }}
                  />
                  <div className={styles.commentContent}>
                    <div className={styles.commentHeader}>
                      <span className={styles.authorName}>
                        {comment.userId?.name || 'User'}
                      </span>
                      {comment.userId?.username && (
                        <span className={styles.authorUsername}>
                          @{comment.userId.username}
                        </span>
                      )}
                    </div>
                    <p className={styles.commentBody}>{comment.body}</p>
                  </div>
                  {isOwner && (
                    <button
                      onClick={() => handleDeleteComment(comment._id)}
                      className={styles.deleteCommentBtn}
                      title="Delete comment"
                      aria-label="Delete comment"
                    >
                      <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  )}
                </div>
              );
            })
          ) : (
            <div className={styles.emptyComments}>No Comments</div>
          )}
        </div>

        <form onSubmit={handleAddComment} className={styles.inputRow}>
          <input
            type="text"
            placeholder="Write a comment..."
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            className={styles.commentInput}
            aria-label="Write a comment"
          />
          <button
            type="submit"
            disabled={!commentText.trim() || isSubmitting}
            className={styles.submitBtn}
          >
            {isSubmitting ? '...' : 'Comment'}
          </button>
        </form>
      </div>
    </div>
  );
}
