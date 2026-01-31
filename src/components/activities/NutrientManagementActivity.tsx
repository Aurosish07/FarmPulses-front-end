import React from 'react';
import CustomCheckbox from '@/components/CustomCheckbox';

interface NutrientManagementActivityProps {
  formData: Record<string, any>;
  handleChange: (field: string, value: any) => void;
  activityFields: any;
  previewUrls: Record<string, string | null>;
  disabled?: boolean;
  date?: boolean;
}

interface NutrientOptions {
  [category: string]: string[];
}

const NutrientManagementActivity: React.FC<NutrientManagementActivityProps> = ({
  formData,
  handleChange,
  activityFields,
  previewUrls,
  disabled,
  date
}) => {

  const handleNutrientChange = (value: any) => {
    handleChange("nutrient", value);
  };

  const getAllSelectedNutrients = (): string[] => {
    const nutrientData = formData["nutrient"];
    try {
      if (!nutrientData) return [];
      if (typeof nutrientData === "string") {
        const parsed = JSON.parse(nutrientData);
        return (Object.values(parsed) as string[][]).flat();
      }
      if (Array.isArray(nutrientData)) {
        return nutrientData as string[];
      }
      if (typeof nutrientData === "object") {
        return (Object.values(nutrientData) as string[][]).flat();
      }
    } catch (err) {
      console.error("Error parsing nutrient field:", err);
    }
    return [];
  };

  const selectedNutrients = getAllSelectedNutrients();

  return (
    <>
      <div key="date">
        <label className="block text-sm font-semibold text-gray-700 mb-1">
          Date {activityFields.find((f: any) => f.name === "date")?.required && (
            <span className="text-red-500">*</span>
          )}
        </label>
        <input
          type="date"
          value={formData["date"] || ""}
          onChange={(e) => handleChange("date", e.target.value)}
          className={`w-full border border-gray-300 rounded-lg p-2.5 text-sm ${date===false && 'bg-gray-200'}`}
          max={new Date().toLocaleDateString('en-CA')}
          required={activityFields.find((f: any) => f.name === "date")?.required}
          disabled={disabled || date === false}
        />
      </div>

      <div className="w-full">
        <div key="nutrient">
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Nutrient <span className="text-red-500">*</span>
          </label>

          {(() => {
            const nutrientOptions = (activityFields.find((f: any) => f.name === "nutrient")?.options || {}) as NutrientOptions;
            const categories = Object.keys(nutrientOptions);
            const maxRows = Math.max(...categories.map(cat => nutrientOptions[cat].length));

            return (
              <div className="overflow-auto mt-2">
                <table className="min-w-full table-auto border border-gray-300">
                  <thead>
                    <tr>
                      {categories.map((category) => (
                        <th key={category} className="border border-gray-300 px-4 py-2 text-sm text-left bg-gray-100">
                          {category}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {Array.from({ length: maxRows }).map((_, rowIndex) => (
                      <tr key={rowIndex}>
                        {categories.map((category) => {
                          const option = nutrientOptions[category][rowIndex];
                          const isChecked = selectedNutrients.includes(option);
                          return (
                            <td key={`${category}-${rowIndex}`} className="border border-gray-300 px-4 py-2 text-sm" style={{wordBreak: "break-word"}}>
                              {option ? (
                                <label className="items-center gap-2 flex justify-between">
                                  <div className="flex items-center">{option}</div>
                                  <div className="flex items-center">
                                    <CustomCheckbox
                                      label=""
                                      value={option}
                                      checked={isChecked}
                                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                                        const nutrient = e.target.value;
                                        let updatedNutrients = [...selectedNutrients];

                                        if (e.target.checked) {
                                          if (!updatedNutrients.includes(nutrient)) {
                                            updatedNutrients.push(nutrient);
                                          }
                                        } else {
                                          updatedNutrients = updatedNutrients.filter((n) => n !== nutrient);
                                        }

                                        handleNutrientChange(updatedNutrients);
                                        handleChange("unit", "kg");
                                      }}
                                      disabled={disabled}
                                    />
                                  </div>
                                </label>
                              ) : (
                                <div />
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          })()}
        </div>
      </div>

      <div key="optional_field">
        <label className="block text-sm font-semibold text-gray-700 mb-1">
          OF {activityFields.find((f: any) => f.name === "optional_field")?.required && (
            <span className="text-red-500">*</span>
          )}
        </label>
        <input
          type="text"
          value={formData["optional_field"] || ""}
          onChange={(e) => handleChange("optional_field", e.target.value)}
          className="w-full border border-gray-300 rounded-lg p-2.5 text-sm"
          required={activityFields.find((f: any) => f.name === "optional_field")?.required}
          disabled={disabled}
        />
      </div>

      <div key="remark">
        <label className="block text-sm font-semibold text-gray-700 mb-1">
          Remark {activityFields.find((f: any) => f.name === "remark")?.required && (
            <span className="text-red-500">*</span>
          )}
        </label>
        <textarea
          value={formData["remark"] || ""}
          onChange={(e) => handleChange("remark", e.target.value)}
          className="w-full border border-gray-300 rounded-lg p-2.5 text-sm"
          rows={4}
          required={activityFields.find((f: any) => f.name === "remark")?.required}
          disabled={disabled}
        />
      </div>
    </>
  );
};

export default NutrientManagementActivity;