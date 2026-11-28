import React, { useState, useEffect, useRef } from 'react';
import Head from 'next/head';
import { useSelector, useDispatch } from 'react-redux';
import DashboardLayout from '@/layout/DashboardLayout';
import AddWorkModal from '@/components/AddWorkModal';
import PostCard from '@/components/PostCard';
import Loader from '@/components/Loader';
import {
  getAboutUser,
  updateUserData,
  updateProfileData,
  updateProfilePicture,
  deleteProfilePicture,
} from '@/store/actions/authActions';
import { getAllPosts } from '@/store/actions/postActions';
import { getAvatarUrl, validateImageFile, DEFAULT_AVATAR } from '@/utils/media';
import styles from './index.module.css';

export default function ProfilePage() {
  const dispatch = useDispatch();
  const { user, profile, isLoading } = useSelector((state) => state.auth);
  const { posts } = useSelector((state) => state.posts);

  // Editable fields
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [currentPost, setCurrentPost] = useState('');
  const [pastWork, setPastWork] = useState([]);
  const [isAddWorkOpen, setIsAddWorkOpen] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const fileInputRef = useRef(null);
  const statusTimerRef = useRef(null);

  useEffect(() => {
    dispatch(getAboutUser());
    dispatch(getAllPosts());
    return () => {
      if (statusTimerRef.current) clearTimeout(statusTimerRef.current);
    };
  }, [dispatch]);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
    }
    if (profile) {
      setBio(profile.bio || '');
      setCurrentPost(profile.currentPost || '');
      setPastWork(profile.pastWork || []);
    }
  }, [user, profile]);

  const showStatus = (type, text) => {
    if (statusTimerRef.current) clearTimeout(statusTimerRef.current);
    setStatusMsg({ type, text });
    if (type === 'success') {
      statusTimerRef.current = setTimeout(() => {
        setStatusMsg({ type: '', text: '' });
      }, 3000);
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file || isUploadingAvatar) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      showStatus('error', validationError);
      return;
    }

    setIsUploadingAvatar(true);
    setStatusMsg({ type: '', text: '' });
    const formData = new FormData();
    formData.append('profile_picture', file);

    const res = await dispatch(updateProfilePicture(formData));
    if (res.meta.requestStatus === 'fulfilled') {
      await dispatch(getAboutUser());
      dispatch(getAllPosts());
      showStatus('success', 'Profile picture updated!');
    } else {
      showStatus('error', res.payload || 'Could not upload profile picture.');
    }
    setIsUploadingAvatar(false);
  };

  const handleDeleteAvatar = async () => {
    if (isUploadingAvatar) return;
    setIsUploadingAvatar(true);
    const res = await dispatch(deleteProfilePicture());
    if (res.meta.requestStatus === 'fulfilled') {
      await dispatch(getAboutUser());
      dispatch(getAllPosts());
      showStatus('success', 'Profile picture removed.');
    } else {
      showStatus('error', res.payload || 'Could not delete profile picture.');
    }
    setIsUploadingAvatar(false);
  };

  const handleAddWork = (newWork) => {
    setPastWork([...pastWork, newWork]);
  };

  const handleRemoveWork = (index) => {
    setPastWork(pastWork.filter((_, idx) => idx !== index));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (isSaving) return;
    setIsSaving(true);
    setStatusMsg({ type: '', text: '' });

    let hasError = false;
    if (name.trim() && name.trim() !== user?.name) {
      const userRes = await dispatch(updateUserData({ name: name.trim() }));
      if (userRes.meta.requestStatus !== 'fulfilled') {
        hasError = true;
        showStatus('error', userRes.payload || 'Could not update name.');
      }
    }

    if (!hasError) {
      const profRes = await dispatch(
        updateProfileData({
          bio: bio.trim(),
          currentPost: currentPost.trim(),
          pastWork,
        })
      );
      if (profRes.meta.requestStatus === 'fulfilled') {
        showStatus('success', 'Profile updated successfully!');
      } else {
        showStatus('error', profRes.payload || 'Could not update profile.');
      }
    }

    setIsSaving(false);
  };

  const myPosts = (posts || []).filter(
    (p) => user && String(p.userId?._id || p.userId) === String(user._id)
  );

  if (!user && isLoading) {
    return (
      <DashboardLayout>
        <Loader size="large" text="Loading profile..." />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <Head>
        <title>{`${user?.name || 'My Profile'} | DevLink`}</title>
      </Head>

      <div className={styles.profileContainer}>
        {/* Banner with Overlapping Circular Avatar */}
        <div className={styles.bannerWrapper}>
          <img
            src="/images/profile_banner.svg"
            alt="Profile Banner"
            className={styles.bannerImg}
          />
          <div
            className={styles.avatarWrapper}
            onClick={() => !isUploadingAvatar && fileInputRef.current && fileInputRef.current.click()}
            title="Click to change profile picture"
          >
            <img
              src={getAvatarUrl(user?.profilePicture)}
              alt={user?.name || 'User Avatar'}
              className={styles.avatarImg}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = DEFAULT_AVATAR;
              }}
            />
            <div
              className={`${styles.avatarOverlay} ${
                isUploadingAvatar ? styles.avatarOverlayVisible : ''
              }`}
            >
              <span>{isUploadingAvatar ? '...' : 'Edit'}</span>
            </div>
            <input
              type="file"
              ref={fileInputRef}
              accept="image/jpeg,image/jpg,image/png,image/webp"
              onChange={handleAvatarChange}
              className={styles.hiddenFileInput}
            />
          </div>
        </div>

        {/* Profile Details Form */}
        <div className={styles.profileContent}>
          {user?.profilePicture && user.profilePicture !== 'default.jpg' && (
            <div className={styles.removeAvatarRow}>
              <button
                type="button"
                onClick={handleDeleteAvatar}
                disabled={isUploadingAvatar}
                className={styles.removeAvatarBtn}
              >
                {isUploadingAvatar ? 'Updating...' : 'Remove Profile Picture'}
              </button>
            </div>
          )}

          {statusMsg.text && (
            <div
              className={
                statusMsg.type === 'error' ? styles.errorBanner : styles.successBanner
              }
            >
              {statusMsg.text}
            </div>
          )}

          <div className={styles.infoFields}>
            <div className={styles.nameRow}>
              <div className={styles.fieldItem}>
                <label className={styles.fieldLabel}>Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={styles.nameInput}
                  placeholder="Your Name"
                />
              </div>
              <span className={styles.usernamePill}>@{user?.username}</span>
            </div>

            <div className={styles.fieldItem}>
              <label className={styles.fieldLabel}>Headline / Current Position</label>
              <input
                type="text"
                value={currentPost}
                onChange={(e) => setCurrentPost(e.target.value)}
                className={styles.headlineInput}
                placeholder="e.g. Software Engineer at TechCorp"
              />
            </div>

            <div className={styles.fieldItem}>
              <label className={styles.fieldLabel}>Bio</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className={styles.bioTextarea}
                rows={3}
                placeholder="Tell your professional story..."
              />
            </div>
          </div>

          {/* Work History Section */}
          <div className={styles.workSection}>
            <div className={styles.sectionHeader}>
              <h3 className={styles.sectionTitle}>Work History</h3>
              <button
                type="button"
                onClick={() => setIsAddWorkOpen(true)}
                className={styles.addWorkBtn}
              >
                + Add Work
              </button>
            </div>

            <div className={styles.workCardsGrid}>
              {pastWork && pastWork.length > 0 ? (
                pastWork.map((work, idx) => (
                  <div key={idx} className={styles.workCard}>
                    <div className={styles.workCardContent}>
                      <h4 className={styles.workTitle}>
                        {work.company} – {work.position}
                      </h4>
                      {work.years && <span className={styles.workYears}>{work.years}</span>}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveWork(idx)}
                      className={styles.removeWorkBtn}
                      title="Remove"
                      aria-label="Remove work experience"
                    >
                      ✕
                    </button>
                  </div>
                ))
              ) : (
                <div className={styles.emptyWork}>No work history added yet.</div>
              )}
            </div>
          </div>

          {/* Save Profile Button */}
          <div className={styles.saveActionRow}>
            <button
              onClick={handleSaveProfile}
              disabled={isSaving}
              className={styles.updateProfileBtn}
            >
              {isSaving ? 'Updating...' : 'Update Profile'}
            </button>
          </div>

          {/* Recent Activity Section */}
          <div className={styles.recentActivitySection}>
            <h3 className={styles.sectionTitle}>Recent Activity</h3>
            <div className={styles.activityList}>
              {myPosts.length > 0 ? (
                myPosts.map((post) => <PostCard key={post._id} post={post} />)
              ) : (
                <div className={styles.emptyActivity}>You haven't posted any updates yet.</div>
              )}
            </div>
          </div>
        </div>

        {/* Add Work Modal */}
        <AddWorkModal
          isOpen={isAddWorkOpen}
          onClose={() => setIsAddWorkOpen(false)}
          onAddWork={handleAddWork}
        />
      </div>
    </DashboardLayout>
  );
}
