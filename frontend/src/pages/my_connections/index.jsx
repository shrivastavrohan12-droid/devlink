import React, { useEffect } from 'react';
import Head from 'next/head';
import { useSelector, useDispatch } from 'react-redux';
import DashboardLayout from '@/layout/DashboardLayout';
import ConnectionCard from '@/components/ConnectionCard';
import { getMyConnectionRequests, acceptConnection } from '@/store/actions/authActions';
import styles from './index.module.css';

export default function MyConnectionsPage() {
  const dispatch = useDispatch();
  const { connectionRequests, connections } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(getMyConnectionRequests());
  }, [dispatch]);

  const handleAccept = async (requestId) => {
    await dispatch(acceptConnection({ requestId, action: 'accept' }));
    dispatch(getMyConnectionRequests());
  };

  const handleReject = async (requestId) => {
    await dispatch(acceptConnection({ requestId, action: 'reject' }));
    dispatch(getMyConnectionRequests());
  };

  // Pending incoming requests are those where status_accepted is null
  const pendingRequests = (connectionRequests || []).filter(
    (req) => req.status_accepted === null
  );

  return (
    <DashboardLayout>
      <Head>
        <title>My Connections | DevLink</title>
      </Head>

      <div className={styles.connectionsContainer}>
        <div className={styles.header}>
          <h2 className={styles.title}>My Connections</h2>
          <p className={styles.subtitle}>Manage your professional network and invitations</p>
        </div>

        {/* Section 1: Pending Invitations */}
        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>
            Invitations{' '}
            {pendingRequests.length > 0 && (
              <span className={styles.countBadge}>{pendingRequests.length}</span>
            )}
          </h3>

          <div className={styles.list}>
            {pendingRequests.length > 0 ? (
              pendingRequests.map((req) => (
                <ConnectionCard
                  key={req._id}
                  requestId={req._id}
                  user={req.userId}
                  type="pending"
                  onAccept={handleAccept}
                  onReject={handleReject}
                />
              ))
            ) : (
              <div className={styles.emptySection}>
                <p>No pending invitations at this time.</p>
              </div>
            )}
          </div>
        </section>

        {/* Section 2: My Network */}
        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>
            My Network{' '}
            {connections && connections.length > 0 && (
              <span className={styles.countBadge}>{connections.length}</span>
            )}
          </h3>

          <div className={styles.list}>
            {connections && connections.length > 0 ? (
              connections.map((conn) => (
                <ConnectionCard key={conn._id} user={conn} type="network" />
              ))
            ) : (
              <div className={styles.emptySection}>
                <p>No connections yet. Connect with others from the Discover tab!</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
