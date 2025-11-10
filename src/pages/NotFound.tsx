import { Button } from "@/components/Button";
import { Link } from "react-router";

const NotFound = () => {
	return (
		<main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-linear-to-br from-slate-900 via-slate-800 to-slate-900 p-6 text-white">
			<div className="flex flex-col items-center gap-2">
				<h1 className="text-center text-4xl font-black">404 - Page Not Found</h1>
				<h2 className="text-lg text-slate-300">
					The page you are looking for does not exist.
				</h2>
			</div>

			<Button variant="outline" className="cursor-pointer bg-transparent" asChild>
				<Link to="/">Go Back Home</Link>
			</Button>
		</main>
	);
};

export default NotFound;
