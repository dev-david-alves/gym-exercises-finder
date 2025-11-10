import { MemoryRouter, Route, Routes } from "react-router";
import { render, screen, waitFor } from "@testing-library/react";
import { vi } from "vitest";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import Home from "@/pages/Home";
import ExerciseDetails from "@/pages/ExerciseDetails";

vi.mock("axios");
const RAPIDAPI_KEY = import.meta.env.VITE_RAPIDAPI_KEY;
const RAPIDAPI_HOST = import.meta.env.VITE_RAPIDAPI_HOST;

const sampleExercises = [
	{
		id: "1",
		name: "Push Up",
		bodyPart: "chest",
		equipment: "body weight",
		difficulty: "beginner",
		description: "A basic exercise 01.",
	},
	{
		id: "2",
		name: "Dumbbell Curl",
		bodyPart: "arms",
		equipment: "dumbbell",
		difficulty: "intermediate",
		// Lorem ipsum description with 100+ characters (to test truncation)
		description:
			"Lorem ipsum, dolor sit amet consectetur adipisicing elit. Hic a maiores deleniti porro. Voluptate molestias accusantium debitis, corrupti, aliquam nesciunt eligendi repellat quasi animi mollitia hic. Maxime a vel esse.",
	},
	{
		id: "3",
		name: "Squat",
		bodyPart: "legs",
		equipment: "body weight",
		difficulty: "beginner",
		description: "A basic exercise 02.",
	},
	{
		id: "4",
		name: "Bench Press",
		bodyPart: "chest",
		equipment: "barbell",
		difficulty: "advanced",
		description: "An advanced exercise 01.",
	},
	{
		id: "5",
		name: "Glute Bridge",
		bodyPart: "legs",
		equipment: "body weight",
		difficulty: "beginner",
		description: "A basic exercise 3.",
	},
];

const sampleMuscles = ["all", "chest", "arms", "legs", "glutes"];
const sampleEquipment = ["all", "body weight", "dumbbell", "barbell"];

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

