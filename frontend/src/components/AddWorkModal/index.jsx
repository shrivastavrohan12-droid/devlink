import React, { useState, useEffect } from 'react';
import styles from './index.module.css';

export default function AddWorkModal({ isOpen, onClose, onAddWork }) {
  const [company, setCompany] = useState('');
  const [position, setPosition] = useState('');
  const [years, setYears] = useState('');

  const handleClose = () => {
    setCompany('');
    setPosition('');
    setYears('');
    onClose();
  };

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        setCompany('');
        setPosition('');
        setYears('');
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!company.trim() || !position.trim()) return;

    onAddWork({
      company: company.trim(),
      position: position.trim(),
      years: years.trim(),
    });

    handleClose();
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
          <h4 className={styles.modalTitle}>Add Work Experience</h4>
          <button onClick={handleClose} className={styles.closeBtn} aria-label="Close add work modal">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>Company *</label>
            <input
              type="text"
              placeholder="e.g. Company or Organization Name"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              required
              className={styles.input}
            />
          </div>

          <div className={styles.fieldGroup}>
            <label className={styles.label}>Position *</label>
            <input
              type="text"
              placeholder="e.g. Software Engineer"
              value={position}
              onChange={(e) => setPosition(e.target.value)}
              required
              className={styles.input}
            />
          </div>

          <div className={styles.fieldGroup}>
            <label className={styles.label}>Years / Duration</label>
            <input
              type="text"
              placeholder="e.g. 2022 - Present"
              value={years}
              onChange={(e) => setYears(e.target.value)}
              className={styles.input}
            />
          </div>

          <div className={styles.actionRow}>
            <button type="button" onClick={handleClose} className={styles.cancelBtn}>
              Cancel
            </button>
            <button
              type="submit"
              disabled={!company.trim() || !position.trim()}
              className={styles.saveBtn}
            >
              Add Work
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
