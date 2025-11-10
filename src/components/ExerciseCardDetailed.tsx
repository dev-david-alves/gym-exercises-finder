import { Item, ItemContent, ItemTitle } from "@/components/Item";
import { Badge } from "@/components/Badge";
import { cn, capitalizeFirstLetterForEachWord } from "@/lib/utils";
import { type Exercise } from "@/lib/types";
import { BicepsFlexed, Dumbbell, Target } from "lucide-react";

const ExerciseCardDetailed = ({ exercise, imageUrl }: { exercise: Exercise; imageUrl: string }) => {
	return (
		<Item
			key={exercise.id}
			className="flex h-full w-full flex-col items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 p-6 transition-all duration-300 hover:border-blue-500 hover:shadow-lg hover:shadow-blue-500/20"
		>
			<ItemContent className="w-full">
				<div className="mb-3 flex items-center justify-between gap-2">
					<ItemTitle className="text-xl font-bold text-white">
						<h3>{capitalizeFirstLetterForEachWord(exercise.name)}</h3>
					</ItemTitle>
					<Badge
						className={cn(
							"text-white",
							exercise?.difficulty?.toLowerCase() === "beginner" && "bg-green-600",
							exercise?.difficulty?.toLowerCase() === "intermediate" && "bg-blue-600",
							exercise?.difficulty?.toLowerCase() === "advanced" && "bg-red-600"
						)}
					>
						{capitalizeFirstLetterForEachWord(exercise.difficulty)}
					</Badge>
				</div>

				<div className="flex items-center gap-4 text-sm">
					<div className="flex items-center gap-2">
						<BicepsFlexed className="h-4 w-4 text-blue-400" />
						<span className="text-slate-300">
							{capitalizeFirstLetterForEachWord(exercise.bodyPart)}
						</span>
					</div>
					<div className="flex items-center gap-2">
						<Target className="h-4 w-4 text-blue-400" />
						<span className="text-slate-300">
							{capitalizeFirstLetterForEachWord(exercise.target)}
						</span>
					</div>
					<div className="flex items-center gap-2">
						<Dumbbell className="h-4 w-4 text-blue-400" />
						<span className="text-slate-300">
							{capitalizeFirstLetterForEachWord(exercise.equipment)}
						</span>
					</div>
				</div>

				<div className="mt-4 flex w-full flex-col-reverse gap-6 sm:flex-row">
					{imageUrl && (
						<div className="flex max-h-fit justify-center">
							<img
								src={imageUrl}
								alt="Exercise animation"
								className="h-auto max-w-full rounded-lg"
							/>
						</div>
					)}

					<div className="flex w-full flex-col">
						{exercise.description && (
							<div className="flex w-full flex-col">
								<h3 className="mb-2 text-lg font-semibold text-white">
									Description
								</h3>
								<p className="mb-4 text-sm text-slate-300">
									{exercise.description}
								</p>
							</div>
						)}

						{exercise.instructions && (
							<div className="flex w-full flex-col">
								<h3 className="mb-2 text-lg font-semibold text-white">
									Instructions
								</h3>
								<ul className="list-inside list-disc text-sm text-slate-300">
									{exercise.instructions.map((step, index) => (
										<li key={index} className="mb-2">
											{step}
										</li>
									))}
								</ul>
							</div>
						)}
					</div>
				</div>
			</ItemContent>
		</Item>
	);
};

export default ExerciseCardDetailed;
