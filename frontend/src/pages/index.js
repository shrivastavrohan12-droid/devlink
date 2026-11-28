import React, { useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import styles from './index.module.css';

export default function LandingPage() {
  const router = useRouter();

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    if (token) {
      router.replace('/dashboard');
    }
  }, [router]);

  return (
    <div className={styles.container}>
      <Head>
        <title>DevLink | Connect with Friends without Exaggeration</title>
      </Head>

      {/* Top Navbar */}
      <header className={styles.navbar}>
        <div className={styles.navInner}>
          <span className={styles.logo}>DevLink</span>
          <Link href="/login" className={styles.beAPartBtn}>
            Be a part
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className={styles.heroSection}>
        <div className={styles.heroLeft}>
          <h1 className={styles.heroHeading}>
            Connect with Friends{' '}
            <span className={styles.subHeadingPart}>without Exaggeration</span>
          </h1>
          <p className={styles.heroSubtitle}>
            A True social media platform, with stories no blufs !
          </p>
          <div className={styles.ctaWrapper}>
            <Link href="/login" className={styles.joinNowBtn}>
              Join Now
            </Link>
          </div>
        </div>

        <div className={styles.heroRight}>
          <img
            src="/images/hero_connecting.svg"
            alt="DevLink - Connect with friends"
            className={styles.heroIllustration}
          />
        </div>
      </main>
    </div>
  );
}
