import { Component, type ReactNode } from 'react'
import i18n from '../i18n'
import { isChunkError } from './staleBundle'

/** Si una pantalla falla, en vez de quedar en blanco muestra un aviso y la opción de recargar. */
export class ErrorBoundary extends Component<{ children: ReactNode; resetKey?: string }, { error: unknown }> {
  state = { error: null as unknown }
  static getDerivedStateFromError(error: unknown) {
    return { error }
  }
  componentDidCatch(error: unknown) {
    console.error(error)
  }
  componentDidUpdate(prev: { resetKey?: string }) {
    // Al cambiar de pantalla se intenta de nuevo
    if (this.state.error && prev.resetKey !== this.props.resetKey) this.setState({ error: null })
  }
  render() {
    if (!this.state.error) return this.props.children
    const t = i18n.t.bind(i18n)
    return (
      <section className="card error-screen" role="alert">
        <h1>{t(isChunkError(this.state.error) ? 'errors.updateTitle' : 'errors.screenTitle')}</h1>
        <p className="muted">{t(isChunkError(this.state.error) ? 'errors.updateBody' : 'errors.screenBody')}</p>
        <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
          {t('errors.reload')}
        </button>
      </section>
    )
  }
}
