import React from "react";

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; msg?: string }
> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError(error: any) {
    return { hasError: true, msg: error?.message || "Error inesperado" };
  }
  componentDidCatch(error: any, info: any) {
    console.error("ErrorBoundary:", error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen grid place-items-center p-6">
          <div className="max-w-md rounded-2xl border bg-white p-6 shadow-sm">
            <h1 className="text-lg font-semibold">Ups, algo falló</h1>
            <p className="text-sm text-slate-600 mt-2">{this.state.msg}</p>
            <button
              className="mt-4 rounded border px-3 py-2 text-sm"
              onClick={() => location.reload()}
            >
              Recargar
            </button>
          </div>
        </div>
      );
    }
    return this.props.children as any;
  }
}
