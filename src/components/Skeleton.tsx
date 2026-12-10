import styles from './Skeleton.module.css';

export function SkeletonList({ count = 3 }: { count?: number }) {
  return (
    <div className={styles.list} aria-busy="true" aria-label="불러오는 중">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className={styles.card}>
          <div className={styles.row}>
            <span className={styles.name} />
            <span className={styles.date} />
          </div>
          <span className={styles.line} />
          <span className={styles.lineShort} />
        </div>
      ))}
    </div>
  );
}
