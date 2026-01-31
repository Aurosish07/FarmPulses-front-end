import Swal from 'sweetalert2';
import { useState, useEffect, useRef } from "react";
import Layout from "@/components/Layout";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { useFarm, Farm } from "@/context/FarmContext";
import { activityFields } from "@/data/activityFields";
import axios from "axios";
import { useRouter } from "next/router";
import { fetchFarmDetails } from "../../../utils/farmUtils";
import PlantationActivity from "@/components/activities/PlantationActivity";
import HarvestActivity from "@/components/activities/HarvestActivity";
import NutrientManagementActivity from "@/components/activities/NutrientManagementActivity";
import CropProtectionActivity from "@/components/activities/CropProtectionActivity";
import WateringActivity from "@/components/activities/WateringActivity";
import InterculturalActivity from "@/components/activities/InterculturalActivity";
import PlantPropagationActivity from "@/components/activities/PlantPropagationActivity";
import OtherActivity from "@/components/activities/OtherActivity";
import TrainingAndPruningActivity from "@/components/activities/TrainingAndPruningActivity";
import Image from "next/image";

type FormData = Record<string, any>;

const ActivityIcon = ({ activityType }: { activityType: string }) => {
  let iconSrc = "";
  switch (activityType) {
    case "Plantation":
      iconSrc = "/images/PLANTATION D1.svg";
      break;
    case "Harvest":
      iconSrc = "/images/HARVEST D3.svg";
      break;
    case "Nutrient Management":
      iconSrc = "/images/Nutrient Management TUBE LEAF TEST D2.svg";
      break;
    case "Crop Protection":
      iconSrc = "/images/Crop Protection.svg";
      break;
    case "Watering":
      iconSrc = "/images/WATERING PLANTS D4.svg";
      break;
    case "Intercultural":
      iconSrc = "/images/INTERCULTURAL D3.svg";
      break;
    case "Training and Pruning":
      iconSrc = "/images/INVENTORY D2.svg";
      break;
    case "Plant Propagation":
      iconSrc = "/images/PLANT PROPAGATION D2.svg";
      break;
    case "Other":
      iconSrc = "/images/OTHERS D2.svg";
      break;
    default:
      iconSrc = "";
  }
  // Custom size for Plant Propagation and Nutrient Management
  const customSize = ["Plant Propagation", "Nutrient Management"].includes(activityType)
    ? { width: 22, height: 22 }
    : { width: 28, height: 28 };
  return iconSrc ? (
    <Image src={iconSrc} alt={activityType} {...customSize} title={activityType} style={{ objectFit: "contain" }} />
  ) : (
    <span title={activityType}></span>
  );
};

