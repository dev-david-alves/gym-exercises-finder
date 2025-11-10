import { Outlet } from "react-router";

const Layout = () => {
	return (
		<div className="flex min-h-dvh flex-col items-center justify-between bg-linear-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
			<Outlet />
			{/* Footer */}
			<footer className="flex w-full flex-col items-center justify-between gap-4 border-t border-white/20 px-10 py-4 shadow-sm">
				<span className="text-xs text-white sm:text-sm">
					Created by{" "}
					<a
						href="https://www.linkedin.com/in/dev-david-alves/"
						target="_blank"
						className="hover:text-primary-hover cursor-pointer underline transition-colors"
					>
						David Alves
					</a>
				</span>
			</footer>
		</div>
	);
};

export default Layout;
