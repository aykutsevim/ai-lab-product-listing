import { Link, Outlet } from "react-router-dom";

export default function UserLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <header className="bg-gray-900 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-3">
              <span className="text-2xl font-bold tracking-tight">
                Game<span className="text-indigo-400">Vault</span>
              </span>
            </Link>
            <nav className="flex items-center gap-6 text-sm">
              <Link
                to="/"
                className="hover:text-indigo-300 transition-colors"
              >
                Home
              </Link>
              <Link
                to="/admin"
                className="text-gray-400 hover:text-indigo-300 transition-colors"
              >
                Admin
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 text-sm py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          GameVault &mdash; Game Hardware Store
        </div>
      </footer>
    </div>
  );
}
