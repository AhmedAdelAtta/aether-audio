import styles from './Wordmark.module.css'

interface WordmarkProps {
  className?: string
}

export default function Wordmark({ className = '' }: WordmarkProps) {
  return (
    <span className={`${styles.wordmark} ${className}`}>
      <span className={styles.mark} aria-hidden="true" />
      <span className={styles.name}>AETHER</span>
    </span>
  )
}
