import { Input } from "@/components/Input";
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectLabel,
	SelectTrigger,
	SelectValue,
} from "@/components/Select";
import { Search, Filter, Dumbbell, Target, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import PaginatedList from "@/components/PaginatedList";
import axios from "axios";
import { capitalizeFirstLetterForEachWord } from "@/lib/utils";
import ExerciseCard from "@/components/ExerciseCard";
import { type Exercise } from "@/lib/types";

const Home = ({ itemsPerPage = 9 }: { itemsPerPage?: number }) => {
	// Filters and Search
	const [searchTerm, setSearchTerm] = useState("");
	const [selectedMuscle, setSelectedMuscle] = useState("all");
	const [selectedEquipment, setSelectedEquipment] = useState("all");
	const [selectedDifficulty, setSelectedDifficulty] = useState("all");
	// Pagination
	const [currentPage, setCurrentPage] = useState(0);
	const startIndex = currentPage * itemsPerPage;
	const endIndex = startIndex + itemsPerPage;
	// Fetch Definitions
	const RAPIDAPI_KEY = import.meta.env.VITE_RAPIDAPI_KEY;
	const RAPIDAPI_HOST = import.meta.env.VITE_RAPIDAPI_HOST;

	const [exercises, setExercises] = useState<Exercise[]>([]);

	const [muscles, setMuscles] = useState<string[]>([]);
	const [equipment, setEquipment] = useState<string[]>([]);
	const difficulties = ["all", "beginner", "intermediate", "advanced"];

	const filteredExercises = useMemo(() => {
		return exercises.filter((exercise) => {
			const matchesSearch =
				exercise.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
				exercise.description.toLowerCase().includes(searchTerm.toLowerCase());
			const matchesMuscle =
				selectedMuscle === "all" ||
				exercise.bodyPart.toLowerCase() === selectedMuscle.toLowerCase();
			const matchesEquipment =
				selectedEquipment === "all" ||
				exercise.equipment.toLowerCase() === selectedEquipment.toLowerCase();
			const matchesDifficulty =
				selectedDifficulty === "all" ||
				exercise.difficulty.toLowerCase() === selectedDifficulty.toLowerCase();

			return matchesSearch && matchesMuscle && matchesEquipment && matchesDifficulty;
		});
	}, [searchTerm, selectedMuscle, selectedEquipment, selectedDifficulty, exercises]);

	useEffect(() => {
		// Fetch muscle groups and equipment from rapidapi.com
		const fetchFilters = async () => {
			try {
				const exercisesResponse = await axios.get(`https://${RAPIDAPI_HOST}/exercises`, {
					headers: {
						"X-RapidAPI-Key": RAPIDAPI_KEY,
						"X-RapidAPI-Host": RAPIDAPI_HOST,
					},
				});

				setExercises(exercisesResponse.data as Exercise[]);

				const muscleResponse = await axios.get(
					`https://${RAPIDAPI_HOST}/exercises/bodyPartList`,
					{
						headers: {
							"X-RapidAPI-Key": RAPIDAPI_KEY,
							"X-RapidAPI-Host": RAPIDAPI_HOST,
						},
					}
				);

				setMuscles([
					"all",
					...(muscleResponse.data as string[]).map((muscle) =>
						capitalizeFirstLetterForEachWord(muscle)
					),
				]);

				const equipmentResponse = await axios.get(
					`https://${RAPIDAPI_HOST}/exercises/equipmentList`,
					{
						headers: {
							"X-RapidAPI-Key": RAPIDAPI_KEY,
							"X-RapidAPI-Host": RAPIDAPI_HOST,
						},
					}
				);

				setEquipment([
					"all",
					...(equipmentResponse.data as string[]).map((equip) =>
						capitalizeFirstLetterForEachWord(equip)
					),
				]);
			} catch (error) {
				alert("Error fetching filter data from API");
				console.error("Error fetching filter data:", error);
			}
		};

		fetchFilters();
	}, []);

	useEffect(() => {
		setCurrentPage(0);
	}, [searchTerm, selectedMuscle, selectedEquipment, selectedDifficulty]);

	return (
		<main className="flex w-full flex-col items-center gap-6 p-6">
			<div className="flex flex-col items-center gap-2">
				<h1 className="text-center text-4xl font-black">
					<Dumbbell className="inline size-10 rotate-90 text-blue-400" /> Exercise Finder
				</h1>
				<h2 className="text-lg text-slate-300">
					Search and filter through gym exercises to build your workout
				</h2>
			</div>
			<section className="w-full">
				<div className="relative w-full">
					<Search className="absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 transform text-slate-400" />
					<Input
						type="text"
						placeholder="Search for exercises..."
						value={searchTerm}
						onChange={(e) => setSearchTerm(e.target.value)}
						className="w-full rounded-lg border border-slate-700 bg-slate-800 py-6 pr-4 pl-12 text-white placeholder:text-slate-300 focus-visible:border-transparent focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none"
					/>
				</div>
				<div className="mt-4 grid w-full grid-cols-1 items-center justify-center gap-2 md:grid-cols-2 lg:grid-cols-3">
					<div className="w-full">
						<label
							className="mb-2 block w-fit text-end text-sm font-medium text-slate-300"
							htmlFor="muscleGroup"
						>
							<Target className="mr-1 inline size-4" /> Muscle Group
						</label>
						<Select
							defaultValue="all"
							value={selectedMuscle}
							onValueChange={(value) => setSelectedMuscle(value)}
						>
							<SelectTrigger
								id="muscleGroup"
								className="w-full cursor-pointer rounded-lg border border-slate-700 bg-slate-800 px-4 py-6 text-white focus-visible:border-transparent focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none"
							>
								<SelectValue placeholder="Select a muscle group" />
							</SelectTrigger>
							<SelectContent className="bg-slate-800 text-white">
								<SelectGroup>
									<SelectLabel className="text-slate-300">
										Muscle Groups
									</SelectLabel>
									{muscles.map((muscle) => (
										<SelectItem
											key={muscle}
											value={muscle}
											className="cursor-pointer hover:bg-slate-900"
										>
											{muscle === "all" ? "All Muscle Groups" : muscle}
										</SelectItem>
									))}
								</SelectGroup>
							</SelectContent>
						</Select>
					</div>

					<div className="w-full">
						<label
							className="mb-2 block w-fit text-end text-sm font-medium text-slate-300"
							htmlFor="equipment"
						>
							<Dumbbell className="mr-1 inline size-4" /> Equipment
						</label>
						<Select
							defaultValue="all"
							value={selectedEquipment}
							onValueChange={(value) => setSelectedEquipment(value)}
						>
							<SelectTrigger
								id="equipment"
								className="w-full cursor-pointer rounded-lg border border-slate-700 bg-slate-800 px-4 py-6 text-white focus-visible:border-transparent focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none"
							>
								<SelectValue placeholder="Select equipment" />
							</SelectTrigger>
							<SelectContent className="bg-slate-800 text-white">
								<SelectGroup>
									<SelectLabel className="text-slate-300">Equipment</SelectLabel>
									{equipment.map((equip) => (
										<SelectItem
											key={equip}
											value={equip}
											className="cursor-pointer hover:bg-slate-900"
										>
											{equip === "all" ? "All Equipment" : equip}
										</SelectItem>
									))}
								</SelectGroup>
							</SelectContent>
						</Select>
					</div>

					<div className="w-full">
						<label
							className="mb-2 block w-fit text-end text-sm font-medium text-slate-300"
							htmlFor="difficulty"
						>
							<Users className="mr-1 inline size-4" /> Difficulty
						</label>
						<Select
							defaultValue="all"
							value={selectedDifficulty}
							onValueChange={(value) => setSelectedDifficulty(value)}
						>
							<SelectTrigger
								id="difficulty"
								className="w-full cursor-pointer rounded-lg border border-slate-700 bg-slate-800 px-4 py-6 text-white focus-visible:border-transparent focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none"
							>
								<SelectValue placeholder="Select a difficulty level" />
							</SelectTrigger>
							<SelectContent className="bg-slate-800 text-white">
								<SelectGroup>
									<SelectLabel className="text-slate-300">Difficulty</SelectLabel>
									{difficulties.map((level) => (
										<SelectItem
											key={level}
											value={level}
											className="cursor-pointer hover:bg-slate-900"
										>
											{level === "all"
												? "All Levels"
												: capitalizeFirstLetterForEachWord(level)}
										</SelectItem>
									))}
								</SelectGroup>
							</SelectContent>
						</Select>
					</div>
				</div>
			</section>

			<section className="flex w-full flex-col items-center gap-4">
				{/* Results Count */}
				<div>
					<p className="text-slate-400">
						Found{" "}
						<span className="font-semibold text-white">{filteredExercises.length}</span>{" "}
						exercise{filteredExercises.length !== 1 ? "s" : ""}
					</p>
				</div>

				{/* Exercise Cards */}
				<div className="grid h-fit w-full grid-cols-1 items-center justify-center gap-6 md:grid-cols-2 lg:grid-cols-3">
					{filteredExercises.slice(startIndex, endIndex).map((exercise) => (
						<ExerciseCard key={exercise.id} exercise={exercise} />
					))}
				</div>

				{/* No Results */}
				{filteredExercises.length === 0 && (
					<div className="py-16 text-center">
						<Filter className="mx-auto mb-4 h-16 w-16 text-slate-600" />
						<h3 className="mb-2 text-xl font-semibold text-slate-400">
							No exercises found
						</h3>
						<p className="text-slate-500">Try adjusting your filters or search term</p>
					</div>
				)}
			</section>

			<PaginatedList
				items={filteredExercises}
				itemsPerPage={itemsPerPage}
				currentPage={currentPage}
				setCurrentPage={setCurrentPage}
			/>
		</main>
	);
};

export default Home;
