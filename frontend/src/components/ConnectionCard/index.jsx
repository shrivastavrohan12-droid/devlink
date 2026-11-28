import React from 'react';
import Link from 'next/link';
import { getAvatarUrl, DEFAULT_AVATAR } from '@/utils/media';
import styles from './index.module.css';

export default function ConnectionCard({
  user,
  type = 'network', // 'discover' | 'pending' | 'network'
  onAccept,
  onReject,
  requestId,
}) {
  if (!user) return null;

  const headline = user.profile?.currentPost || user.currentPost || '';
  const bio = user.profile?.bio || user.bio || '';
  const summary = headline || (bio.length > 70 ? `${bio.slice(0, 70)}...` : bio);

  return (
    <div className={styles.card}>
      <Link href={`/view_profile/${user.username || ''}`} className={styles.profileLink}>
        <div className={styles.avatarFrame}>
          <img
            src={getAvatarUrl(user.profilePicture)}
            alt={user.name || 'User'}
            className={styles.avatar}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = DEFAULT_AVATAR;
            }}
          />
        </div>
        <div className={styles.info}>
          <h4 className={styles.name}>{user.name || 'User'}</h4>
          <span className={styles.username}>@{user.username || ''}</span>
          {summary && <p className={styles.bio}>{summary}</p>}
        </div>
      </Link>

      {type === 'pending' ? (
        <div className={styles.actionBtns}>
          <button
            onClick={() => onAccept && onAccept(requestId)}
            className={styles.acceptBtn}
          >
            Accept
          </button>
          <button
            onClick={() => onReject && onReject(requestId)}
            className={styles.rejectBtn}
          >
            Reject
          </button>
        </div>
      ) : (
        <Link href={`/view_profile/${user.username || ''}`} className={styles.viewBtn}>
          View Profile
        </Link>
      )}
    </div>
  );
}
