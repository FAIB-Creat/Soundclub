import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0A0A0C] text-[#F4F4F5] flex flex-col items-center justify-center p-6 text-center">
          <h1 className="text-xl font-semibold mb-2">Terjadi Gangguan Ringan</h1>
          <p className="text-sm text-[#A1A1AA] mb-6 max-w-xs">
            Pemutar audio mengalami kendala sementara. Muat ulang halaman untuk melanjutkan.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-5 py-2.5 rounded-full bg-[#F4F4F5] text-[#0A0A0C] text-sm font-semibold active:scale-95 transition-transform"
          >
            Muat Ulang
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
