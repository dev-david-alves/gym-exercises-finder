import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { vi } from "vitest";
import { type Exercise } from "@/lib/types";
import { fetchExerciseDetails } from "@/lib/utils";
import axios from "axios";
import Logo from "@/assets/logo.svg";
import Home from "@/pages/Home";
import ExerciseDetails from "@/pages/ExerciseDetails";

vi.mock("axios");
const RAPIDAPI_HOST = import.meta.env.VITE_RAPIDAPI_HOST;

const sampleExercises = [
	{
		id: "1",
		name: "Push Up",
		target: "chest",
		bodyPart: "chest",
		category: "strength",
		equipment: "body weight",
		difficulty: "beginner",
		description:
			"Lorem ipsum, dolor sit amet consectetur adipisicing elit. Sed quaerat ut quasi labore recusandae repudiandae excepturi ratione esse expedita necessitatibus, hic debitis, voluptatibus obcaecati earum explicabo porro. Ducimus, provident odit.",
		instructions: [
			"Start in a plank position with your hands shoulder-width apart.",
			"Lower your body until your chest nearly touches the floor.",
			"Push yourself back up to the starting position.",
		],
		secondaryMuscles: ["triceps", "shoulders"],
	},
	{
		id: "2",
		name: "Dumbbell Curl",
		target: "biceps",
		bodyPart: "arms",
		category: "strength",
		equipment: "dumbbell",
		difficulty: "intermediate",
		description:
			"Lorem ipsum, dolor sit amet consectetur adipisicing elit. Hic a maiores deleniti porro. Voluptate molestias accusantium debitis, corrupti, aliquam nesciunt eligendi repellat quasi animi mollitia hic. Maxime a vel esse.",
		instructions: [
			"Stand with a dumbbell in each hand at arm's length.",
			"Keep your elbows close to your torso and rotate the palms of your hands until they are facing forward.",
			"Now, keeping the upper arms stationary, exhale and curl the weights while contracting your biceps.",
		],
		secondaryMuscles: ["forearms"],
	},
	{
		id: "3",
		name: "Squat",
		target: "quadriceps",
		bodyPart: "legs",
		category: "strength",
		equipment: "body weight",
		difficulty: "beginner",
		description:
			"Lorem ipsum dolor sit amet, consectetur adipiscing elit. Quisque nisl eros, pulvinar facilisis justo mollis, auctor consequat urna.",
		instructions: [
			"Stand with your feet shoulder-width apart.",
			"Lower your body as if you were sitting back into a chair.",
			"Keep your chest up and knees over your toes.",
			"Push through your heels to return to the starting position.",
		],
		secondaryMuscles: ["glutes", "hamstrings"],
	},
	{
		id: "4",
		name: "Lunges",
		target: "glutes",
		bodyPart: "legs",
		category: "strength",
		equipment: "body weight",
		difficulty: "beginner",
		description:
			"Lorem ipsum dolor sit amet, consectetur adipiscing elit. Quisque nisl eros, pulvinar facilisis justo mollis, auctor consequat urna.",
		instructions: [
			"Stand with your feet shoulder-width apart.",
			"Lower your body as if you were sitting back into a chair.",
			"Keep your chest up and knees over your toes.",
			"Push through your heels to return to the starting position.",
		],
		secondaryMuscles: ["glutes", "hamstrings"],
	},
];

// Mock PointerEvent for tests with ShadCN UI components
export class MockPointerEvent extends Event {
	button: number | undefined;
	ctrlKey: boolean | undefined;
	pointerType: string | undefined;

	constructor(type: string, props: PointerEventInit | undefined) {
		super(type, props);

		if (props) {
			if (props.button != null) {
				this.button = props.button;
			}
			if (props.ctrlKey != null) {
				this.ctrlKey = props.ctrlKey;
			}
			if (props.pointerType != null) {
				this.pointerType = props.pointerType;
			}
		}
	}
}

window.PointerEvent = MockPointerEvent as any;

window.HTMLElement.prototype.scrollIntoView = vi.fn();
window.HTMLElement.prototype.hasPointerCapture = vi.fn();
window.HTMLElement.prototype.releasePointerCapture = vi.fn();

// Mock shadcn Carousel components
vi.mock("@/components/Carousel", () => ({
	Carousel: ({ children, ...props }: any) => (
		<div data-testid="carousel" {...props}>
			{children}
		</div>
	),
	CarouselContent: ({ children, ...props }: any) => (
		<div data-testid="carousel-content" {...props}>
			{children}
		</div>
	),
	CarouselItem: ({ children, ...props }: any) => (
		<div data-testid="carousel-item" {...props}>
			{children}
		</div>
	),
	CarouselNext: (props: any) => (
		<button data-testid="carousel-next" {...props}>
			Next
		</button>
	),
	CarouselPrevious: (props: any) => (
		<button data-testid="carousel-previous" {...props}>
			Previous
		</button>
	),
}));

