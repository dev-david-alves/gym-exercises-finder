import axios from "axios";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Exercise } from "./types";

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

export function capitalizeFirstLetterForEachWord(text: string): string {
	if (!text) return "";
	return text.replace(/\b\w/g, (char) => char.toUpperCase());
}

export function addElipsisWithLimit(text: string, limit: number) {
	if (!text) return "";
	if (text.length <= limit) return text;
	return text.slice(0, limit) + "...";
}

export async function fetchExerciseDetails(
	id: string,
	setExercise: (exercise: Exercise) => void,
	setSimilarExercisesByBodyPart: (exercises: Exercise[]) => void,
	setSimilarExercisesByEquipment: (exercises: Exercise[]) => void,
	setExerciseImgUrl: (url: string) => void
) {
	const RAPIDAPI_KEY = import.meta.env.VITE_RAPIDAPI_KEY;
	const RAPIDAPI_HOST = import.meta.env.VITE_RAPIDAPI_HOST;

	try {
		const exerciseInfor = await axios.get(`https://${RAPIDAPI_HOST}/exercises/exercise/${id}`, {
			headers: {
				"X-RapidAPI-Key": RAPIDAPI_KEY,
				"X-RapidAPI-Host": RAPIDAPI_HOST,
			},
		});

		const similarExercisesByBodyPart = await axios.get(
			`https://${RAPIDAPI_HOST}/exercises/bodyPart/${exerciseInfor.data.bodyPart}`,
			{
				headers: {
					"X-RapidAPI-Key": RAPIDAPI_KEY,
					"X-RapidAPI-Host": RAPIDAPI_HOST,
				},
			}
		);

		const similarExercisesByEquipment = await axios.get(
			`https://${RAPIDAPI_HOST}/exercises/equipment/${exerciseInfor.data.equipment}`,
			{
				headers: {
					"X-RapidAPI-Key": RAPIDAPI_KEY,
					"X-RapidAPI-Host": RAPIDAPI_HOST,
				},
			}
		);

		setExercise(exerciseInfor.data as Exercise);
		setSimilarExercisesByBodyPart(similarExercisesByBodyPart.data as Exercise[]);
		setSimilarExercisesByEquipment(similarExercisesByEquipment.data as Exercise[]);
	} catch (error) {
		console.error("Error fetching exercise details:", error);
		return false;
	}

	try {
		const imageResponse = await axios.get(`https://${RAPIDAPI_HOST}/image`, {
			headers: {
				"X-RapidAPI-Key": RAPIDAPI_KEY,
				"X-RapidAPI-Host": RAPIDAPI_HOST,
			},
			params: {
				resolution: "720",
				exerciseId: id,
			},
			responseType: "blob", // Important: Tell axios to handle as blob
		});

		// Create a blob URL from the response
		const blobUrl = URL.createObjectURL(imageResponse.data);
		setExerciseImgUrl(blobUrl);
	} catch (error) {
		console.error("Error fetching exercise image:", error);
		return false;
	}

	return true;
}
