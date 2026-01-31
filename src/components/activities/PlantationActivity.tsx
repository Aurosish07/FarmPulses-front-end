import React from 'react';
import { useFarm } from "@/context/FarmContext";
import { FileImage, X } from "lucide-react"; // Import the X icon

interface PlantationActivityProps {
  formData: Record<string, any>;
  handleChange: (field: string, value: any) => void;
  activityFields: any;
  previewUrls: Record<string, string | null>;
  disabled?: boolean;
  date?: boolean;
}

const PlantationActivity: React.FC<PlantationActivityProps> = ({ formData, handleChange, activityFields, previewUrls, disabled, date }) => {
  return (
    <>
      <div className="grid grid-cols-3 gap-4">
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
        <div key="plant_name">
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Plant Name {activityFields.find((f: any) => f.name === "plant_name")?.required && <span className="text-red-500">*</span>}
          </label>
          <input
            type="text"
            placeholder="e.g. Mango"
            value={formData["plant_name"] || ""}
            onChange={(e) => handleChange("plant_name", e.target.value)}
            className="w-full border border-gray-300 rounded-lg p-2.5 text-sm"
            required={activityFields.find((f: any) => f.name === "plant_name")?.required}
            disabled={disabled}
          />
        </div>
        <div key="no_of_plants">
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            No. of Plants {activityFields.find((f: any) => f.name === "no_of_plants")?.required && <span className="text-red-500">*</span>}
          </label>
          <input
            type="text"
            value={formData["no_of_plants"] || ""}
            onChange={(e) => {
              const value = e.target.value;
              if (value === "" || (/^\d*$/.test(value) && !isNaN(parseInt(value)) && parseInt(value) >= 0)) {
                handleChange("no_of_plants", value);
              }
            }}
            className="w-full border border-gray-300 rounded-lg p-2.5 text-sm"
            required={activityFields.find((f: any) => f.name === "no_of_plants")?.required}
            disabled={disabled}
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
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
        <div key="vendor">
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Vendor {activityFields.find((f: any) => f.name === "vendor")?.required && <span className="text-red-500">*</span>}
          </label>
          <input
            type="text"
            value={formData["vendor"] || ""}
            onChange={(e) => handleChange("vendor", e.target.value)}
            className="w-full border border-gray-300 rounded-lg p-2.5 text-sm"
            required={activityFields.find((f: any) => f.name === "vendor")?.required}
            disabled={disabled}
          />
        </div>
        <div key="external_id">
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            External ID {activityFields.find((f: any) => f.name === "external_id")?.required && <span className="text-red-500">*</span>}
          </label>
          <input
            type="text"
            value={formData["external_id"] || ""}
            onChange={(e) => handleChange("external_id", e.target.value)}
            className="w-full border border-gray-300 rounded-lg p-2.5 text-sm"
            required={activityFields.find((f: any) => f.name === "external_id")?.required}
            disabled={disabled}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div key="plus_code">
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Plus Code {activityFields.find((f: any) => f.name === "plus_code")?.required && <span className="text-red-500">*</span>}
          </label>
          <input
            type="text"
            value={formData["plus_code"] || ""}
            onChange={(e) => handleChange("plus_code", e.target.value)}
            className="w-full border border-gray-300 rounded-lg p-2.5 text-sm"
            required={activityFields.find((f: any) => f.name === "plus_code")?.required}
            disabled={disabled}
          />
        </div>
        <div key="planted_by">
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Planted By {activityFields.find((f: any) => f.name === "planted_by")?.required && <span className="text-red-500">*</span>}
          </label>
          <input
            type="text"
            value={formData["planted_by"] || ""}
            onChange={(e) => handleChange("planted_by", e.target.value)}
            className="w-full border border-gray-300 rounded-lg p-2.5 text-sm"
            required={activityFields.find((f: any) => f.name === "planted_by")?.required}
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

      <div key="picture" className="col-span-1">
        <label className="block text-sm font-semibold text-gray-700 mb-1">
           Picture (Only one image file can be uploaded.) {activityFields.find((f: any) => f.name === "picture")?.required && <span className="text-red-500">*</span>}
        </label>

        {/* Show disabled preview */}
        {disabled && previewUrls?.picture && (
          <img
            src={previewUrls.picture}
            alt="Preview"
            className="mt-3 max-h-48 rounded-lg border border-gray-300"
          />
        )}

        {/* Show uploader if not disabled and no image is selected */}
        {!disabled && !previewUrls?.picture && (
          <div
            onDragOver={(e) => e.preventDefault()}
            onDragEnter={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                handleChange("picture", e.dataTransfer.files[0]);
              }
            }}
            className="relative flex flex-col items-center justify-center border-2 border-dashed border-gray-400 rounded-lg p-6 bg-white hover:bg-gray-50 transition-colors cursor-pointer text-center"
          >
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  handleChange("picture", e.target.files[0]);
                }
              }}
              className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
              required={activityFields.find((f: any) => f.name === "picture")?.required}
              disabled={disabled}
            />
            <FileImage className="w-10 h-10 text-gray-400 mb-2" />
            <p className="text-sm text-gray-600">Drag and drop or click to upload</p>
            <p className="text-xs text-gray-400">Only image files are allowed</p>
          </div>
        )}

        {/* Show preview with remove button if not disabled and an image is selected */}
        {!disabled && previewUrls?.picture && (
          <div className="relative mt-3 w-fit">
            <img
              src={previewUrls.picture}
              alt="Preview"
              className="max-h-48 rounded-lg border border-gray-300"
            />
            <button
              type="button"
              onClick={() => handleChange("picture", null)}
              className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 leading-none hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              aria-label="Remove image"
            >
              <X size={16} />
            </button>
          </div>
        )}
      </div>
    </>
  );
};

export default PlantationActivity;