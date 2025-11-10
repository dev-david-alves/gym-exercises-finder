import Home from "@/pages/Home";
import { Route, Routes } from "react-router";
import ExerciseDetails from "./pages/ExerciseDetails";
import NotFound from "./pages/NotFound";
import Layout from "./pages/Layout";

function App() {
	return (
		<>
			<Routes>
				<Route element={<Layout />}>
					<Route index element={<Home />} />
					<Route path="/exercise/:id" element={<ExerciseDetails />} />
				</Route>
				<Route path="*" element={<NotFound />} /> {/* Catch all route */}
			</Routes>
		</>
	);
}

export default App;
