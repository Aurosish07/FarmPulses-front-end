import React, { useEffect } from 'react';
import { FileImage, X } from "lucide-react";

interface HarvestActivityProps {
  formData: Record<string, any>;
  handleChange: (field: string, value: any) => void;
  activityFields: any;
  previewUrls: Record<string, string | null>;
  disabled?: boolean;
  date?: boolean;
}

const HarvestActivity: React.FC<HarvestActivityProps> = ({ formData, handleChange, activityFields, previewUrls, disabled, date }) => {
  const unit = formData["unit"] || "kg";

  // This logic seems fine, no changes needed here.
  useEffect(() => {
    if (unit === "kg") {
      const quantity = formData["quantity"] as string;
      if (quantity && !isNaN(parseFloat(quantity))) {
        const total = parseFloat(quantity);
        const kg = Math.floor(total);
        const gm = Math.round((total - kg) * 1000);
        handleChange("quantity_kg", kg.toString());
        handleChange("quantity_gm", gm.toString());
      } else {
        // This might be better handled by only updating if needed, to avoid re-renders
        // But for now, it's functionally okay.
      }
    }
  }, [formData["quantity"], unit]);

  const handleQuantityChange = (value: string) => {
    if (unit === "kg") {
      const total = parseFloat(value || "0");
      const kg = Math.floor(total);
      const gm = Math.round((total - kg) * 1000);
      handleChange("quantity_kg", kg.toString());
      handleChange("quantity_gm", gm.toString());
      handleChange("quantity", value);
    } else {
      handleChange("quantity", value);
    }
  };


  return (
    <>
      <div className="grid grid-cols-2 gap-4 pb-4">
        <div key="date">
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Date {activityFields?.find((f: any) => f.name === "date")?.required && <span className="text-red-500">*</span>}
          </label>
          <input
            type="date"
            value={formData["date"] || ""}
            onChange={(e) => handleChange("date", e.target.value)}
            className={`w-full border border-gray-300 rounded-lg p-2.5 text-sm ${date===false && 'bg-gray-200'}`}
            max={new Date().toLocaleDateString('en-CA')}
            required={activityFields?.find((f: any) => f.name === "date")?.required}
            disabled={disabled || date === false}
          />
        </div>
        <div key="field_produce">
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Field Produce {activityFields?.find((f: any) => f.name === "field_produce")?.required && <span className="text-red-500">*</span>}
          </label>
          <input
            type="text"
            value={formData["field_produce"] || ""}
            onChange={(e) => handleChange("field_produce", e.target.value)}
            className="w-full border border-gray-300 rounded-lg p-2.5 text-sm"
            required={activityFields?.find((f: any) => f.name === "field_produce")?.required}
            disabled={disabled}
          />
        </div>
      </div>

      <div className="grid grid-cols-10 gap-4 pb-4">
        {unit === "kg" ? (
          <div className='col-span-3'>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Quantity {activityFields?.find((f: any) => f.name === "quantity")?.required && <span className="text-red-500">*</span>}
            </label>
            <div className='flex border border-gray-300 rounded-lg'>
              <div className='border-r border-gray-200 flex items-center'>
                <span className='text-xs text-gray-400 pl-1 pr-1'>Kilo</span>
                <input
                  type="text"
                  value={formData["quantity_kg"] || ""}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (/^\d*$/.test(value) || value === "") {
                      handleChange("quantity_kg", value);
                      // Update total quantity field
                      const kg = parseFloat(value || "0");
                      const gm = parseFloat(formData["quantity_gm"] || "0");
                      const total = kg + gm / 1000;
                      handleChange("quantity", total.toString());
                    }
                  }}
                  className="w-full rounded-l-lg p-2.5 text-sm focus:outline-none"
                  required={activityFields?.find((f: any) => f.name === "quantity")?.required}
                  disabled={disabled}
                />
              </div>
              <div className='flex items-center'>
                <span className='text-xs text-gray-400 pl-1 pr-1'>Gram</span>
                <input
                  type="text"
                  value={formData["quantity_gm"] || ""}
                  onChange={(e) => {
                    const value = e.target.value;
                    if ((/^\d*$/.test(value) && parseInt(value) < 1000) || value === "") {
                      handleChange("quantity_gm", value);
                      // Update total quantity field
                      const kg = parseFloat(formData["quantity_kg"] || "0");
                      const gm = parseFloat(value || "0");
                      const total = kg + gm / 1000;
                      handleChange("quantity", total.toString());
                    }
                  }}
                  className="w-full rounded-r-lg p-2.5 text-sm focus:outline-none"
                  disabled={disabled}
                />
              </div>
            </div>
          </div>
        ) : (
          <div key="quantity" className="col-span-3">
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Quantity {activityFields?.find((f: any) => f.name === "quantity")?.required && <span className="text-red-500">*</span>}
            </label>
            <input
              type="text"
              value={formData["quantity"] || ""}
              onChange={(e) => {
                const value = e.target.value;
                if (/^\d*$/.test(value) || value === "") {
                  handleQuantityChange(value);
                }
              }}
              className="w-full border border-gray-300 rounded-lg p-2.5 text-sm"
              required={activityFields?.find((f: any) => f.name === "quantity")?.required}
              disabled={disabled}
            />
          </div>
        )}
        <div key="unit" className="col-span-2">
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Unit {activityFields?.find((f: any) => f.name === "unit")?.required && <span className="text-red-500">*</span>}
          </label>
          <select
            value={formData["unit"]}
            onChange={(e) => {
              const newUnit = e.target.value;
              const oldUnit = formData["unit"];

              // Clear quantity when switching units
              if (oldUnit !== newUnit) {
                handleChange("quantity", "");
                handleChange("quantity_kg", "");
                handleChange("quantity_gm", "");
              }

              handleChange("unit", newUnit);
            }}
            className="w-full border border-gray-300 rounded-lg p-2.5 text-sm"
            required={activityFields?.find((f: any) => f.name === "unit")?.required}
            disabled={disabled}
          >
            {activityFields?.find((f: any) => f.name === "unit")?.options?.map((option: string) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </div>
        <div key="variety" className="col-span-5">
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Variety {activityFields?.find((f: any) => f.name === "variety")?.required && <span className="text-red-500">*</span>}
          </label>
          <input
            type="text"
            value={formData["variety"] || ""}
            onChange={(e) => handleChange("variety", e.target.value)}
            className="w-full border border-gray-300 rounded-lg p-2.5 text-sm"
            required={activityFields?.find((f: any) => f.name === "variety")?.required}
            disabled={disabled}
          />
        </div>
      </div>

      <div key="optional_field" className='pb-4'>
        <label className="block text-sm font-semibold text-gray-700 mb-1">
          OF
        </label>
        <input
          type="text"
          value={formData["optional_field"] || ""}
          onChange={(e) => handleChange("optional_field", e.target.value)}
          className="w-full border border-gray-300 rounded-lg p-2.5 text-sm"
          required={activityFields?.find((f: any) => f.name === "optional_field")?.required}
          disabled={disabled}
        />
      </div>

      <div key="remark" className='pb-4'>
        <label className="block text-sm font-semibold text-gray-700 mb-1">
          Remark {activityFields?.find((f: any) => f.name === "remark")?.required && <span className="text-red-500">*</span>}
        </label>
        <textarea
          value={formData["remark"] || ""}
          onChange={(e) => handleChange("remark", e.target.value)}
          className="w-full border border-gray-300 rounded-lg p-2.5 text-sm"
          rows={4}
          required={activityFields?.find((f: any) => f.name === "remark")?.required}
          disabled={disabled}
        />
      </div>
      <div key="picture" className="col-span-1">
        <label className="block text-sm font-semibold text-gray-700 mb-1">
          Picture (Only one image file can be uploaded.) {activityFields?.find((f: any) => f.name === "picture")?.required && <span className="text-red-500">*</span>}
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
              required={activityFields?.find((f: any) => f.name === "picture")?.required && !formData["picture"]}
              disabled={disabled}
            />
            <FileImage className="w-10 h-10 text-gray-400 mb-2" />
            <p className="text-sm text-gray-600">Drag and drop or click to upload</p>
            <p className="text-xs text-gray-400">Only image files are allowed</p>
          </div>
        )}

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

export default HarvestActivity;