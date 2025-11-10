import { Item, ItemActions, ItemContent, ItemTitle } from "@/components/Item";
import { Button } from "@/components/Button";
import { Badge } from "@/components/Badge";
import { cn, addElipsisWithLimit, capitalizeFirstLetterForEachWord } from "@/lib/utils";
import { type Exercise } from "@/lib/types";
import { Dumbbell, BicepsFlexed } from "lucide-react";
import { Link } from "react-router";

const ExerciseCard = ({ exercise }: { exercise: Exercise }) => {
	return (
		<Item
			key={exercise.id}
			className="flex h-full w-full flex-col items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 p-6 transition-all duration-300 hover:border-blue-500 hover:shadow-lg hover:shadow-blue-500/20"
		>
			<ItemContent className="w-full">
				<div className="mb-3 flex items-center justify-between gap-2">
					<ItemTitle className="text-xl font-bold text-white">
						{capitalizeFirstLetterForEachWord(exercise.name)}
					</ItemTitle>
					<Badge
						className={cn(
							"text-white",
							exercise.difficulty.toLowerCase() === "beginner" && "bg-green-600",
							exercise.difficulty.toLowerCase() === "intermediate" && "bg-blue-600",
							exercise.difficulty.toLowerCase() === "advanced" && "bg-red-600"
						)}
					>
						{capitalizeFirstLetterForEachWord(exercise.difficulty)}
					</Badge>
				</div>

				<p className="mb-4 text-sm text-slate-300">
					{addElipsisWithLimit(exercise.description, 100)}
				</p>

				<div className="flex items-center gap-4 text-sm">
					<div className="flex items-center gap-2">
						<BicepsFlexed className="h-4 w-4 text-blue-400" />
						<span className="text-slate-300">
							{capitalizeFirstLetterForEachWord(exercise.bodyPart)}
						</span>
					</div>
					<div className="flex items-center gap-2">
						<Dumbbell className="h-4 w-4 text-blue-400" />
						<span className="text-slate-300">
							{capitalizeFirstLetterForEachWord(exercise.equipment)}
						</span>
					</div>
				</div>
			</ItemContent>
			<ItemActions className="flex w-full items-center justify-center">
				<Button
					variant="outline"
					className="mt-4 w-1/2 cursor-pointer bg-transparent transition-colors duration-200 hover:border-blue-500 hover:bg-blue-500 hover:text-white hover:shadow-lg hover:shadow-blue-500/20"
					data-testid="see-details-button"
					asChild
				>
					<Link to={`/exercise/${exercise.id}`}>See Details</Link>
				</Button>
			</ItemActions>
		</Item>
	);
};

export default ExerciseCard;
