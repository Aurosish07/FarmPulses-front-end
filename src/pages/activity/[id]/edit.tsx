import { useState, useEffect, useRef } from "react";
import Layout from "@/components/Layout";
import { ArrowLeft } from "lucide-react";
import { useFarm } from "@/context/FarmContext";
import { activityFields } from "@/data/activityFields";
import axios from "axios";
import { useRouter } from "next/router";
import PlantationActivity from "@/components/activities/PlantationActivity";
import HarvestActivity from "@/components/activities/HarvestActivity";
import NutrientManagementActivity from "@/components/activities/NutrientManagementActivity";
import CropProtectionActivity from "@/components/activities/CropProtectionActivity";
import WateringActivity from "@/components/activities/WateringActivity";
import InterculturalActivity from "@/components/activities/InterculturalActivity";
import PlantPropagationActivity from "@/components/activities/PlantPropagationActivity";
import OtherActivity from "@/components/activities/OtherActivity";
import TrainingAndPruningActivity from "@/components/activities/TrainingAndPruningActivity";
import Swal from "sweetalert2";

type FormData = Record<string, any>;

export default function EditActivityPage() {
  const errorRef = useRef<HTMLUListElement>(null);
  const { selectedFarm } = useFarm();
  const [selectedType, setSelectedType] = useState("");
  const [formData, setFormData] = useState<FormData>({});
  const [previewUrls, setPreviewUrls] = useState<Record<string, string | null>>({});
  const [errorMessages, setErrorMessages] = useState<React.ReactNode[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const { id } = router.query;

  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    if (value instanceof File) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrls((prev) => ({ ...prev, [field]: reader.result as string }));
      };
      reader.readAsDataURL(value);
    } else if (value === null) {
      setPreviewUrls((prev) => {
        const newPreviews = { ...prev };
        newPreviews[field] = null;
        return newPreviews;
      });
    }
  };

  const handleReset = () => {
    router.push("/activity");
  };
  
  useEffect(() => {
    if (errorMessages.length > 0) {
      errorRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [errorMessages]);

  const handleSubmit = async () => {
    if (!selectedType || !selectedFarm) {
      Swal.fire("Error!", "Missing activity type or selected farm.", "error");
      return;
    }

    const errors: React.ReactNode[] = [];
    const fields = activityFields[selectedType];
    if (fields) {
      for (const field of fields) {
        if (field.required) {
          const value = formData[field.name];
          const isEmpty =
            value === undefined || value === null ||
            (typeof value === "string" && value.trim() === "") ||
            (Array.isArray(value) && value.length === 0) ||
            (typeof value === "object" && !(value instanceof File) && Object.keys(value).length === 0);

          if (selectedType === "Harvest" && field.name === "quantity") {
            const unit = formData["unit"];
            if (unit === "pcs") {
              const quantity = parseFloat(formData["quantity"]);
              if (isNaN(quantity) || quantity <= 0) {
                errors.push(<><strong>Quantity</strong> cannot be zero.</>);
              }
            } else {
              const kg = parseFloat(formData["quantity_kg"] || "0");
              const gm = parseFloat(formData["quantity_gm"] || "0");
              if (kg <= 0 && gm <= 0) {
                errors.push(<><strong>Quantity</strong> cannot be zero.</>);
              }
            }
          } else if (isEmpty) {
            errors.push(<><strong>{field.label}</strong> is required.</>);
          }
        }
      }
    }
    
    if (errors.length > 0) {
      setErrorMessages(errors);
      return;
    }

    setErrorMessages([]);
    setSubmitting(true);

    const submissionData = new FormData();
    submissionData.append("activity_type", selectedType);
    submissionData.append("farm", String(selectedFarm?.id || 0));

    activityFields[selectedType].forEach(field => {
        const key = field.name;
        const value = formData[key];
        
        // --- FIX 2: Skip fields handled specially, including 'quantity' for Harvest ---
        const fieldsToSkip = ['picture', 'quantity_kg', 'quantity_gm'];
        if (selectedType === 'Harvest') {
            fieldsToSkip.push('quantity');
        }

        if (fieldsToSkip.includes(key) || value === null || value === undefined) {
            return;
        }

        if (typeof value === 'object' && !(value instanceof File)) {
            submissionData.append(key, JSON.stringify(value));
        } else {
            submissionData.append(key, value);
        }
    });

    if (selectedType === "Harvest") {
        let totalQuantity = 0;
        if (formData.unit === "kg") {
            const quantityKg = parseFloat(formData["quantity_kg"] || "0");
            const quantityGm = parseFloat(formData["quantity_gm"] || "0");
            totalQuantity = quantityKg + quantityGm / 1000;
        } else {
            totalQuantity = parseFloat(formData["quantity"] || "0");
        }
        // Use .set() to guarantee only one value is sent
        submissionData.set("quantity", totalQuantity.toString());
        submissionData.set("unit", formData.unit);
    }

    if (formData.picture instanceof File) {
        submissionData.append("picture", formData.picture);
    } else if (formData.picture === null || formData.picture === '') {
        submissionData.append("picture", "");
    }

    try {
      const token = localStorage.getItem("authToken");
      await axios.put(
        `${process.env.NEXT_PUBLIC_API_URL}/activities/${id}/`,
        submissionData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      Swal.fire("Success!", `${selectedType} entry has been updated.`, "success");
      router.push("/activity");
    } catch (err) {
      console.error("Error updating activity:", err);
      if (axios.isAxiosError(err) && err.response?.data) {
        const serverErrors = Object.entries(err.response.data).map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(', ') : value}`).join('\n');
        Swal.fire("Update Failed!", `Please check the form fields.\n\n<pre class="text-left text-sm">${serverErrors}</pre>`, "error");
      } else {
        Swal.fire("Error!", "Failed to update activity.", "error");
      }
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (!id) {
        setIsLoading(false);
        return;
    };

    const fetchActivity = async () => {
        setIsLoading(true);
        try {
            const authToken = localStorage.getItem("authToken");
            const response = await axios.get(
            `${process.env.NEXT_PUBLIC_API_URL}/activities/${id}/`,
            { headers: { Authorization: `Bearer ${authToken}` } }
            );

            const activityData = response.data;
            const jsonFields = ['activity', 'nutrient', 'crop_protection_agent'];
            
            jsonFields.forEach(field => {
                if (activityData[field] && typeof activityData[field] === 'string') {
                    try {
                        activityData[field] = JSON.parse(activityData[field]);
                    } catch (e) {
                        console.error(`Failed to parse JSON for field ${field}:`, activityData[field]);
                        activityData[field] = [];
                    }
                }
            });

            setSelectedType(activityData.activity_type);

            // --- FIX 1: Robustly parse quantity for Harvest activities ---
            if (activityData.activity_type === "Harvest") {
              if (activityData.unit != 'pcs') {
                    const total = parseFloat(activityData.quantity || '0');
                    const kg = Math.floor(total);
                    const gm = Math.round((total - kg) * 1000);
                    activityData.quantity_kg = kg.toString();
                    activityData.quantity_gm = gm.toString();
                } else {
                    activityData.quantity_kg = '0';
                    activityData.quantity_gm = '0';
                }
            }
            
            setFormData(activityData);

            if (activityData.picture) {
                setPreviewUrls({ picture: activityData.picture });
            }
        } catch (error) {
            console.error("Error fetching activity:", error);
            Swal.fire("Error!", "Could not load activity data.", "error");
        } finally {
            setIsLoading(false);
        }
    };
    
    fetchActivity();
  }, [id]);

  const renderActivityComponent = () => {
    if (isLoading) {
        return <div className="text-center p-10">Loading activity...</div>;
    }
    if (!selectedType) {
        return <div className="text-center p-10">Activity data could not be loaded or is invalid.</div>;
    }

    switch (selectedType) {
      case "Plantation":
        return <PlantationActivity formData={formData} handleChange={handleChange} activityFields={activityFields["Plantation"]} previewUrls={previewUrls} date={false} />;
      case "Harvest":
        return <HarvestActivity formData={formData} handleChange={handleChange} activityFields={activityFields["Harvest"]} previewUrls={previewUrls} date={false}/>;
      // ... other cases
      case "Nutrient Management":
        return <NutrientManagementActivity formData={formData} handleChange={handleChange} activityFields={activityFields["Nutrient Management"]} previewUrls={previewUrls} date={false}/>;
      case "Crop Protection":
        return <CropProtectionActivity formData={formData} handleChange={handleChange} activityFields={activityFields["Crop Protection"]} previewUrls={previewUrls} date={false}/>;
      case "Watering":
        return <WateringActivity formData={formData} handleChange={handleChange} activityFields={activityFields["Watering"]} date={false}/>;
      case "Intercultural":
        return <InterculturalActivity formData={formData} handleChange={handleChange} activityFields={activityFields["Intercultural"]} date={false}/>;
      case "Training and Pruning":
        return <TrainingAndPruningActivity formData={formData} handleChange={handleChange} activityFields={activityFields["Training and Pruning"]} date={false}/>;
      case "Other":
        return <OtherActivity formData={formData} handleChange={handleChange} activityFields={activityFields["Other"]} date={false}/>;
      case "Plant Propagation":
        return <PlantPropagationActivity formData={formData} handleChange={handleChange} activityFields={activityFields["Plant Propagation"]} previewUrls={previewUrls} date={false}/>;
      default:
        return null;
    }
  };

  return (
    <Layout title="Edit Activity">
      <div className="p-2 sm:p-4 md:p-6 max-w-4xl mx-auto">
        <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6 border border-gray-100">
          <div className="flex flex-col sm:grid sm:grid-cols-5 items-start sm:items-center gap-2 sm:gap-0 mb-6">
              <div className="col-span-1">
                <button onClick={handleReset} className="inline-flex items-center text-gray-600 hover:text-green-600 transition text-sm">
                  <ArrowLeft className="w-4 h-4 mr-1" />
                  Back
                </button>
              </div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-800 col-span-3 sm:text-center">
              {selectedType ? `Edit ${selectedType}` : "Loading Activity..."}
            </h1>
          </div>

          {errorMessages.length > 0 && (
            <ul ref={errorRef} className="mb-4 text-red-600 text-sm list-disc list-inside bg-red-50 p-3 rounded-lg">
              {errorMessages.map((msg, i) => (
                <li key={i}>{msg}</li>
              ))}
            </ul>
          )}

            <form className="space-y-4 sm:space-y-5" onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
              {renderActivityComponent()}
              {!isLoading && selectedType && (
                <button
                    type="submit"
                    className="w-full text-white bg-green-700 hover:bg-green-800 focus:ring-4 focus:outline-none focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center"
                    disabled={submitting}
                >
                    {submitting ? "Updating..." : "Update Activity"}
                </button>
              )}
            </form>
        </div>
      </div>
    </Layout>
  );
}
