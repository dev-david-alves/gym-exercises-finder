import { Button } from "@/components/Button";
import { Link } from "react-router";
import { Dumbbell } from "lucide-react";
import { useParams, useNavigate } from "react-router";
import { useEffect, useState } from "react";
import type { Exercise } from "@/lib/types";
import ExerciseCardDetailed from "@/components/ExerciseCardDetailed";
import {
	Carousel,
	CarouselContent,
	CarouselItem,
	CarouselNext,
	CarouselPrevious,
} from "@/components/Carousel";
import ExerciseCard from "@/components/ExerciseCard";
import { capitalizeFirstLetterForEachWord, fetchExerciseDetails } from "@/lib/utils";
import Loading from "./Loading";

const ExerciseDetails = () => {
	const navigate = useNavigate();
	const { id } = useParams<{ id: string }>();
	const [exercise, setExercise] = useState<Exercise | null>(null);
	const [similarExercisesByBodyPart, setSimilarExercisesByBodyPart] = useState<Exercise[]>([]);
	const [similarExercisesByEquipment, setSimilarExercisesByEquipment] = useState<Exercise[]>([]);
	const [exerciseImgUrl, setExerciseImgUrl] = useState<string>("");

	useEffect(() => {
		if (id) {
			const couldFetch = fetchExerciseDetails(
				id,
				setExercise,
				setSimilarExercisesByBodyPart,
				setSimilarExercisesByEquipment,
				setExerciseImgUrl
			);

			if (!couldFetch) navigate("/not-found");
		} else navigate("/not-found");

		return () => {
			// Cleanup blob URL on unmount
			if (exerciseImgUrl) {
				URL.revokeObjectURL(exerciseImgUrl);
			}
		};
	}, [id]);

	if (!exercise) return <Loading />;

	return (
		<main className="flex w-full flex-col items-center gap-6 p-6">
			<div className="flex w-full flex-wrap items-center justify-between gap-2">
				<h1 className="min-w-fit text-xl font-black sm:text-2xl">
					<Dumbbell className="inline size-6 rotate-90 text-blue-400 sm:size-7" />{" "}
					Exercise Finder
				</h1>
				<Button
					variant="outline"
					className="cursor-pointer bg-transparent"
					asChild
					data-testid="go-back-home-button"
				>
					<Link to="/">Go Back Home</Link>
				</Button>
			</div>

			<ExerciseCardDetailed exercise={exercise} imageUrl={exerciseImgUrl} />

			{similarExercisesByBodyPart.length > 0 && (
				<div className="w-full">
					<h2 className="mb-4 text-2xl font-bold text-white">
						Similar exercises targeting the{" "}
						<span className="text-blue-400">
							{capitalizeFirstLetterForEachWord(exercise.bodyPart)}
						</span>
					</h2>
					<div className="px-0 md:px-16">
						<Carousel
							opts={{
								align: "start",
								loop: true,
							}}
							className="w-full max-w-full"
						>
							<CarouselContent>
								{similarExercisesByBodyPart.map((exercise, index) => (
									<CarouselItem
										key={index}
										className="basis-full sm:basis-1/2 lg:basis-1/3"
									>
										<ExerciseCard exercise={exercise} />
									</CarouselItem>
								))}
							</CarouselContent>
							<CarouselPrevious className="hidden md:flex" />
							<CarouselNext className="hidden md:flex" />
						</Carousel>
					</div>
				</div>
			)}
			{similarExercisesByEquipment.length > 0 && (
				<div className="w-full">
					<h2 className="mb-4 text-2xl font-bold text-white">
						Similar exercises using{" "}
						<span className="text-blue-400">
							{capitalizeFirstLetterForEachWord(exercise.equipment)}
						</span>
					</h2>
					<div className="px-0 md:px-16">
						<Carousel
							opts={{
								align: "start",
								loop: true,
							}}
							className="w-full max-w-full"
						>
							<CarouselContent>
								{similarExercisesByEquipment.map((exercise, index) => (
									<CarouselItem
										key={index}
										className="basis-full sm:basis-1/2 lg:basis-1/3"
									>
										<ExerciseCard exercise={exercise} />
									</CarouselItem>
								))}
							</CarouselContent>
							<CarouselPrevious className="hidden md:flex" />
							<CarouselNext className="hidden md:flex" />
						</Carousel>
					</div>
				</div>
			)}
		</main>
	);
};

export default ExerciseDetails;
