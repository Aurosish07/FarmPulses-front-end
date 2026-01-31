import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";

interface PaginationProps {
    currentPage: number;
    totalPages: number;
    totalCount: number;
    pageSize: number;
    onPageChange: (page: number) => void;
    itemName?: string; // e.g., "users", "farms", "tasks"
}

const Pagination = ({
    currentPage,
    totalPages,
    totalCount,
    pageSize,
    onPageChange,
    itemName = "results"
}: PaginationProps) => {
    const handleFirstPage = () => {
        onPageChange(1);
    };

    const handleLastPage = () => {
        onPageChange(totalPages);
    };

    const handlePreviousPage = () => {
        if (currentPage > 1) {
            onPageChange(currentPage - 1);
        }
    };

    const handleNextPage = () => {
        if (currentPage < totalPages) {
            onPageChange(currentPage + 1);
        }
    };

    // Calculate display range
    const startItem = totalCount === 0 ? 0 : (currentPage - 1) * pageSize + 1;
    const endItem = Math.min(currentPage * pageSize, totalCount);

    // Don't render if there's no data
    if (totalCount === 0) {
        return null;
    }

    return (
        <div className="flex items-center justify-between px-2 py-4">
            {/* Left: Results Summary */}
            <div className="text-sm text-muted-foreground text-gray-500">
                Showing <span className="font-medium">{startItem}</span> to{" "}
                <span className="font-medium">{endItem}</span> of{" "}
                <span className="font-medium">{totalCount}</span> {itemName}
            </div>

            {/* Right: Page info and Navigation */}
            <div className="flex items-center space-x-6">
                <div className="text-sm font-medium">
                    Page {currentPage} of {totalPages}
                </div>

                <div className="flex items-center space-x-2">
                    {/* First Page Button */}
                    <button
                        onClick={handleFirstPage}
                        disabled={currentPage === 1}
                        className="text-gray-500 inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-gray-400 border-input bg-background hover:bg-accent hover:text-accent-foreground h-8 w-8"
                        title="First page"
                    >
                        <ChevronsLeft className="h-4 w-4" />
                    </button>

                    {/* Previous Page Button */}
                    <button
                        onClick={handlePreviousPage}
                        disabled={currentPage === 1}
                        className="text-gray-500 inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-gray-400 border-input bg-background hover:bg-accent hover:text-accent-foreground h-8 w-8"
                        title="Previous page"
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </button>

                    {/* Next Page Button */}
                    <button
                        onClick={handleNextPage}
                        disabled={currentPage === totalPages}
                        className="text-gray-500 inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-gray-400 border-input bg-background hover:bg-accent hover:text-accent-foreground h-8 w-8"
                        title="Next page"
                    >
                        <ChevronRight className="h-4 w-4" />
                    </button>

                    {/* Last Page Button */}
                    <button
                        onClick={handleLastPage}
                        disabled={currentPage === totalPages}
                        className="text-gray-500 inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-gray-400 border-input bg-background hover:bg-accent hover:text-accent-foreground h-8 w-8"
                        title="Last page"
                    >
                        <ChevronsRight className="h-4 w-4" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Pagination;
