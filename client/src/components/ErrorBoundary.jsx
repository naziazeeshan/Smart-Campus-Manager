import { Component } from 'react';

// Shows a friendly screen instead of a blank page if something unexpected crashes the UI
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('UI error:', error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="placeholder" style={{ minHeight: '100vh', justifyContent: 'center' }}>
        <h1>Something went wrong</h1>
        <p>An unexpected error occurred. Please reload the page.</p>
        <button className="btn btn-primary" onClick={() => window.location.reload()}>Reload page</button>
      </div>
    );
  }
}
