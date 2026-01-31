import React, { useState, useRef } from 'react';
import axios from 'axios';
import Layout from '@/components/Layout';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import { useFarm } from '@/context/FarmContext';
import { ArrowLeft, FileImage } from "lucide-react";

const CreateDailyLogPage = () => {
  const [remark, setRemark] = useState('');
  const [operationField, setOperationField] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [attachments, setAttachments] = useState<
    { file: File; preview: string }[]
  >([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [attachmentError, setAttachmentError] = useState('');
  const topRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { selectedFarm } = useFarm();
  const API_URL = process.env.NEXT_PUBLIC_API_URL || '';

  const handleAttachmentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const maxSizeMB = 5;
    let totalSizeMB = 0;
    let hasOversizedFile = false;
    let oversizedFileName = '';
    let oversizedFileSize = '';

    // Calculate total size of new files
    for (const file of files) {
      const fileSizeMB = file.size / 1024 / 1024;
      totalSizeMB += fileSizeMB;
      
      if (file.size > maxSizeMB * 1024 * 1024) {
        hasOversizedFile = true;
        oversizedFileName = file.name;
        oversizedFileSize = fileSizeMB.toFixed(2);
        break;
      }
    }

    // Calculate total size including existing attachments
    const existingTotalSize = attachments.reduce((total, attachment) => {
      return total + (attachment.file.size / 1024 / 1024);
    }, 0);

    const finalTotalSize = existingTotalSize + totalSizeMB;

    // Check individual file size
    if (hasOversizedFile) {
      setAttachmentError(`File "${oversizedFileName}" (${oversizedFileSize} MB) exceeds the maximum size limit of ${maxSizeMB} MB per file.`);
      // Clear the file input
      e.target.value = '';
      return;
    }

    // Check total combined size
    if (finalTotalSize > maxSizeMB) {
      setAttachmentError(`Total file size cannot be more than ${maxSizeMB} MB. Current total would be ${finalTotalSize.toFixed(2)} MB.`);
      // Clear the file input
      e.target.value = '';
      return;
    }

    // If validation passes, add the files
    const newAttachments = files.map((file: File) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setAttachments([...attachments, ...newAttachments]);
    setAttachmentError(''); // Clear any previous error
  };

  const handleRemoveAttachment = (index: number) => {
    const newAttachments = [...attachments];
    newAttachments.splice(index, 1);
    setAttachments(newAttachments);
    setAttachmentError(''); // Clear error when removing files
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    const maxSizeMB = 5;
    let totalSizeMB = 0;
    let hasOversizedFile = false;
    let oversizedFileName = '';
    let oversizedFileSize = '';

    // Calculate total size of new files
    for (const file of files) {
      const fileSizeMB = file.size / 1024 / 1024;
      totalSizeMB += fileSizeMB;
      
      if (file.size > maxSizeMB * 1024 * 1024) {
        hasOversizedFile = true;
        oversizedFileName = file.name;
        oversizedFileSize = fileSizeMB.toFixed(2);
        break;
      }
    }

    // Calculate total size including existing attachments
    const existingTotalSize = attachments.reduce((total, attachment) => {
      return total + (attachment.file.size / 1024 / 1024);
    }, 0);

    const finalTotalSize = existingTotalSize + totalSizeMB;

    // Check individual file size
    if (hasOversizedFile) {
      setAttachmentError(`File "${oversizedFileName}" (${oversizedFileSize} MB) exceeds the maximum size limit of ${maxSizeMB} MB per file.`);
      return;
    }

    // Check total combined size
    if (finalTotalSize > maxSizeMB) {
      setAttachmentError(`Total file size cannot be more than ${maxSizeMB} MB. Current total would be ${finalTotalSize.toFixed(2)} MB.`);
      return;
    }

    // If validation passes, add the files
    const newAttachments = files.map((file: File) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setAttachments([...attachments, ...newAttachments]);
    setAttachmentError(''); // Clear any previous error
  };

  const handleCreate = async () => {
    const token = localStorage.getItem("authToken");
    if (!token || !selectedFarm) {
      setErrors(['Auth token missing.']);
      topRef.current?.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    if (!remark.trim()) {
      setErrors(['Remark is required.']);
      topRef.current?.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    if (!date) {
      setErrors(['Date is required.']);
      topRef.current?.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append('date', date);
      formData.append('remark', remark);
      formData.append('optional_field', operationField);
      if (attachments.length > 0) {
        attachments.forEach(attachment => {
          formData.append('attachment_files', attachment.file);
        });
      }

      const response = await axios.post(
        `${API_URL}/farms/${selectedFarm.id}/dailylogs/`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      if (response.status === 201) {
        toast.success('Daily log created successfully!', {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
        });
        router.push('/daily-log');
      } else {
        setErrors(['Failed to create daily log.']);
        topRef.current?.scrollIntoView({ behavior: 'smooth' });
      }
    } catch (err: any) {
      const errorMsg =
        err.response?.data?.error || 'Failed to create daily log.';
      setErrors([errorMsg]);
      topRef.current?.scrollIntoView({ behavior: 'smooth' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="Add Daily Log">
      <div className="p-2 sm:p-4 md:p-6 max-w-4xl mx-auto" ref={topRef}>
        <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6 border border-gray-100">
          <div className="flex flex-col sm:grid sm:grid-cols-5 items-start sm:items-center gap-2 sm:gap-0">
            <div className="col-span-1">
              <button
                onClick={() => router.back()}
                className="inline-flex items-center text-gray-600 hover:text-green-600 transition text-sm"
              >
                <ArrowLeft className="w-4 h-4 mr-1" />
                Back
              </button>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-800 sm:col-span-3 sm:text-center mb-4 sm:mb-6">
              Add Daily Log
            </h1>
          </div>

          {errors.length > 0 && (
            <ul className="mb-4 text-red-600 text-sm list-disc list-inside">
              {errors.map((error, i) => (
                <li key={i}>{error}</li>
              ))}
            </ul>
          )}

          <div className="space-y-4 sm:space-y-5">
            <div>
              <label htmlFor="log-date" className="block text-sm font-semibold text-gray-700 mb-1">
                Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                id="log-date"
                value={date}
                max={new Date().toISOString().split("T")[0]}
                onChange={(e) => setDate(e.target.value)}
                className="block w-full px-3 sm:px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-green-400 focus:outline-none text-sm sm:text-base"
              />
            </div>

            <div>
              <label htmlFor="operationField" className="block text-sm font-semibold text-gray-700 mb-1">
                OF
              </label>
              <input
                id="operationField"
                type="text"
                value={operationField}
                onChange={(e) => setOperationField(e.target.value)}
                className="block w-full px-3 sm:px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-green-400 focus:outline-none text-sm sm:text-base"
              />
            </div>

            <div>
              <label htmlFor="date_remark" className="block text-sm font-semibold text-gray-700 mb-1">
                Remark <span className="text-red-500">*</span>
              </label>
              <textarea
                id="remark"
                value={remark}
                onChange={(e) => setRemark(e.target.value)}
                rows={4}
                className="block w-full px-3 sm:px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-green-400 focus:outline-none text-sm sm:text-base"
              />
            </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Attachments <span className="text-xs text-gray-500">(more than 1 Image, PDF, Doc file can be uploaded, max 5MB total)</span>
            </label>
            <div
              onDragOver={(e) => e.preventDefault()}
              onDragEnter={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleDrop(e);
              }}
              className="relative flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg p-6 bg-white hover:bg-gray-50 transition-colors cursor-pointer text-center"
            >
              <input
                type="file"
                multiple
                accept=".jpg,.jpeg,.png,.gif,.bmp,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip,.rar,.7z,.csv"
                onChange={handleAttachmentChange}
                className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
              />

              <FileImage className="w-10 h-10 text-gray-400 mb-2" />
              <p className="text-sm text-gray-600">Drag and drop or click to upload</p>
              <p className="text-xs text-gray-400">Images, PDFs, Docs, Excel, ZIPs, etc.</p>
            </div>

            {/* File size error message display */}
            {attachmentError && (
              <p className="text-red-600 font-bold text-sm mt-2">
                {attachmentError}
              </p>
            )}

            {/* Show current total file size */}
            {attachments.length > 0 && (
              <p className="text-xs text-gray-500 mt-2">
                Current total size: {(attachments.reduce((total, attachment) => total + attachment.file.size, 0) / 1024 / 1024).toFixed(2)} MB / 5 MB
              </p>
            )}

            {/* Attachment Previews */}
            {attachments.length > 0 && (
              <div className="mt-3">
                <h3 className="text-sm font-semibold text-gray-700 mb-2">
                  Attachment Previews
                </h3>
                <div className="flex flex-wrap gap-2">
                  {attachments.map((attachment, index) => (
                    <div key={index} className="w-24 relative">
                      {attachment.file.type === 'application/pdf' ? (
                        <img
                          src="/images/pdf.png"
                          alt={attachment.file.name}
                          className="w-full h-24 object-contain rounded-md border border-gray-200"
                        />
                      ) : (
                        <img
                          src={attachment.preview}
                          alt={attachment.file.name}
                          className="w-full h-24 object-cover rounded-md border border-gray-200"
                        />
                      )}
                      <button
                        onClick={() => handleRemoveAttachment(index)}
                        className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs shadow-md"
                      >
                        ×
                      </button>
                      <p className="text-xs text-gray-500 mt-1 truncate">{attachment.file.name}</p>
                      <p className="text-xs text-gray-400">
                        {(attachment.file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

            <button
              onClick={handleCreate}
              disabled={loading}
              type="submit"
              className="w-full text-white bg-green-700 hover:bg-green-800 focus:ring-4 focus:outline-none focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-green-700 dark:hover:bg-green-700 dark:focus:ring-green-800"
            >
              {loading ? 'Adding...' : 'Add Daily Log'}
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default CreateDailyLogPage;