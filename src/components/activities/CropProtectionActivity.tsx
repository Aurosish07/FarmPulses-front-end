import React, { useEffect } from 'react';
import CustomCheckbox from '@/components/CustomCheckbox';

interface CropProtectionActivityProps {
  formData: Record<string, any>;
  handleChange: (field: string, value: any) => void;
  activityFields: any;
  previewUrls: Record<string, string | null>;
  disabled?: boolean;
  date?: boolean;
}

const CropProtectionActivity: React.FC<CropProtectionActivityProps> = ({ formData, handleChange, activityFields, previewUrls, disabled, date }: CropProtectionActivityProps) => {
  const handleAgentChange = (value: any) => {
    handleChange("crop_protection_agent", value);
  }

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

      <div className=''>
        <div key="crop_protection_agent" className='col-span-5'>
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Crop Protection Agent {activityFields.find((f: any) => f.name === "crop_protection_agent")?.required && <span className="text-red-500">*</span>}
          </label>

          <div className="grid grid-cols-3 gap-2">
            {activityFields.find((f: any) => f.name === "crop_protection_agent")?.options?.map((option: string) => (
              <label key={option} className=" items-center gap-2 grid grid-cols-10">
                <div className='flex items-center col-span-4'>
                  {option}
                </div>
                <div className='flex items-center col-span-1'>
                  <CustomCheckbox
                    label=""
                    value={option}
                    checked={
                      typeof formData["crop_protection_agent"] === "string" && formData["crop_protection_agent"] !== ""
                        ? JSON.parse(formData["crop_protection_agent"]).includes(option)
                        : Array.isArray(formData["crop_protection_agent"])
                        ? formData["crop_protection_agent"].includes(option)
                        : false
                    }
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                      const agent = e.target.value;
                      let updatedAgents = Array.isArray(formData["crop_protection_agent"]) ? [...formData["crop_protection_agent"]] : [];

                      if (e.target.checked) {
                        updatedAgents.push(agent);
                      } else {
                        updatedAgents = updatedAgents.filter((a) => a !== agent);
                      }

                      handleAgentChange(updatedAgents);
                    }}
                    disabled={disabled}
                  />
                </div>
              </label>
            ))}
          </div>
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

export default CropProtectionActivity;