import { Component, type ReactNode } from "react"

interface WindowErrorBoundaryProps {
  children: ReactNode
}

interface WindowErrorBoundaryState {
  error: Error | null
}

export class WindowErrorBoundary extends Component<WindowErrorBoundaryProps, WindowErrorBoundaryState> {
  state: WindowErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: Error): WindowErrorBoundaryState {
    return { error }
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex h-full items-center justify-center p-8 text-center" role="alert">
          <div>
            <p className="font-heading font-semibold">This app stopped responding.</p>
            <p className="mt-2 text-sm text-muted-foreground">Close the window and try opening it again.</p>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
