import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useSelector, useDispatch } from 'react-redux';
import { loginUser, registerUser } from '@/store/actions/authActions';
import { reset } from '@/store/slices/authSlice';
import styles from './index.module.css';

export default function LoginPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { loggedIn, isLoading, isError, message } = useSelector((state) => state.auth);

  // isSignUpMode: true = Sign Up, false = Sign In
  const [isSignUp, setIsSignUp] = useState(true);

  // Form inputs
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    if (token || loggedIn) {
      router.replace('/dashboard');
    }
    return () => {
      dispatch(reset());
    };
  }, [loggedIn, router, dispatch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (isSignUp) {
      if (!name.trim() || !username.trim() || !email.trim() || !password) {
        setFormError('Please fill in all fields.');
        return;
      }
      const res = await dispatch(
        registerUser({
          name: name.trim(),
          username: username.trim(),
          email: email.trim(),
          password,
        })
      );
      if (res.meta.requestStatus === 'fulfilled') {
        router.push('/dashboard');
      }
    } else {
      if (!email.trim() || !password) {
        setFormError('Please provide your email/username and password.');
        return;
      }
      const res = await dispatch(
        loginUser({
          email: email.trim(),
          password,
        })
      );
      if (res.meta.requestStatus === 'fulfilled') {
        router.push('/dashboard');
      }
    }
  };

  const toggleAuthMode = () => {
    setIsSignUp(!isSignUp);
    setFormError('');
    dispatch(reset());
  };

  return (
    <div className={styles.pageContainer}>
      <Head>
        <title>{`${isSignUp ? 'Sign Up' : 'Sign In'} | DevLink`}</title>
      </Head>

      {/* Top Navbar */}
      <header className={styles.header}>
        <Link href="/" className={styles.logo}>
          DevLink
        </Link>
      </header>

      {/* Centered Auth Box */}
      <div className={styles.cardContainer}>
        <div className={styles.authCard}>
          {/* Left Panel: Form */}
          <div className={styles.formPanel}>
            <h2 className={styles.title}>{isSignUp ? 'Sign Up' : 'Sign In'}</h2>

            {(formError || isError) && (
              <div className={styles.errorMessage}>
                {formError || message || 'An error occurred. Please try again.'}
              </div>
            )}

            <form onSubmit={handleSubmit} className={styles.form}>
              {isSignUp ? (
                <>
                  <div className={styles.row}>
                    <input
                      type="text"
                      placeholder="Username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className={styles.input}
                      required
                    />
                    <input
                      type="text"
                      placeholder="Name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className={styles.input}
                      required
                    />
                  </div>

                  <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={styles.input}
                    required
                  />

                  <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={styles.input}
                    required
                  />
                </>
              ) : (
                <>
                  <input
                    type="text"
                    placeholder="Email or Username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={styles.input}
                    required
                  />

                  <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={styles.input}
                    required
                  />
                </>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className={styles.submitBtn}
              >
                {isLoading ? 'Processing...' : isSignUp ? 'Sign Up' : 'Sign In'}
              </button>
            </form>
          </div>

          {/* Right Panel: Deep Blue Switcher */}
          <div className={styles.bluePanel}>
            <p className={styles.panelText}>
              {isSignUp ? 'Already Have an Account?' : "Don't have an Account?"}
            </p>
            <button
              type="button"
              onClick={toggleAuthMode}
              className={styles.panelBtn}
            >
              {isSignUp ? 'Sign In' : 'Sign Up'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
