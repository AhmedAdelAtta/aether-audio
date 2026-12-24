import { Component, type ErrorInfo, type ReactNode } from 'react'

interface ViewerErrorBoundaryProps {
  children: ReactNode
  fallback: ReactNode
}

interface ViewerErrorBoundaryState {
  hasError: boolean
}

export default class ViewerErrorBoundary extends Component<
  ViewerErrorBoundaryProps,
  ViewerErrorBoundaryState
> {
  state: ViewerErrorBoundaryState = {
    hasError: false,
  }

  static getDerivedStateFromError(): ViewerErrorBoundaryState {
    return {
      hasError: true,
    }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('AETHER Studio: 3D rendering failed.', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback
    }

    return this.props.children
  }
}
