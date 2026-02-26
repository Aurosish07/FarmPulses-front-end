"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Layout from "@/components/Layout";
import axios from "axios";
import { useFarm } from "@/context/FarmContext";
import { ArrowLeft, Calendar, Package, User, MapPin, Hash, Droplet, Clock, FileText, Edit } from "lucide-react";
import Image from "next/image";

const getActivityIconSrc = (activityType: string) => {
  switch (activityType) {
    case "Plantation":
      return "/images/PLANTATION D1.svg";
    case "Harvest":
      return "/images/HARVEST D3.svg";
    case "Nutrient Management":
      return "/images/Nutrient Management TUBE LEAF TEST D3.svg";
    case "Crop Protection":
      return "/images/Crop Protection.svg";
    case "Watering":
      return "/images/WATERING PLANTS D5.svg";
    case "Intercultural":
      return "/images/INTERDCULTURAL D3.svg";
      case "Training and Pruning":
        return "/images/output.svg";
    case "Plant Propagation":
      return "/images/PLANT PROPAGATION D2.svg";
    case "Other":
      return "/images/OTHERS D2.svg";
    default:
      return "";
  }
};

const InfoField = ({ label, value, icon, activityType }: { label: string; value: any; icon?: any; activityType?: string }) => {
  if (!value) return null;
  return (
    <div>
      <label className="text-sm font-medium text-gray-500 flex items-center gap-1">
        {activityType && getActivityIconSrc(activityType) ? (
          <span className="inline-flex items-center justify-center" style={{ width: 46, height: 46, flexShrink: 0 }}>
            <Image src={getActivityIconSrc(activityType)} alt={activityType} width={46} height={46} style={{ objectFit: "contain", width: 46, height: 46 }} />
          </span>
        ) : icon ? (
          icon && React.createElement(icon, { className: "w-4 h-4" })
        ) : null}
        {label}
      </label>
      <p className="text-base text-gray-900 mt-1 font-medium">{value}</p>
    </div>
  );
};

