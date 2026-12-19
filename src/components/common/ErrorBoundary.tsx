import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Bobby App Error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="flex min-h-dvh items-center justify-center p-6 text-center"
          style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}
        >
          <div
            className="max-w-md p-8"
            style={{
              backgroundColor: 'var(--surface)',
              borderRadius: 'var(--radius-lg)',
              boxShadow: 'var(--shadow-lg)',
              border: '1px solid var(--line)',
            }}
          >
            <div className="text-5xl">🦉</div>
            <h1 className="mt-4 text-xl font-extrabold" style={{ color: 'var(--ink)' }}>
              عذرًا، حدث خطأ غير متوقع
            </h1>
            <p className="mt-2 text-sm" style={{ color: 'var(--ink-muted)' }}>
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 px-6 py-2.5 text-sm font-bold"
              style={{
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--teal-700)',
                color: 'var(--white)',
                boxShadow: 'var(--shadow-md)',
                minHeight: 'var(--tap-min)',
              }}
            >
              إعادة تحميل التطبيق
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
