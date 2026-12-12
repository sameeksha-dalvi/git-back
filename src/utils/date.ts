import { Period } from "@/types";

const getStartDate = (period: Period): Date | null => {
    const today = new Date();

    switch (period) {
        case "1 month":
            return new Date(today.setMonth(today.getMonth() - 1));

        case "3 months":
            return new Date(today.setMonth(today.getMonth() - 3));

        case "6 months":
            return new Date(today.setMonth(today.getMonth() - 6));

        case "1 year":
            return new Date(today.setFullYear(today.getFullYear() - 1));

        case "All time":
            return null;
    };
}

export default getStartDate;