export default function CreateActivityPage() {
  const errorRef = useRef<HTMLUListElement>(null);
  const { selectedFarm, setFarms } = useFarm();
  const [selectedType, setSelectedType] = useState("");
  const [formData, setFormData] = useState<FormData>({});
  const [previewUrls, setPreviewUrls] = useState<Record<string, string | null>>({});
  const [errorMessages, setErrorMessages] = useState<React.ReactNode[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  const initializeFormData = (type: string) => {
    const today = new Date().toLocaleDateString("en-CA"); // "YYYY-MM-DD"
    let initialData: FormData = { date: today };

    // Ensure you're pulling the correct fields from the activityFields
    const fields = activityFields[type] || [];

    const unitField = fields.find((field) => field.name === "unit");
    initialData = {
      ...initialData,
      unit: unitField?.options ? unitField.options[0] : "kg", // Initialize with the first option or "kg" if no options
      quantity: "0",
      quantity_kg: "0",
      quantity_gm: "0",
    };

    // Iterate over the fields and set initial values
    fields.forEach((field) => {
      if (field.type === "boolean") {
        initialData[field.name] = false;
      } else if (field.type === "date") {
        initialData[field.name] = today;
      } else {
        initialData[field.name] = "";
      }
    });
    initialData["plus_code"] = selectedFarm?.plus_code;
    initialData["planted_by"] = `Team ${selectedFarm?.name}`;
    setFormData(initialData);
  };

  const handleChange = (field: string, value: any) => {
    setFormData((prev) => {
      const updatedFormData = { ...prev, [field]: value };
      return updatedFormData;
    });

    if (value instanceof File) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrls((prev) => ({ ...prev, [field]: reader.result as string }));
      };
      reader.readAsDataURL(value);
    } else if (value === null) {
      setPreviewUrls((prev) => {
        const newPreviews = { ...prev };
        delete newPreviews[field]; // or newPreviews[field] = null;
        return newPreviews;
      });
    }
  };

  const handleSelectType = (type: string) => {
    setSelectedType(type);
    initializeFormData(type);
    setErrorMessages([]);
  };

  const handleReset = () => {
    setSelectedType("");
    setFormData({});
    setPreviewUrls({});
    setErrorMessages([]);
  };

    useEffect(() => {
    if (errorMessages.length > 0) {
      errorRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
    }, [errorMessages]);
  
  const handleSubmit = async (e: any) => {
    if (!selectedType || !selectedFarm) {
      Swal.fire({
        title: "Error!",
        text: "Missing activity type or selected farm.",
        icon: "error",
      });
      return;
    }
    const fields = activityFields[selectedType];
    const errors: React.ReactNode[] = [];

    if (fields) {
      for (const field of fields) {
        const value = formData[field.name];
        if (field.required) {
          const value = formData[field.name];
          const isEmpty =
            value === undefined ||
            value === null ||
            (typeof value === "string" && value.trim() === "") ||
            (Array.isArray(value) && value.length === 0) ||
            (typeof value === "object" && !Array.isArray(value) && Object.keys(value).length === 0);

          // Special case: for Harvest quantity
          if (
            selectedType === "Harvest" &&
            (field.name === "quantity")
          ) {
            const unit = formData["unit"];
            if (unit === "pcs"){
              const quantity = parseFloat(formData["quantity"]);
              if (isNaN(quantity) || quantity <= 0) {
                errors.push(<><strong>Quantity</strong> cannot be zero.</>);
              }
            } else {
              const kg = parseFloat(formData["quantity_kg"] || "0");
              const gm = parseFloat(formData["quantity_gm"] || "0");
              if (kg === 0 && gm === 0) {
                errors.push(<><strong>Quantity</strong> cannot be zero.</>);
              }
            }
          } else if(selectedType === "Plantation" && (field.name === "no_of_plants")) {
            const valueNum = parseFloat(formData["no_of_plants"]);
            if (isNaN(valueNum) || valueNum <= 0) {
                errors.push(<><strong>No. of Plants</strong> cannot be zero.</>);

            }
          } else if(selectedType === "Plant Propagation" && (field.name === "number")) {
            const valueNum = parseFloat(formData["number"]);
            if (isNaN(valueNum) || valueNum <= 0) {
                errors.push(<><strong>Number</strong> cannot be zero.</>);

            }
          } else if (isEmpty) {
            errors.push(<><strong>{field.label}</strong> is required.</>);
          }
        }
      }
    }



    if (errors.length > 0) {
      setErrorMessages(errors);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Combine quantity_kg and quantity_gm into quantity if unit is kg
    if (selectedType === "Harvest" && (formData["quantity_kg"] != 0 || formData["quantity_gm"] != 0)) {
      const quantityKg = parseFloat(formData["quantity_kg"] || "0");
      const quantityGm = parseFloat(formData["quantity_gm"] || "0");
      formData["quantity"] = (quantityKg + quantityGm / 1000).toString();
    }

    const submissionFields = activityFields[selectedType].map((field) => ({
      name: field.name,
      label: field.label,
      type: field.type,
      value: formData[field.name],
    }));
    console.log(submissionFields);

    setErrorMessages([]);
    setSubmitting(true);

    const submissionData = new FormData();
    submissionData.append("activity_type", selectedType);
    submissionData.append("farm", String(selectedFarm?.id || 0));
    submissionData.append("date", formData["date"] || "");
    submissionData.append("optional_field", formData["optional_field"] || "");

    // Group nutrients by category
    const groupedNutrients: any = {};
    const nutrientOptions = activityFields[selectedType].find((f: any) => f.name === "nutrient")?.options;
    if (nutrientOptions) {
      Object.keys(nutrientOptions).forEach((category) => {
        const categoryOptions = nutrientOptions[category];
        if (Array.isArray(formData["nutrient"])) {
          const selectedNutrients = formData["nutrient"].filter((nutrient: any) => categoryOptions.includes(nutrient));
          if (selectedNutrients.length > 0) {
            groupedNutrients[category] = selectedNutrients;
          }
        }
      });
    }

    submissionData.append("nutrient", JSON.stringify(groupedNutrients) || "");
    submissionData.append("crop_protection_agent", JSON.stringify(formData["crop_protection_agent"]) || "{}");
    submissionData.append("activity", JSON.stringify(formData["activity"]) || "{}");

    submissionFields.forEach((field) => {
      if (field.name === "type" && selectedType === "Plant Propagation") {
        submissionData.append("type", formData["type"] || "");
      } else if (
        field.name === "nutrient" &&
        formData["nutrient_category"] === "4) Other"
      ) {
        submissionData.append(field.name, formData["other_nutrient"] || "");
      } else if (field.name !== "nutrient") {
        if (Array.isArray(formData[field.name])) {
          submissionData.append(field.name, JSON.stringify(formData[field.name]) || "[]");
        } else {
          submissionData.append(field.name, formData[field.name] || "");
        }
      }
    });
    if (formData["picture"]) {
      submissionData.append("picture", formData["picture"]);
    }

    console.log("Submission Data:", submissionData);
    try {
      const token = localStorage.getItem("authToken");
      const res = await axios.post(
        process.env.NEXT_PUBLIC_API_URL + "/activities/",
        submissionData,
        {
          headers: {
            Authorization: "Bearer " + token,
            "Content-Type": "multipart/form-data",
          },
        }
      );
      Swal.fire({
        position: "center",
        icon: "success",
        title: selectedType + " entry has been made.",
        showConfirmButton: false,
        timer: 1500,
      });
      setTimeout(() => {
        router.push("/activity");
        handleReset();
      }, 2000);
    } catch (err) {
      console.error("Error submitting activity:", err);
      Swal.fire({
        icon: "error",
        title: "Oops...",
        text: "Something went wrong!",
      });
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (selectedType === "Harvest") {
      initializeFormData("Harvest");
    } else {
      initializeFormData("" as any);
    }
  }, [selectedType]);

  useEffect(() => {
    const fetchFarm = async () => {
      if (!selectedFarm?.plus_code && selectedFarm?.id) {
        const farmDetails = await fetchFarmDetails(selectedFarm.id);
        if (farmDetails) {
          // Update the farms array in context
          setFarms((prevFarms: Farm[]): Farm[] => {
            const updatedFarms = prevFarms.map((farm): Farm => (
              farm.id === farmDetails.id ? farmDetails : farm
            )) as Farm[];
            return updatedFarms;
          });
        }
      }
    };

    fetchFarm();
  }, [selectedFarm, setFarms]);

  return (
    <Layout title="Add Activity">
      <div className="p-2 sm:p-4 md:p-6 max-w-4xl mx-auto">

        <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6 border border-gray-100">
          <div className="flex flex-col sm:grid sm:grid-cols-5 items-start sm:items-center gap-2 sm:gap-0">
            {selectedType && (
              <div className="flex items-center gap-3 mb-6 col-span-1">
                <button
                  onClick={handleReset}
                  className="inline-flex items-center text-gray-600 hover:text-green-600 transition text-sm"
                >
                  <ArrowLeft className="w-4 h-4 mr-1" />
                  Back
                </button>
              </div>
            )}
            <h1 className={"text-xl sm:text-2xl font-bold text-gray-800 mb-6 sm:text-center " + (selectedType ? 'col-span-3': 'col-span-5')}>
              {selectedType ? selectedType + " Entry" : "Select Activity Type"}
            </h1>
          </div>

          {errorMessages.length > 0 && (
            <ul ref={errorRef} className="mb-4 text-red-600 text-sm list-disc list-inside">
              {errorMessages.map((msg, i) => (
                <li key={i}>{msg}</li>
              ))}
            </ul>
          )}

          {!selectedType ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {Object.keys(activityFields).map((type, index) => (
                <button
                  key={type}
                  onClick={() => handleSelectType(type)}
                  className="border border-gray-200 p-6 rounded-xl hover:bg-green-50 hover:border-green-400 transition text-left flex items-center gap-4"
                >
                  <span className="text-lg font-semibold text-gray-700">{index + 1}. {type}</span>
                  <ActivityIcon activityType={type} />
                </button>
              ))}
            </div>
          ) : (
            <div className="space-y-4 sm:space-y-5">
              {(() => {
                switch (selectedType) {
                  case "Plantation":
                    return selectedFarm ? (
                      <PlantationActivity
                        formData={formData}
                        handleChange={handleChange}
                        activityFields={activityFields["Plantation"]}
                        previewUrls={previewUrls}
                      />
                    ) : null;
                  case "Harvest":
                    return (
                      <HarvestActivity
                        formData={formData}
                        handleChange={handleChange}
                        activityFields={activityFields["Harvest"]}
                        previewUrls={previewUrls}
                      />
                    );
                  case "Nutrient Management":
                    return (
                      <NutrientManagementActivity
                        formData={formData}
                        handleChange={handleChange}
                        activityFields={activityFields["Nutrient Management"]}
                        previewUrls={previewUrls}
                      />
                    );
                  case "Crop Protection":
                    return (
                      <CropProtectionActivity
                        formData={formData}
                        handleChange={handleChange}
                        activityFields={activityFields["Crop Protection"]}
                        previewUrls={previewUrls}
                      />
                    );
                  case "Watering":
                    return (
                      <WateringActivity
                        formData={formData}
                        handleChange={handleChange}
                        activityFields={activityFields["Watering"]}
                      />
                    );
                  case "Intercultural":
                    return (
                      <InterculturalActivity
                        formData={formData}
                        handleChange={handleChange}
                        activityFields={activityFields["Intercultural"]}
                      />
                    );
                  case "Training and Pruning":
                    return (
                      <TrainingAndPruningActivity
                        formData={formData}
                        handleChange={handleChange}
                        activityFields={activityFields["Training and Pruning"]}
                      />
                    );
                  case "Other":
                    return (
                      <OtherActivity
                        formData={formData}
                        handleChange={handleChange}
                        activityFields={activityFields["Other"]}
                      />
                    );
                  case "Plant Propagation":
                    return (
                      <PlantPropagationActivity
                        formData={formData}
                        handleChange={handleChange}
                        activityFields={activityFields["Plant Propagation"]}
                        previewUrls={previewUrls}
                      />
                    );
                  default:
                    return null;
                }
              })()}
              
              <button
                type="submit"
                className="w-full text-white bg-green-700 hover:bg-green-800 focus:ring-4 focus:outline-none focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-green-700 dark:hover:bg-green-700 dark:focus:ring-green-800"
                  disabled={submitting}
                  onClick={handleSubmit}
              >
                {submitting ? "Adding..." : "Add " + selectedType}
              </button>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
