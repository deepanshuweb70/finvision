import { Component, type ErrorInfo, type ReactNode } from 'react'
import styles from '../App.module.css'

type Props = { children: ReactNode }
type State = { hasError: boolean }

export class AppErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }
  static getDerivedStateFromError(): State { return { hasError: true } }
  componentDidCatch(error: Error, info: ErrorInfo) { console.error('FinVision UI error:', error, info.componentStack) }
  render() {
    if (this.state.hasError) return <main className={styles.pageContent} role="alert" aria-live="assertive"><section className={styles.card}><h1>Something went wrong</h1><p className={styles.subtitle}>The dashboard could not render this view. Your saved portfolio data has not been intentionally changed.</p><button className={styles.primaryButton} onClick={() => window.location.reload()}>Reload dashboard</button></section></main>
    return this.props.children
  }
}
