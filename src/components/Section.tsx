import type { ReactNode } from 'react';
import { useReveal } from '../hooks/useReveal';
import styles from './Section.module.css';

interface SectionProps {
  id?: string;
  kicker?: string;
  title?: string;
  children: ReactNode;
  className?: string;
  bleed?: boolean;
  ariaLabel?: string;
}

export function Section({
  id,
  kicker,
  title,
  children,
  className = '',
  bleed = false,
  ariaLabel,
}: SectionProps) {
  const { ref, visible } = useReveal<HTMLElement>();

  return (
    <section
      id={id}
      ref={ref}
      aria-label={ariaLabel}
      className={`section-reveal ${visible ? 'is-visible' : ''} ${styles.section} ${bleed ? styles.bleed : ''} ${className}`}
    >
      {(kicker || title) && (
        <header className={styles.header}>
          {kicker && <p className={styles.kicker}>{kicker}</p>}
          {title && <h2 className={styles.title}>{title}</h2>}
        </header>
      )}
      {children}
    </section>
  );
}
