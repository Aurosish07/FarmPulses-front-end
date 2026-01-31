interface DeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDelete: () => void;
  message: string;
}

const DeleteModal = ({ isOpen, onClose, onDelete, message }: DeleteModalProps) => {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-[#2a2727bd] bg-opacity-30 backdrop-filter backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
        <div className="px-6 py-4 bg-red-100 border-b border-red-200 rounded-t-lg">
          <h2 className="text-xl font-semibold text-red-700 text-center">
            Confirm Deletion
          </h2>
        </div>
        <div className="p-6">
          <p className="text-gray-600 mb-4">
            {message}
          </p>
          <div className="flex justify-end gap-4">
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 px-4 py-2"
            >
              Cancel
            </button>
            <button
              onClick={onDelete}
              className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeleteModal;