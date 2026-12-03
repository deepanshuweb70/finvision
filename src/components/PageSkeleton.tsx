import styles from '../App.module.css'

export function PageSkeleton() {
  return <section className={styles.skeletonPage} role="status" aria-label="Loading page"><span className={styles.srOnly}>Loading FinVision content…</span><div className={styles.skeletonHeading} /><div className={styles.skeletonStats}>{[0,1,2,3].map((item) => <div className={styles.skeletonBlock} key={item} />)}</div><div className={styles.skeletonMain}><div className={styles.skeletonBlock} /><div className={styles.skeletonBlock} /></div></section>
}