describe("Home Page", () => {
	beforeEach(() => {
		vi.clearAllMocks();

		vi.mocked(axios.get).mockImplementation((url: string) => {
			switch (url) {
				case `https://${RAPIDAPI_HOST}/exercises`:
					return Promise.resolve({ data: sampleExercises });
				case `https://${RAPIDAPI_HOST}/exercises/bodyPartList`:
					return Promise.resolve({ data: sampleMuscles });
				case `https://${RAPIDAPI_HOST}/exercises/equipmentList`:
					return Promise.resolve({ data: sampleEquipment });
				default:
					return Promise.resolve({ data: [] });
			}
		});

		render(
			<MemoryRouter initialEntries={["/"]}>
				<Routes>
					<Route path="/" element={<Home />} />
					<Route path="/exercise/:id" element={<ExerciseDetails />} />
				</Routes>
			</MemoryRouter>
		);
	});

	it("renders the home page and fetches initial data", async () => {
		// Wait for heading and content
		expect(screen.getByRole("heading", { name: /exercise finder/i })).toBeInTheDocument();
		expect(screen.getByRole("heading", { name: /search and filter/i })).toBeInTheDocument();

		// Search input visible
		expect(screen.getByPlaceholderText(/search for exercises/i)).toBeInTheDocument();

		// ShadCN select buttons appear
		expect(screen.getByRole("combobox", { name: /muscle group/i })).toBeInTheDocument();
		expect(screen.getByRole("combobox", { name: /equipment/i })).toBeInTheDocument();
		expect(screen.getByRole("combobox", { name: /difficulty/i })).toBeInTheDocument();

		// Renders the description of each exercise card with a max of 100 characters
		for (const exercise of sampleExercises) {
			const expectedDescription =
				exercise.description.slice(0, 100) +
				(exercise.description.length > 100 ? "..." : "");
			expect(
				await screen.findByText(new RegExp(expectedDescription, "i"))
			).toBeInTheDocument();
		}

		// Expected all exercises rendered
		for (const exercise of sampleExercises) {
			expect(await screen.findByText(new RegExp(exercise.name, "i"))).toBeInTheDocument();
		}

		// API called with correct endpoints
		await waitFor(() => {
			expect(axios.get).toHaveBeenCalledWith(`https://${RAPIDAPI_HOST}/exercises`, {
				headers: {
					"X-RapidAPI-Host": RAPIDAPI_HOST,
					"X-RapidAPI-Key": RAPIDAPI_KEY,
				},
			});
			expect(axios.get).toHaveBeenCalledWith(
				`https://${RAPIDAPI_HOST}/exercises/bodyPartList`,
				{
					headers: {
						"X-RapidAPI-Host": RAPIDAPI_HOST,
						"X-RapidAPI-Key": RAPIDAPI_KEY,
					},
				}
			);
			expect(axios.get).toHaveBeenCalledWith(
				`https://${RAPIDAPI_HOST}/exercises/equipmentList`,
				{
					headers: {
						"X-RapidAPI-Host": RAPIDAPI_HOST,
						"X-RapidAPI-Key": RAPIDAPI_KEY,
					},
				}
			);
		});
	});

	it("searches exercises by name", async () => {
		const user = userEvent.setup();
		const searchInput = screen.getByPlaceholderText(/search for exercises/i);

		await user.type(searchInput, "Push Up");

		expect(await screen.findAllByText(/Push Up/i)).toHaveLength(1);
		expect(screen.queryByText(/Dumbbell Curl/i)).not.toBeInTheDocument();
		expect(screen.queryByText(/Squat/i)).not.toBeInTheDocument();
		expect(screen.queryByText(/Bench Press/i)).not.toBeInTheDocument();
		expect(screen.queryByText(/Glute Bridge/i)).not.toBeInTheDocument();
	});

	it("filters exercises by muscle group", async () => {
		const user = userEvent.setup();

		// Find the muscle group select
		const muscleGroupSelect = screen.getByRole("combobox", { name: /muscle group/i });
		expect(muscleGroupSelect).toBeInTheDocument();

		// Open the select dropdown with enter key (mouse events don't work well in tests for some reason)
		muscleGroupSelect.focus();
		await user.keyboard("{Enter}");

		// Wait for aria-expanded to be true
		await waitFor(() => {
			expect(muscleGroupSelect).toHaveAttribute("aria-expanded", "true");
		});

		// Select the "arms" option
		const armsOption = await screen.findByRole("option", { name: /arms/i });
		expect(armsOption).toBeInTheDocument();
		armsOption.focus();
		await user.keyboard("{Enter}");
		await waitFor(() => {
			expect(muscleGroupSelect).toHaveAttribute("aria-expanded", "false");
		});

		// Verify that only "arms" exercises are displayed
		await waitFor(() => {
			expect(screen.queryAllByText(/Dumbbell Curl/i)).toHaveLength(1);
			expect(screen.queryByText(/Push Up/i)).not.toBeInTheDocument();
			expect(screen.queryByText(/Squat/i)).not.toBeInTheDocument();
			expect(screen.queryByText(/Bench Press/i)).not.toBeInTheDocument();
			expect(screen.queryByText(/Glute Bridge/i)).not.toBeInTheDocument();
		});
	});

	it("filters exercises by equipment", async () => {
		const user = userEvent.setup();

		// Find the equipment select
		const equipmentSelect = screen.getByRole("combobox", { name: /equipment/i });
		expect(equipmentSelect).toBeInTheDocument();

		// Open the select dropdown with enter key
		equipmentSelect.focus();
		await user.keyboard("{Enter}");

		// Wait for aria-expanded to be true
		await waitFor(() => {
			expect(equipmentSelect).toHaveAttribute("aria-expanded", "true");
		});

		// Select the "dumbbell" option
		const dumbbellOption = await screen.findByRole("option", { name: /dumbbell/i });
		expect(dumbbellOption).toBeInTheDocument();
		dumbbellOption.focus();
		await user.keyboard("{Enter}");
		await waitFor(() => {
			expect(equipmentSelect).toHaveAttribute("aria-expanded", "false");
		});

		// Verify that only "dumbbell" exercises are displayed
		await waitFor(() => {
			expect(screen.queryAllByText(/Dumbbell Curl/i)).toHaveLength(1);
			expect(screen.queryByText(/Push Up/i)).not.toBeInTheDocument();
			expect(screen.queryByText(/Squat/i)).not.toBeInTheDocument();
			expect(screen.queryByText(/Bench Press/i)).not.toBeInTheDocument();
			expect(screen.queryByText(/Glute Bridge/i)).not.toBeInTheDocument();
		});
	});

	it("filters by difficulty level", async () => {
		const user = userEvent.setup();

		// Find the difficulty select
		const difficultySelect = screen.getByRole("combobox", { name: /difficulty/i });
		expect(difficultySelect).toBeInTheDocument();

		// Open the select dropdown with enter key
		difficultySelect.focus();
		await user.keyboard("{Enter}");

		// Wait for aria-expanded to be true
		await waitFor(() => {
			expect(difficultySelect).toHaveAttribute("aria-expanded", "true");
		});

		// Select the "beginner" option
		const beginnerOption = await screen.findByRole("option", { name: /beginner/i });
		expect(beginnerOption).toBeInTheDocument();
		beginnerOption.focus();
		await user.keyboard("{Enter}");
		await waitFor(() => {
			expect(difficultySelect).toHaveAttribute("aria-expanded", "false");
		});

		// Verify that only "beginner" exercises are displayed
		await waitFor(() => {
			expect(screen.queryAllByText(/Push Up/i)).toHaveLength(1);
			expect(screen.queryAllByText(/Squat/i)).toHaveLength(1);
			expect(screen.queryAllByText(/Glute Bridge/i)).toHaveLength(1);
			expect(screen.queryByText(/Dumbbell Curl/i)).not.toBeInTheDocument();
			expect(screen.queryByText(/Bench Press/i)).not.toBeInTheDocument();
		});
	});

	it("filters by multiple criteria", async () => {
		const user = userEvent.setup();

		// Search for "Press"
		const searchInput = screen.getByPlaceholderText(/search for exercises/i);
		await user.type(searchInput, "Press");

		// Select muscle group "chest"
		const muscleGroupSelect = screen.getByRole("combobox", { name: /muscle group/i });
		muscleGroupSelect.focus();
		await user.keyboard("{Enter}");
		const chestOption = await screen.findByRole("option", { name: /chest/i });
		chestOption.focus();
		await user.keyboard("{Enter}");

		// Select equipment "barbell"
		const equipmentSelect = screen.getByRole("combobox", { name: /equipment/i });
		equipmentSelect.focus();
		await user.keyboard("{Enter}");
		const barbellOption = await screen.findByRole("option", { name: /barbell/i });
		barbellOption.focus();
		await user.keyboard("{Enter}");

		// Select difficulty "advanced"
		const difficultySelect = screen.getByRole("combobox", { name: /difficulty/i });
		difficultySelect.focus();
		await user.keyboard("{Enter}");
		const advancedOption = await screen.findByRole("option", { name: /advanced/i });
		advancedOption.focus();
		await user.keyboard("{Enter}");

		// Verify that only "Bench Press" is displayed
		await waitFor(() => {
			expect(screen.queryAllByText(/Bench Press/i)).toHaveLength(1);
			expect(screen.queryByText(/Push Up/i)).not.toBeInTheDocument();
			expect(screen.queryByText(/Dumbbell Curl/i)).not.toBeInTheDocument();
			expect(screen.queryByText(/Squat/i)).not.toBeInTheDocument();
			expect(screen.queryByText(/Glute Bridge/i)).not.toBeInTheDocument();
		});

		// Select a combination that yields no results
		await user.clear(searchInput);
		await user.type(searchInput, "Curl");

		// Verify that no exercises are displayed
		await waitFor(() => {
			expect(screen.queryByText(/Bench Press/i)).not.toBeInTheDocument();
			expect(screen.queryByText(/Push Up/i)).not.toBeInTheDocument();
			expect(screen.queryByText(/Dumbbell Curl/i)).not.toBeInTheDocument();
			expect(screen.queryByText(/Squat/i)).not.toBeInTheDocument();
			expect(screen.queryByText(/Glute Bridge/i)).not.toBeInTheDocument();
			// Check for "no exercises found" message
			expect(screen.getByText(/no exercises found/i)).toBeInTheDocument();
		});
	});

	it("navigates from / to /exercise/${exercise.id} when see details is clicked", async () => {
		// Make sure we're starting on /
		expect(screen.getByRole("heading", { name: /exercise finder/i })).toBeInTheDocument();
		expect(screen.getByRole("heading", { name: /search and filter/i })).toBeInTheDocument();

		// Wait for a button with testid "see-details-button" to appear
		expect(await screen.findAllByTestId("see-details-button")).toHaveLength(
			sampleExercises.length
		);

		// Click the first button that triggers navigation
		const user = userEvent.setup();
		const firstSeeDetailsButton = screen.getAllByTestId("see-details-button")[0];
		firstSeeDetailsButton.focus();
		await user.keyboard("{Enter}");

		// After navigation, the ExerciseDetails page should appear
		waitFor(async () => {
			expect(
				await screen.findByRole("heading", {
					level: 3,
					name: new RegExp(sampleExercises[0].name, "i"),
				})
			).toBeInTheDocument();
			expect(await screen.findByText(/similar exercises targeting the/i)).toBeInTheDocument();
		});
	});
});