// Mock utility functions
vi.mock("@/lib/utils", () => ({
	capitalizeFirstLetterForEachWord: vi.fn((text: string) => text),
	cn: vi.fn((...inputs: any[]) => inputs.join(" ")),
	addElipsisWithLimit: vi.fn((text: string, limit: number) => text),
	fetchExerciseDetails: vi.fn(),
}));

describe("Exercise Details Page", () => {
	beforeEach(() => {
		vi.clearAllMocks();

		vi.mocked(axios.get).mockImplementation((url: string) => {
			switch (url) {
				case `https://${RAPIDAPI_HOST}/exercise/1`:
					return Promise.resolve({ data: sampleExercises[0] });
				case `https://${RAPIDAPI_HOST}/image`:
					return Promise.resolve({ data: Logo });
				default:
					return Promise.resolve({ data: null });
			}
		});

		vi.mocked(fetchExerciseDetails).mockImplementation(
			async (
				id: string,
				setExercise: (exercise: Exercise) => void,
				setSimilarExercisesByBodyPart: (exercises: Exercise[]) => void,
				setSimilarExercisesByEquipment: (exercises: Exercise[]) => void,
				setExerciseImgUrl: (url: string) => void
			) => {
				setExercise(sampleExercises[0]);
				setSimilarExercisesByBodyPart(
					sampleExercises.filter(
						(ex) =>
							ex.bodyPart === sampleExercises[0].bodyPart &&
							ex.id !== sampleExercises[0].id
					)
				);
				setSimilarExercisesByEquipment(
					sampleExercises.filter(
						(ex) =>
							ex.equipment === sampleExercises[0].equipment &&
							ex.id !== sampleExercises[0].id
					)
				);
				setExerciseImgUrl(Logo);
				return true;
			}
		);

		render(
			<MemoryRouter initialEntries={["/exercise/1"]}>
				<Routes>
					<Route path="/" element={<Home />} />
					<Route path="/exercise/:id" element={<ExerciseDetails />} />
				</Routes>
			</MemoryRouter>
		);
	});

	it("renders the exercise details page and fetches initial data", async () => {
		// Wait for heading and content
		await waitFor(() => {
			expect(screen.getByRole("heading", { name: /exercise finder/i })).toBeInTheDocument();
			expect(screen.getByTestId("go-back-home-button")).toBeInTheDocument();
		});

		// Render exercise details (name, body part, target, equipment, description, instructions and image)
		expect(
			await screen.findByRole("heading", {
				level: 3,
				name: new RegExp(sampleExercises[0].name, "i"),
			})
		).toBeInTheDocument();
		expect(screen.getAllByText(new RegExp(sampleExercises[0].bodyPart, "i"))).toHaveLength(3); // Card + Details
		expect(screen.getAllByText(new RegExp(sampleExercises[0].target, "i"))).toHaveLength(3); // Card + Details
		expect(screen.getAllByText(new RegExp(sampleExercises[0].equipment, "i"))).toHaveLength(4); // Card + Details + Similar Exercises section
		expect(
			screen.getByText(new RegExp(sampleExercises[0].description, "i"))
		).toBeInTheDocument();

		for (const instruction of sampleExercises[0].instructions) {
			expect(screen.getByText(new RegExp(instruction, "i"))).toBeInTheDocument();
		}
		expect(screen.getByAltText(/exercise animation/i)).toBeInTheDocument();

		// Similar exercises by body part should not be rendered (no similar exercises with same body part)
		expect(
			screen.queryByRole("heading", {
				level: 2,
				name: new RegExp(
					`similar exercises targeting the ${sampleExercises[0].bodyPart}`,
					"i"
				),
			})
		).not.toBeInTheDocument();

		// Similar exercises by equipment should be rendered
		expect(
			screen.getByRole("heading", {
				level: 2,
				name: new RegExp(`similar exercises using ${sampleExercises[0].equipment}`, "i"),
			})
		).toBeInTheDocument();
		expect(screen.getByTestId("carousel")).toBeInTheDocument();
		expect(screen.getByTestId("carousel-content")).toBeInTheDocument();
		expect(screen.getAllByTestId("carousel-item").length).toEqual(2);
	});
});
