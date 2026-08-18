import { logout } from "@/app/login/actions";

export function AppHeader({ name }: { name: string }) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <p className="text-sm font-semibold text-slate-900">
          CMS Knowledge Center
        </p>
        <div className="flex items-center gap-2 text-sm text-slate-700">
          <span>{name}</span>
          <span aria-hidden="true">|</span>
          <form action={logout}>
            <button
              type="submit"
              className="text-accent hover:underline focus:ring-2 focus:ring-accent/30 focus:outline-none"
            >
              log out
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
