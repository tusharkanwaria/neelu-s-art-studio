import { Component, type ReactNode } from "react";

/** If something unexpected breaks, show a calm message instead of a blank page. */
export default class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="container min-h-screen flex flex-col justify-center py-24">
        <h1 className="font-hero text-5xl">Something went wrong.</h1>
        <p className="mt-4 font-body text-lg text-foreground/80">Please reload the page. If it keeps happening, try again later.</p>
        <button onClick={() => window.location.reload()} className="btn-line mt-8 self-start">
          Reload
        </button>
      </main>
    );
  }
}
