import {
	Pagination,
	PaginationContent,
	PaginationEllipsis,
	PaginationItem,
	PaginationLink,
	PaginationNext,
	PaginationPrevious,
} from "@/components/Pagination";
import { useEffect, useState } from "react";

const PaginatedList = ({
	items,
	itemsPerPage,
	currentPage,
	setCurrentPage,
}: {
	items: any[];
	itemsPerPage: number;
	currentPage: number;
	setCurrentPage: React.Dispatch<React.SetStateAction<number>>;
}) => {
	const totalPages = Math.ceil(items.length / itemsPerPage);
	const [visiblePages, setVisiblePages] = useState<number[]>([]);

	// Create a list with three pages to show dots on the sides
	useEffect(() => {
		const visiblePages = [];
		const startPage =
			currentPage === totalPages - 1
				? Math.max(0, totalPages - 3)
				: Math.max(0, currentPage - 1);
		const endPage = Math.min(
			currentPage === 0 ? Math.min(2, totalPages) : Math.min(totalPages - 1, currentPage + 1),
			totalPages - 1
		);
		for (let i = startPage; i <= endPage; i++) {
			visiblePages.push(i);
		}

		setVisiblePages(visiblePages);
	}, [currentPage, totalPages]);

	if (totalPages <= 1) return null;

	return (
		<Pagination>
			{currentPage === 0 ? null : (
				<PaginationPrevious
					onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 0))}
				/>
			)}
			{visiblePages[0] > 0 && totalPages > 3 && <PaginationEllipsis />}
			<PaginationContent>
				{visiblePages.map((page) => (
					<PaginationItem key={page} onClick={() => setCurrentPage(page)}>
						<PaginationLink isActive={page === currentPage}>{page + 1}</PaginationLink>
					</PaginationItem>
				))}
			</PaginationContent>
			{visiblePages[visiblePages.length - 1] < totalPages - 1 && totalPages > 3 && (
				<PaginationEllipsis />
			)}
			{currentPage === totalPages - 1 || totalPages === 0 ? null : (
				<PaginationNext
					onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages - 1))}
				/>
			)}
		</Pagination>
	);
};

export default PaginatedList;
