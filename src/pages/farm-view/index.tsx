import Layout from "@/components/Layout";
import Image from "next/image";
import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { useFarm } from "@/context/FarmContext";
import { BiTrash, BiPlus, BiSearch, BiX } from "react-icons/bi";
import { FaSpinner } from "react-icons/fa";
import DeleteModal from "@/components/DeleteModal/DeleteModal";

interface FarmImage {
  id: number;
  image: string;
}

interface PlantationResult {
  id: number;
  plant_name: string;
  variety: string;
  external_id: string;
  date: string;
  picture: string;
  no_of_plants: number;
}

export default function FarmView() {
  const [farmImages, setFarmImages] = useState<FarmImage[]>([]);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const { selectedFarm } = useFarm();
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [loadingCounts, setLoadingCounts] = useState(false);

  const [plantCount, setPlantCount] = useState<number>(0);

  // Plant search states
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [searchResults, setSearchResults] = useState<PlantationResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);

  // Delete modal state
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [imageToDelete, setImageToDelete] = useState<number | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("authToken");
    setAuthToken(token);
  }, []);

  const fetchFarmImages = useCallback(async () => {
    if (!selectedFarm || !authToken) return;

    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/farms/${selectedFarm.id}/images/`,
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );
      setFarmImages(response.data);
    } catch (error) {
      console.error("Error fetching farm images:", error);
    }
  }, [selectedFarm, authToken]);

  const fetchFarmCounts = useCallback(async () => {
    if (!selectedFarm || !authToken) return;

    setLoadingCounts(true);
    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/farms/${selectedFarm.id}/count/`,
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );
      setPlantCount(response.data.total_plants || 0);
    } catch (error) {
      console.error("Error fetching farm counts:", error);
    } finally {
      setLoadingCounts(false);
    }
  }, [selectedFarm, authToken]);

  useEffect(() => {
    fetchFarmImages();
    fetchFarmCounts();
  }, [fetchFarmImages, fetchFarmCounts]);

  const handleImageUpload = async (e: any) => {
    const file = e.target.files[0];
    setSelectedImage(file);
  };

  const handleUpload = async () => {
    if (!selectedFarm || !selectedImage || !authToken) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("image", selectedImage);

    try {
      await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/farms/${selectedFarm.id}/images/`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${authToken}`,
          },
        }
      );
      fetchFarmImages();
      setSelectedImage(null);
    } catch (error) {
      console.error("Error uploading image:", error);
    } finally {
      setUploading(false);
    }
  };

  const openDeleteModal = (imageId: number) => {
    setImageToDelete(imageId);
    setShowDeleteModal(true);
  };

  const closeDeleteModal = () => {
    setShowDeleteModal(false);
    setImageToDelete(null);
  };

  const confirmDeleteImage = async () => {
    if (!selectedFarm || !authToken || !imageToDelete) return;

    try {
      await axios.delete(
        `${process.env.NEXT_PUBLIC_API_URL}/farms/${selectedFarm.id}/images/${imageToDelete}/`,
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );
      fetchFarmImages();
      closeDeleteModal();
    } catch (error) {
      console.error("Error deleting image:", error);
      closeDeleteModal();
    }
  };

  const handleSearch = async () => {
    if (!selectedFarm || !authToken || !searchQuery.trim()) return;

    setSearching(true);
    setShowResults(true);
    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/activities/`,
        {
          params: {
            farm_id: selectedFarm.id,
            activity_type: "Plantation",
            search: searchQuery,
          },
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      const results = response.data.results || response.data;
      setSearchResults(results);
    } catch (error) {
      console.error("Error searching plants:", error);
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    setSearchResults([]);
    setShowResults(false);
  };

  return (
    <Layout title="Farm View">
      {/* Plant Search Section with Count */}
      <div className="bg-white shadow-md rounded-md p-6 mb-4 border border-green-500">
        <div className="flex flex-col lg:flex-row gap-4 mb-4 ">
          <div className="flex-1 ">
            <h2 className="text-xl font-semibold mb-2">Search My Plant</h2>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Search by External ID or Plant Number..."
                className="flex-1 border rounded-md px-3 py-2.5 h-[42px]"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
              <button
                onClick={handleSearch}
                className="px-6 h-[42px] bg-green-600 text-white rounded-md hover:bg-green-700 transition flex items-center gap-2"
                disabled={searching}
              >
                {searching ? (
                  <FaSpinner className="animate-spin" size={20} />
                ) : (
                  <BiSearch size={20} />
                )}
                Search
              </button>
            </div>
          </div>

          {/* Plant Count Card */}
          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg px-6 py-3 border-l-4 border-green-600 min-w-[220px] flex flex-col justify-center h-[84px]">
            <p className="text-xs font-medium text-green-800 uppercase tracking-wide">
              Total Plantation
            </p>
            {loadingCounts ? (
              <div className="flex items-center gap-2 my-1">
                <FaSpinner className="animate-spin text-green-600" size={16} />
                <span className="text-sm text-gray-500">Loading...</span>
              </div>
            ) : (
              <p className="text-3xl font-bold text-green-700 my-1">{plantCount.toLocaleString()}</p>
            )}
            <p className="text-xs text-green-600">Plants on farm</p>
          </div>
        </div>

        {/* Search Results */}
        {showResults && (
          <div className="mt-6 border-t pt-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <h3 className="text-lg font-semibold">
                  Search Results
                </h3>
                <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium">
                  {searchResults.length} {searchResults.length === 1 ? 'plant' : 'plants'} found
                </span>
              </div>
              <button
                onClick={handleClearSearch}
                className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-md transition"
              >
                <BiX size={20} />
                Clear Search
              </button>
            </div>

            {searchResults.length === 0 ? (
              <div className="text-center py-12 bg-gray-50 rounded-lg">
                <BiSearch size={48} className="mx-auto text-gray-400 mb-3" />
                <p className="text-gray-600 font-medium">No plants found</p>
                <p className="text-gray-500 text-sm mt-1">Try searching with a different External ID or Plant Number</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {searchResults.map((plant) => (
                  <div key={plant.id} className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg hover:border-green-300 transition-all flex flex-col">
                    {plant.picture && (
                      <div className="w-full h-48 bg-gray-100 flex-shrink-0">
                        <img
                          src={plant.picture}
                          alt={plant.plant_name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      </div>
                    )}
                    <div className="p-4 flex-1">
                      <h4 className="font-semibold text-lg mb-2 text-gray-800">{plant.plant_name}</h4>
                      {plant.variety && (
                        <p className="text-sm text-gray-600 mb-1">
                          <span className="font-medium">Variety:</span> {plant.variety}
                        </p>
                      )}
                      {plant.external_id && (
                        <p className="text-sm text-gray-600 mb-1">
                          <span className="font-medium text-green-700">External ID:</span> {plant.external_id}
                        </p>
                      )}
                      <p className="text-sm text-gray-600 mb-1">
                        <span className="font-medium">Planted on:</span>{" "}
                        {new Date(plant.date).toLocaleDateString("en-GB")}
                      </p>
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">No. of Plants:</span> {plant.no_of_plants}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Farm Image - Full Width (Hidden when search results shown) */}
      {!showResults && (
      <div className="mb-4 border border-green-500 rounded-md">
        {farmImages.length === 0 ? (
          <div className="relative bg-white shadow-md rounded-md p-12 flex justify-center items-center min-h-[300px]">
            <div className="flex">
              {selectedImage ? (
                <div className="w-full">
                  <Image
                    src={URL.createObjectURL(selectedImage)}
                    alt="Image Preview"
                    width={1200}
                    height={600}
                    className="rounded-md mb-4 w-full"
                  />
                  <div className="flex justify-end gap-5">
                    <button onClick={() => setSelectedImage(null)} className="bg-gray-400 text-white rounded-md px-4 py-2 hover:bg-gray-600">
                      Cancel
                    </button>
                    <button onClick={handleUpload} className="bg-green-600 text-white rounded-md px-4 py-2 hover:bg-green-800" disabled={uploading}>
                      {uploading ? "Uploading..." : "Upload"}
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <label htmlFor="imageUpload" className="cursor-pointer flex justify-center items-center gap-4">
                    <BiPlus size={50} className="text-green-800 hover:text-green-900" />
                    <div>
                      <p className="text-gray-700 font-semibold text-lg">Upload Farm Image</p>
                      <p className="text-gray-500 text-sm">Click to browse or drag and drop</p>
                    </div>
                  </label>
                  <input
                    type="file"
                    id="imageUpload"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="relative">
            <Image
              src={farmImages[0].image}
              alt="Farm"
              layout="responsive"
              width={1920}
              height={600}
              className="rounded-md shadow-md"
            />
            <div className="absolute top-4 right-4 bg-white bg-opacity-90 rounded-md p-2 hover:bg-opacity-100 transition">
              <button onClick={() => openDeleteModal(farmImages[0].id)} className="text-red-600 hover:text-red-800">
                <BiTrash size={24} />
              </button>
            </div>
          </div>
        )}
      </div>
      )}

      {/* Delete Modal */}
      <DeleteModal
        isOpen={showDeleteModal}
        onClose={closeDeleteModal}
        onDelete={confirmDeleteImage}
        message="Are you sure you want to remove this farm image? This action cannot be undone."
      />
    </Layout>
  );
}
