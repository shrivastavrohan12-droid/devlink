import React, { useEffect } from 'react';
import Head from 'next/head';
import { useSelector, useDispatch } from 'react-redux';
import DashboardLayout from '@/layout/DashboardLayout';
import ConnectionCard from '@/components/ConnectionCard';
import Loader from '@/components/Loader';
import { getAllUsers } from '@/store/actions/authActions';
import styles from './index.module.css';

export default function DiscoverPage() {
  const dispatch = useDispatch();
  const { all_users, all_profiles_fetched, isLoading, user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(getAllUsers());
  }, [dispatch]);

  // Exclude current user from discover list
  const discoverUsers = (all_users || []).filter(
    (u) => !user || (u._id !== user._id && u.username !== user.username)
  );

  return (
    <DashboardLayout>
      <Head>
        <title>Discover | DevLink</title>
      </Head>

      <div className={styles.discoverContainer}>
        <div className={styles.header}>
          <h2 className={styles.title}>Discover</h2>
          <p className={styles.subtitle}>Explore and connect with professionals across the network</p>
        </div>

        <div className={styles.list}>
          {isLoading && !all_profiles_fetched ? (
            <Loader size="medium" text="Finding professionals..." />
          ) : discoverUsers.length > 0 ? (
            discoverUsers.map((u) => (
              <ConnectionCard key={u._id} user={u} type="discover" />
            ))
          ) : (
            <div className={styles.emptyCard}>
              <p>No other professionals found yet.</p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
