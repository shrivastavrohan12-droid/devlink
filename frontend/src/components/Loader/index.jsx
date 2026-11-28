import React from 'react';
import styles from './index.module.css';

export default function Loader({ size = 'medium', text }) {
  return (
    <div className={styles.loaderContainer}>
      <div className={`${styles.spinner} ${styles[size]}`}></div>
      {text && <span className={styles.loaderText}>{text}</span>}
    </div>
  );
}