describe("Home Page Integration with Pagination", () => {
	beforeEach(() => {
		vi.clearAllMocks();

		vi.mocked(axios.get).mockImplementation((url: string) => {
			switch (url) {
				case `https://${RAPIDAPI_HOST}/exercises`:
					return Promise.resolve({ data: sampleExercises });
				case `https://${RAPIDAPI_HOST}/exercises/bodyPartList`:
					return Promise.resolve({ data: sampleMuscles });
				case `https://${RAPIDAPI_HOST}/exercises/equipmentList`:
					return Promise.resolve({ data: sampleEquipment });
				default:
					return Promise.resolve({ data: [] });
			}
		});

		render(
			<MemoryRouter>
				<Home itemsPerPage={2} />
			</MemoryRouter>
		);
	});

	it("should show paginated exercises initially", async () => {
		const user = userEvent.setup();

		// With 2 items per page, first page should show first 2 exercises
		expect(await screen.findByText(/Push Up/i)).toBeInTheDocument();
		expect(screen.getByText(/Dumbbell Curl/i)).toBeInTheDocument();
		expect(screen.queryByText(/Squat/i)).not.toBeInTheDocument();
		expect(screen.queryByText(/Bench Press/i)).not.toBeInTheDocument();
		expect(screen.queryByText(/Glute Bridge/i)).not.toBeInTheDocument();

		// Should show 1st, 2nd, 3rd page indicators
		expect(screen.getByText(/^1$/i)).toBeInTheDocument();
		expect(screen.getByText(/^2$/i)).toBeInTheDocument();
		expect(screen.getByText(/^3$/i)).toBeInTheDocument();

		// Should show the "Next" button (a span component) and not "Previous" on first page
		const nextButton = screen.queryByText(/Next/i);
		expect(nextButton).toBeInTheDocument();
		const previousButton = screen.queryByText(/Previous/i);
		expect(previousButton).not.toBeInTheDocument();

		// Move to next page
		nextButton!.focus();
		await user.click(nextButton!);

		// Now page 2 should show next 2 exercises
		expect(await screen.findByText(/Squat/i)).toBeInTheDocument();
		expect(screen.getByText(/Bench Press/i)).toBeInTheDocument();
		expect(screen.queryByText(/Push Up/i)).not.toBeInTheDocument();
		expect(screen.queryByText(/Dumbbell Curl/i)).not.toBeInTheDocument();
		expect(screen.queryByText(/Glute Bridge/i)).not.toBeInTheDocument();

		// Should show "Previous" and "Next" buttons on page 2
		const nextButtonPage2 = screen.queryByText(/Next/i);
		expect(nextButtonPage2).toBeInTheDocument();
		const previousButtonPage2 = screen.queryByText(/Previous/i);
		expect(previousButtonPage2).toBeInTheDocument();

		// Move to next page (page 3)
		nextButtonPage2!.focus();
		await user.click(nextButtonPage2!);

		// Now page 3 should show last exercise
		expect(await screen.findByText(/Glute Bridge/i)).toBeInTheDocument();
		expect(screen.queryByText(/Push Up/i)).not.toBeInTheDocument();
		expect(screen.queryByText(/Dumbbell Curl/i)).not.toBeInTheDocument();
		expect(screen.queryByText(/Squat/i)).not.toBeInTheDocument();
		expect(screen.queryByText(/Bench Press/i)).not.toBeInTheDocument();

		// Should show only "Previous" button on last page
		const nextButtonPage3 = screen.queryByText(/Next/i);
		expect(nextButtonPage3).not.toBeInTheDocument();
		const previousButtonPage3 = screen.queryByText(/Previous/i);
		expect(previousButtonPage3).toBeInTheDocument();

		// Move back to previous page (page 2)
		previousButtonPage3!.focus();
		await user.click(previousButtonPage3!);

		// Should be back to page 2 exercises
		expect(await screen.findByText(/Squat/i)).toBeInTheDocument();
		expect(screen.getByText(/Bench Press/i)).toBeInTheDocument();
		expect(screen.queryByText(/Push Up/i)).not.toBeInTheDocument();
		expect(screen.queryByText(/Dumbbell Curl/i)).not.toBeInTheDocument();
		expect(screen.queryByText(/Glute Bridge/i)).not.toBeInTheDocument();
	});

	it("should reset to first page when filters are applied", async () => {
		const user = userEvent.setup();

		// Move to page 2 first
		const nextButton = await screen.findByText(/Next/i);
		nextButton.focus();
		await user.click(nextButton);

		// Verify on page 2
		expect(await screen.findByText(/Squat/i)).toBeInTheDocument();
		expect(screen.getByText(/Bench Press/i)).toBeInTheDocument();
		expect(screen.queryByText(/Push Up/i)).not.toBeInTheDocument();
		expect(screen.queryByText(/Dumbbell Curl/i)).not.toBeInTheDocument();
		expect(screen.queryByText(/Glute Bridge/i)).not.toBeInTheDocument();

		// Now apply a filter that reduces results
		const muscleGroupSelect = screen.getByRole("combobox", { name: /muscle group/i });
		muscleGroupSelect.focus();
		await user.keyboard("{Enter}");
		const chestOption = await screen.findByRole("option", { name: /chest/i });
		chestOption.focus();
		await user.keyboard("{Enter}");

		// Should reset to page 1 showing only chest exercises
		expect(await screen.findByText(/Push Up/i)).toBeInTheDocument();
		expect(screen.getByText(/Bench Press/i)).toBeInTheDocument();
		expect(screen.queryByText(/Dumbbell Curl/i)).not.toBeInTheDocument();
		expect(screen.queryByText(/Squat/i)).not.toBeInTheDocument();
		expect(screen.queryByText(/Glute Bridge/i)).not.toBeInTheDocument();

		// Should not show "Previous" button on page 1
		const previousButton = screen.queryByText(/Previous/i);
		expect(previousButton).not.toBeInTheDocument();
	});
});
