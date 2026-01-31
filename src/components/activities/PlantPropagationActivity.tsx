import React, { useEffect } from 'react';

interface PlantPropagationActivityProps {
  formData: Record<string, any>;
  handleChange: (field: string, value: any) => void;
  activityFields: any;
  previewUrls: Record<string, string | null>;
  disabled?: boolean;
  date?: boolean;
}

const PlantPropagationActivity: React.FC<PlantPropagationActivityProps> = ({ 
  formData, 
  handleChange, 
  activityFields, 
  previewUrls, 
  disabled, 
  date 
}: PlantPropagationActivityProps) => {
  
  // Set default type to first option if not already set
  useEffect(() => {
    const typeField = activityFields.find((f: any) => f.name === "type");
    const firstOption = typeField?.options?.[0];
    
    if (firstOption && !formData["type"]) {
      handleChange("type", firstOption);
    }
  }, [activityFields, formData, handleChange]);

  // Get the default type for checked logic
  const defaultType = activityFields.find((f: any) => f.name === "type")?.options?.[0] || '';

  return (
    <>
      <div key="date">
        <label className="block text-sm font-semibold text-gray-700 mb-1">
          Date {activityFields.find((f: any) => f.name === "date")?.required && <span className="text-red-500">*</span>}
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

      <div className='grid grid-cols-2 gap-4'>
        <div key="plant_name">
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Plant Name {activityFields.find((f: any) => f.name === "plant_name")?.required && <span className="text-red-500">*</span>}
          </label>
          <input
            type="text"
            value={formData["plant_name"] || ""}
            onChange={(e) => handleChange("plant_name", e.target.value)}
            className="w-full border border-gray-300 rounded-lg p-2.5 text-sm"
            required={activityFields.find((f: any) => f.name === "plant_name")?.required}
            disabled={disabled}
          />
        </div>

        <div key="variety">
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Variety {activityFields.find((f: any) => f.name === "variety")?.required && <span className="text-red-500">*</span>}
          </label>
          <input
            type="text"
            value={formData["variety"] || ""}
            onChange={(e) => handleChange("variety", e.target.value)}
            className="w-full border border-gray-300 rounded-lg p-2.5 text-sm"
            required={activityFields.find((f: any) => f.name === "variety")?.required}
            disabled={disabled}
          />
        </div>
      </div>

      <div className='grid grid-cols-2 gap-4'>
        <div key="type">
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Type {activityFields.find((f: any) => f.name === "type")?.required && (
              <span className="text-red-500">*</span>
            )}
          </label>
          <div className="flex flex-wrap gap-4">
            {activityFields.find((f: any) => f.name === "type")?.options?.map((option: string) => (
              <label key={option} className="flex items-center space-x-2">
                <input
                  type="radio"
                  name="type"
                  value={option}
                  checked={formData["type"] ? formData["type"] === option : option === defaultType}
                  onChange={(e) => handleChange("type", e.target.value)}
                  disabled={disabled}
                  required={activityFields.find((f: any) => f.name === "type")?.required}
                  className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">{option}</span>
              </label>
            ))}
          </div>
        </div>

        <div key="number">
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Number {activityFields.find((f: any) => f.name === "number")?.required && <span className="text-red-500">*</span>}
          </label>
          <input
            type="text"
            value={formData["number"] || ""}
            onChange={(e) => {
              const value = e.target.value;
              if (value === "" || /^\d+$/.test(value)) {
                handleChange("number", value);
              }
            }}
            className="w-full border border-gray-300 rounded-lg p-2.5 text-sm"
            required={activityFields.find((f: any) => f.name === "number")?.required}
            disabled={disabled}
          />
        </div>
      </div>

      <div key="optional_field">
        <label className="block text-sm font-semibold text-gray-700 mb-1">
          OF {activityFields.find((f: any) => f.name === "optional_field")?.required && <span className="text-red-500">*</span>}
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
          Remark {activityFields.find((f: any) => f.name === "remark")?.required && <span className="text-red-500">*</span>}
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

export default PlantPropagationActivity;