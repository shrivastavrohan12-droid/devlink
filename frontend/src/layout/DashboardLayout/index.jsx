import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useSelector, useDispatch } from 'react-redux';
import { logoutUser, getAllUsers } from '@/store/actions/authActions';
import { getAvatarUrl, DEFAULT_AVATAR } from '@/utils/media';
import styles from './index.module.css';

export default function DashboardLayout({ children }) {
  const router = useRouter();
  const dispatch = useDispatch();
  const { user, all_users, all_profiles_fetched } = useSelector((state) => state.auth);

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    if (!token) {
      router.replace('/login');
    } else if (!all_profiles_fetched) {
      dispatch(getAllUsers());
    }
  }, [router, dispatch, all_profiles_fetched]);

  const handleLogout = () => {
    dispatch(logoutUser());
    router.push('/login');
  };

  const navItems = [
    {
      name: 'Scroll',
      path: '/dashboard',
      icon: (
        <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      ),
    },
    {
      name: 'Discover',
      path: '/discover',
      icon: (
        <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      ),
    },
    {
      name: 'My Connections',
      path: '/my_connections',
      icon: (
        <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
    },
    {
      name: 'Profile',
      path: '/profile',
      icon: (
        <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      ),
      mobileOnly: true,
    },
  ];

  const topProfiles = (all_users || [])
    .filter((u) => !user || (u._id !== user._id && u.username !== user.username))
    .slice(0, 5);

  return (
    <div className={styles.container}>
      {/* Top Navbar */}
      <header className={styles.topbar}>
        <div className={styles.topbarInner}>
          <Link href="/dashboard" className={styles.brand} aria-label="DevLink Dashboard">
            DevLink
          </Link>
          <div className={styles.topRight}>
            <Link
              href="/profile"
              className={`${styles.topLink} ${router.pathname === '/profile' ? styles.activeTopLink : ''}`}
            >
              {user && (
                <img
                  src={getAvatarUrl(user.profilePicture)}
                  alt={user.name || 'Profile'}
                  className={styles.topAvatar}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = DEFAULT_AVATAR;
                  }}
                />
              )}
              <span>Profile</span>
            </Link>
            <button onClick={handleLogout} className={styles.logoutBtn} aria-label="Log out">
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main 3-Column Layout */}
      <main className={styles.mainLayout}>
        {/* Left Sidebar (Desktop / Tablet) */}
        <aside className={styles.leftSidebar}>
          <nav className={styles.navMenu} aria-label="Main Navigation">
            {navItems
              .filter((item) => !item.mobileOnly)
              .map((item) => {
                const isActive = router.pathname === item.path;
                return (
                  <Link
                    key={item.name}
                    href={item.path}
                    className={`${styles.navItem} ${isActive ? styles.activeNavItem : ''}`}
                  >
                    <span className={styles.navIcon}>{item.icon}</span>
                    <span className={styles.navLabel}>{item.name}</span>
                  </Link>
                );
              })}
          </nav>
        </aside>

        {/* Center Content */}
        <section className={styles.centerContent}>{children}</section>

        {/* Right Sidebar (Top Profiles) */}
        <aside className={styles.rightSidebar}>
          <div className={styles.topProfilesBox}>
            <h3 className={styles.topProfilesTitle}>Top Profiles</h3>
            <div className={styles.topProfilesList}>
              {topProfiles.length > 0 ? (
                topProfiles.map((u) => (
                  <Link
                    key={u._id}
                    href={`/view_profile/${u.username}`}
                    className={styles.profileItem}
                  >
                    <img
                      src={getAvatarUrl(u.profilePicture)}
                      alt={u.name || 'Profile'}
                      className={styles.profileThumb}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = DEFAULT_AVATAR;
                      }}
                    />
                    <div className={styles.profileMeta}>
                      <span className={styles.profileName}>{u.name}</span>
                      <span className={styles.profileHandle}>@{u.username}</span>
                    </div>
                  </Link>
                ))
              ) : (
                <div className={styles.emptyProfiles}>No profiles yet</div>
              )}
            </div>
          </div>
        </aside>
      </main>

      {/* Mobile Bottom Tab Bar (<= 768px) */}
      <nav className={styles.bottomTabBar} aria-label="Mobile Navigation">
        {navItems.map((item) => {
          const isActive = router.pathname === item.path;
          return (
            <Link
              key={item.name}
              href={item.path}
              className={`${styles.bottomTabItem} ${isActive ? styles.activeTabItem : ''}`}
            >
              <span className={styles.bottomTabIcon}>{item.icon}</span>
              <span className={styles.bottomTabLabel}>{item.name}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
