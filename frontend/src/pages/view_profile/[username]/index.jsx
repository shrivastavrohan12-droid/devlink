import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { useSelector, useDispatch } from 'react-redux';
import DashboardLayout from '@/layout/DashboardLayout';
import PostCard from '@/components/PostCard';
import {
  sendConnectionRequest,
  getMyConnectionRequests,
  getConnectionsRequest,
} from '@/store/actions/authActions';
import { getAllPosts } from '@/store/actions/postActions';
import { BASE_URL } from '@/config';
import { getAvatarUrl, DEFAULT_AVATAR } from '@/utils/media';
import styles from './index.module.css';

export default function ViewProfilePage({ initialData }) {
  const dispatch = useDispatch();
  const { user: currentUser, connections, connectionRequests, sentRequests } = useSelector(
    (state) => state.auth
  );
  const { posts: storePosts, postFetched } = useSelector((state) => state.posts);

  const targetUser = initialData?.user || {};
  const targetProfile = initialData?.profile || {};
  const initialPosts = initialData?.posts || [];

  const [requestSentLocally, setRequestSentLocally] = useState(false);
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    setRequestSentLocally(false);
    dispatch(getMyConnectionRequests());
    dispatch(getConnectionsRequest());
    dispatch(getAllPosts());
  }, [dispatch, targetUser._id]);

  // Prefer live Redux posts once fetched so likes/comments/deletes reflect immediately
  const targetPosts = postFetched
    ? (storePosts || []).filter(
        (p) => String(p.userId?._id || p.userId) === String(targetUser._id)
      )
    : initialPosts;

  // Determine connection status
  const isSelf =
    currentUser &&
    (String(currentUser._id) === String(targetUser._id) ||
      currentUser.username === targetUser.username);

  const isConnected =
    connections &&
    connections.some((c) => String(c._id || c) === String(targetUser._id));

  const isPendingSent =
    requestSentLocally ||
    (sentRequests &&
      sentRequests.some(
        (r) =>
          String(r.connectionId?._id || r.connectionId) === String(targetUser._id) &&
          r.status_accepted === null
      ));

  const isPendingReceived =
    connectionRequests &&
    connectionRequests.some(
      (r) =>
        String(r.userId?._id || r.userId) === String(targetUser._id) &&
        r.status_accepted === null
    );

  const handleSendRequest = async () => {
    if (isSending || isConnected || isPendingSent) return;
    setIsSending(true);
    const res = await dispatch(sendConnectionRequest({ connectionId: targetUser._id }));
    if (res.meta.requestStatus === 'fulfilled') {
      setRequestSentLocally(true);
    }
    setIsSending(false);
  };

  const handleDownloadResume = () => {
    const resumeUrl = `${BASE_URL}/user/download_resume?id=${targetUser.username || targetUser._id}`;
    window.open(resumeUrl, '_blank');
  };

  return (
    <DashboardLayout>
      <Head>
        <title>{`${targetUser.name || 'User Profile'} | DevLink`}</title>
      </Head>

      <div className={styles.profileContainer}>
        {/* Banner with Overlapping Circular Avatar */}
        <div className={styles.bannerWrapper}>
          <img
            src="/images/profile_banner.svg"
            alt="Profile Banner"
            className={styles.bannerImg}
          />
          <div className={styles.avatarWrapper}>
            <img
              src={getAvatarUrl(targetUser.profilePicture)}
              alt={targetUser.name || 'Avatar'}
              className={styles.avatarImg}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = DEFAULT_AVATAR;
              }}
            />
          </div>
        </div>

        {/* Profile Details */}
        <div className={styles.profileContent}>
          <div className={styles.nameSection}>
            <div className={styles.headerInfo}>
              <h2 className={styles.userName}>{targetUser.name}</h2>
              <span className={styles.userUsername}>@{targetUser.username}</span>
              {targetProfile.currentPost && (
                <p className={styles.userHeadline}>{targetProfile.currentPost}</p>
              )}
            </div>

            {/* Actions: Connect Button & Resume Download */}
            {!isSelf && (
              <div className={styles.actionPillsRow}>
                {isConnected ? (
                  <span className={styles.connectedPill}>Connected</span>
                ) : isPendingSent || isPendingReceived ? (
                  <button disabled className={styles.pendingPill}>
                    Pending
                  </button>
                ) : (
                  <button
                    onClick={handleSendRequest}
                    disabled={isSending}
                    className={styles.connectBtn}
                  >
                    {isSending ? 'Sending...' : 'Connect'}
                  </button>
                )}

                {/* Resume Download Icon */}
                <button
                  onClick={handleDownloadResume}
                  className={styles.downloadResumeBtn}
                  title="Download Profile Resume (PDF)"
                  aria-label="Download Resume"
                >
                  <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                    />
                  </svg>
                </button>
              </div>
            )}
          </div>

          {/* Bio */}
          {targetProfile.bio && (
            <div className={styles.bioSection}>
              <h3 className={styles.sectionTitle}>About</h3>
              <p className={styles.bioText}>{targetProfile.bio}</p>
            </div>
          )}

          {/* Work History */}
          {targetProfile.pastWork && targetProfile.pastWork.length > 0 && (
            <div className={styles.workSection}>
              <h3 className={styles.sectionTitle}>Work History</h3>
              <div className={styles.workCardsGrid}>
                {targetProfile.pastWork.map((work, idx) => (
                  <div key={idx} className={styles.workCard}>
                    <h4 className={styles.workTitle}>
                      {work.company} – {work.position}
                    </h4>
                    {work.years && <span className={styles.workYears}>{work.years}</span>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recent Activity */}
          <div className={styles.recentActivitySection}>
            <h3 className={styles.sectionTitle}>Recent Activity</h3>
            <div className={styles.activityList}>
              {targetPosts.length > 0 ? (
                targetPosts.map((post) => <PostCard key={post._id} post={post} />)
              ) : (
                <div className={styles.emptyActivity}>No posts from this user yet.</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

/**
 * Server-Side Rendering (SSR) for Public Profile
 */
export async function getServerSideProps(context) {
  const { username } = context.params;

  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:9090';
    const res = await fetch(`${apiUrl}/user/get_profile_based_on_username`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username }),
    });

    if (!res.ok) {
      return {
        notFound: true,
      };
    }

    const data = await res.json();
    return {
      props: {
        initialData: data,
      },
    };
  } catch (error) {
    return {
      notFound: true,
    };
  }
}
