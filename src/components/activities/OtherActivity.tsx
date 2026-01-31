import React from 'react';
import CustomCheckbox from '@/components/CustomCheckbox';

interface OtherActivityProps {
  formData: Record<string, any>;
  handleChange: (field: string, value: any) => void;
  activityFields: any;
  disabled?: boolean;
  date?: boolean;
}

const OtherActivity: React.FC<OtherActivityProps> = ({ formData, handleChange, activityFields, disabled, date }) => {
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

      <div key="activity">
        <label className="block text-sm font-semibold text-gray-700 mb-1">
          Activity  {activityFields.find((f: any) => f.name === "activity")?.required && (
            <span className="text-red-500">*</span>
          )}
        </label>
        <div className=" grid grid-cols-3 border border-gray-300 ">
          {activityFields.find((f: any) => f.name === "activity")?.options?.map((option: string) => (
            <div key={option} className=" items-center grid grid-cols-12 border border-gray-300  p-1">
              <div className='flex items-center col-span-8'>
                {option}
              </div>
              <div className='flex items-center col-span-1'>
                <CustomCheckbox
                  label=""
                  value={option}
                  checked={Array.isArray(formData["activity"]) ? formData["activity"].includes(option) : false}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    const activityName = e.target.value;
                    let updatedActivityNames = Array.isArray(formData["activity"]) ? [...formData["activity"]] : [];

                    if (e.target.checked) {
                      updatedActivityNames.push(activityName);
                    } else {
                      updatedActivityNames = updatedActivityNames.filter((a) => a !== activityName);
                    }

                    handleChange("activity", updatedActivityNames);
                  }}
                  disabled={disabled}
                />
              </div>
            </div>
          ))}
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

export default OtherActivity;