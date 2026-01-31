import axios from "axios";
import { Farm } from "@/context/FarmContext";

export const fetchFarmDetails = async (farmId: number): Promise<Farm | null> => {
  try {
    const token = localStorage.getItem("authToken");
    const response = await axios.get(
      `${process.env.NEXT_PUBLIC_API_URL}/farms/${farmId}/`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching farm details:", error);
    return null;
  }
};