export default function ActivityDetailPage() {
  const [activity, setActivity] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { id } = router.query;
  const { selectedFarm }: any = useFarm();

  useEffect(() => {
    if (id && selectedFarm?.id) {
      fetchActivity();
    }
  }, [id, selectedFarm]);

  const fetchActivity = async () => {
    try {
      setLoading(true);
      const authToken = localStorage.getItem("authToken");
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/activities/${id}/`,
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );
      setActivity(response.data);
    } catch (error) {
      console.error("Error fetching activity:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout title="Activity Detail">
        <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 p-6 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-emerald-200 border-t-emerald-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading activity details...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (!activity) {
    return (
      <Layout title="Activity Detail">
        <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 p-6 flex items-center justify-center">
          <div className="text-center">
            <p className="text-gray-600">No activity found</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Activity Detail">
      <div className="p-4 sm:p-6 max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
          <button
            onClick={() => router.back()}
            className="inline-flex items-center text-gray-600 hover:text-green-600 transition mb-4 sm:mb-0"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back
          </button>
          <button
            onClick={() => router.push(`/activity/${activity.id}/edit`)}
            className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
          >
            <Edit className="w-4 h-4 mr-2" />
            Edit Activity
          </button>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          {/* Header Section */}
          <div className="bg-gradient-to-r from-green-600 to-green-700 px-6 py-8 sm:px-8">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-full bg-white flex items-center justify-center">
                {getActivityIconSrc(activity.activity_type) ? (
                  <Image
                    src={getActivityIconSrc(activity.activity_type)}
                    alt={activity.activity_type}
                    width={46}
                    height={46}
                    style={{ objectFit: "contain", width: 46, height: 46 }}
                  />
                ) : null}
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-white">
                  {activity.activity_type}
                </h1>
                <p className="text-green-100 mt-1 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  {new Date(activity.date).toLocaleDateString("en-GB", { day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
              </div>
            </div>
          </div>

          {/* Content Section */}
          <div className="p-6 sm:p-8">
            {/* Main Activity Details Card */}
            <div className="bg-gray-50 rounded-xl p-6 border border-gray-200 mb-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Activity Details</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Common fields */}
                <InfoField label="Plant Name" value={activity.plant_name} activityType={activity.activity_type} />
                <InfoField label="No. of Plants" value={activity.no_of_plants} activityType={activity.activity_type} />
                <InfoField label="Variety" value={activity.variety} activityType={activity.activity_type} />
                <InfoField label="Vendor" value={activity.vendor} activityType={activity.activity_type} />
                <InfoField label="Planted By" value={activity.planted_by} activityType={activity.activity_type} />
                <InfoField label="External ID" value={activity.external_id} activityType={activity.activity_type} />
                <InfoField label="Plus Code" value={activity.plus_code} activityType={activity.activity_type} />

                {/* Harvest fields */}
                <InfoField label="Field Produce" value={activity.field_produce} activityType={activity.activity_type} />
                <InfoField label="Quantity" value={activity.quantity ? `${activity.quantity} ${activity.unit || ''}` : null} activityType={activity.activity_type} />

                {/* Nutrient Management fields */}
                <InfoField label="Applied On" value={activity.applied_on} activityType={activity.activity_type} />
                {activity.nutrient && Object.keys(activity.nutrient).length > 0 && (
                  <div className="lg:col-span-3">
                    <label className="text-sm font-medium text-gray-500 flex items-center gap-1 mb-2">
                      <Package className="w-4 h-4" />
                      Nutrient
                    </label>
                    <div className="space-y-2">
                      {Object.entries(activity.nutrient).map(([key, values]: [string, any]) => (
                        <div key={key}>
                          <span className="font-semibold text-gray-800">{key}:</span>{' '}
                          <span className="text-gray-900">
                            {Array.isArray(values) ? values.join(', ') : values}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Crop Protection fields */}
                {activity.crop_protection_agent && Object.keys(activity.crop_protection_agent).length > 0 && (
                  <div className="lg:col-span-3">
                    <label className="text-sm font-medium text-gray-500 flex items-center gap-1 mb-2">
                      <Package className="w-4 h-4" />
                      Crop Protection Agent
                    </label>
                    <div className="space-y-2">
                      {Object.entries(activity.crop_protection_agent).map(([key, values]: [string, any]) => (
                        <div key={key}>
                          <span className="font-semibold text-gray-800">{key}:</span>{' '}
                          <span className="text-gray-900">
                            {Array.isArray(values) ? values.join(', ') : values}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Watering fields */}
                <InfoField label="Area" value={activity.area} activityType={activity.activity_type} />

                {/* Intercultural fields */}
                {activity.activity && Object.keys(activity.activity).length > 0 && (
                  <div className="lg:col-span-3">
                    <label className="text-sm font-medium text-gray-500 flex items-center gap-1 mb-2">
                      <FileText className="w-4 h-4" />
                      Activity
                    </label>
                    <div className="space-y-2">
                      {Object.entries(activity.activity).map(([key, values]: [string, any]) => (
                        <div key={key}>
                          <span className="font-semibold text-gray-800">{key}:</span>{' '}
                          <span className="text-gray-900">
                            {Array.isArray(values) ? values.join(', ') : values}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Training and Pruning fields */}
                <InfoField label="Plant Area" value={activity.plant_area} activityType={activity.activity_type} />

                {/* Plant Propagation fields */}
                <InfoField label="Type" value={activity.type} activityType={activity.activity_type} />
                <InfoField label="Number" value={activity.number} activityType={activity.activity_type} />
                <InfoField label="Plant Name (Propagation)" value={activity.plant_name_propagation} activityType={activity.activity_type} />
                <InfoField label="Plant Propagation Type" value={activity.plant_propagation_type} activityType={activity.activity_type} />
              </div>
            </div>

            {/* Notes and Picture Section */}
            {(activity.optional_field || activity.remark || activity.picture) && (
              <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Additional Information</h2>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    {activity.optional_field && (
                      <div>
                        <label className="text-sm font-medium text-gray-500 flex items-center gap-1">
                          <FileText className="w-4 h-4" />
                          Optional Field
                        </label>
                        <p className="text-base text-gray-900 mt-1">{activity.optional_field}</p>
                      </div>
                    )}
                    {activity.remark && (
                      <div>
                        <label className="text-sm font-medium text-gray-500 flex items-center gap-1">
                          <FileText className="w-4 h-4" />
                          Remark
                        </label>
                        <p className="text-base text-gray-900 mt-1 whitespace-pre-wrap">{activity.remark}</p>
                      </div>
                    )}
                  </div>
                  {activity.picture && (
                    <div>
                      <label className="text-sm font-medium text-gray-500 mb-2 block">Activity Picture</label>
                      <img
                        src={activity.picture}
                        alt="Activity"
                        className="rounded-lg border border-gray-300 w-full shadow-sm"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
