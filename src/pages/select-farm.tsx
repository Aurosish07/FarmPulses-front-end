import { useEffect, useState } from "react";
import { Farm } from "@/context/FarmContext";
import { useFarm } from "@/context/FarmContext";
import { useRouter } from "next/router";
import axios, { AxiosResponse } from "axios";
import { LogOut } from "lucide-react";


interface SelectFarmProps {
  user: {
    name: string;
    avatar: string;
  };
}

export default function SelectFarm({ user }: SelectFarmProps) {
  const [farms, setFarms] = useState<Farm[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const { selectFarm } = useFarm();
  const router = useRouter();
  const [showModal, setShowModal] = useState<boolean>(false);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [newFarm, setNewFarm] = useState({
    name: "",
    address_line1: "",
    address_line2: "",
    address_line3: "",
    state: "",
    country: "India",
    pincode: "",
    latitude: "",
    longitude: "",
    plus_code: "",
    area: "",
    borewells_count: 0,
    has_electricity: false,
  });
  const [creatingFarm, setCreatingFarm] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [profileMenuOpen, setProfileMenuOpen] = useState<boolean>(false);

  const NEXT_PUBLIC_API_URL = process.env.NEXT_PUBLIC_API_URL || "";

  useEffect(() => {
    fetchFarms();
  }, []);

  const fetchFarms = async () => {
    try {
      const token = localStorage.getItem("authToken");
      if (!token) {
        console.error("No authentication token found");
        return;
      }

      const response: AxiosResponse<{ farms: any[] }> = await axios.get(
        `${NEXT_PUBLIC_API_URL}/farms/`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setFarms(response.data.farms);
    } catch (error) {
      console.error("Failed to fetch farms:", error);
      setError("Could not load farms. Please try again later.");
    } finally {
      setLoading(false);
    }
  };


  const handleSelectFarm = (farm: any) => {
    selectFarm(farm);
    console.log("handleSelectFarm called with farm:", farm);
    router.push("/dashboard");
  };

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    router.push("/login");
  };

  const openModal = () => {
    setShowModal(true);
    setTimeout(() => setIsModalOpen(true), 100); // Delay for smooth animation
    setError("");
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setTimeout(() => setShowModal(false), 300);
    setNewFarm({
      name: "",
      address_line1: "",
      address_line2: "",
      address_line3: "",
      state: "",
      country: "India",
      pincode: "",
      latitude: "",
      longitude: "",
      plus_code: "",
      area: "",
      borewells_count: 0,
      has_electricity: false,
    });
  };

  const handleCreateFarm = async () => {
    if (!newFarm.name.trim()) {
      setError("Farm name is required.");
      return;
    }

    try {
      setCreatingFarm(true);
      const token = localStorage.getItem("authToken");
      if (!token) {
        setError("Authentication token is missing.");
        return;
      }

      const response: AxiosResponse<any> = await axios.post(
        `${NEXT_PUBLIC_API_URL}/farms/create/`,
        newFarm,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setFarms([...farms, response.data]);
      closeModal();
    } catch (error) {
      setError("Failed to create farm. Please try again.");
      console.error(error);
    } finally {
      setCreatingFarm(false);
    }
  };

  const handleChange = (e: any) => {
    const { name, value, type, checked } = e.target;
    setNewFarm((prevFarm) => ({
      ...prevFarm,
      [name]:
        type === "checkbox"
          ? checked
          : ["latitude", "longitude", "area", "borewells_count"].includes(name)
          ? parseFloat(value)
          : value,
    }));
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100 relative">
      <div className="flex items-center justify-between px-10 py-6">
        <h1 className="text-3xl font-bold text-gray-800">
          🌿 Select Your Farm
        </h1>

        {user && (
          <div className="relative border rounded-full border-green-600">
            <button
              onClick={() => setProfileMenuOpen(!profileMenuOpen)}
              className="flex items-center space-x-2 p-1 pr-2 hover:bg-green-600 hover:text-white hover:cursor-pointer rounded-full text-gray-700 transition"
            >
              <img
                src={user.avatar}
                alt="Avatar"
                className="w-8 h-8 rounded-full"
              />
              <span className="text-sm font-medium">
                {user.name}
              </span>
            </button>

            {profileMenuOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white shadow-lg rounded-md overflow-hidden">
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 hover:bg-gray-100 flex items-center text-red-600"
                >
                  <LogOut size={18} className="mr-2" />
                  Logout
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {loading ? (
        <div className="animate-pulse text-center text-gray-700">
          Loading farms...
        </div>
      ) : farms.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 px-10">
          {farms.map((farm:any) => (
            <div
              key={farm.id}
              className="bg-white p-6 rounded-lg shadow-md border border-gray-200 transform transition duration-300 hover:scale-105 cursor-pointer"
              onClick={() => handleSelectFarm(farm)}
            >
              <h2 className="text-xl font-semibold text-green-700">
                {farm.name}
              </h2>
              <p className="text-gray-600 mt-2">
                📍 {farm.address_line1 + " ,"+ farm.address_line2 + " ,"+ farm.state || "Location not provided"}
              </p>
              <p className="text-sm text-gray-500 mt-1">
                📅 Created on: {new Date(farm.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-gray-500 mt-4 text-center text-2xl">
          🚜 No farms available. Please create one.
        </p>
      )}
    </div>
  );
}
