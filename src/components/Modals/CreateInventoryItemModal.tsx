import { useState } from "react";
import { Save, X } from "lucide-react";

interface CreateInventoryItemProps {
  onClose: () => void;
  onSubmit: (item: any) => void;
}

export default function CreateInventoryItemModal({ onClose, onSubmit }: CreateInventoryItemProps) {
  const [form, setForm] = useState({
    name: "",
    size: "",
    category: "consumable",
    subcategory: "",
  });

  const [error, setError] = useState("");
  const [subcategories, setSubcategories] = useState(["Organic", "Chemical", "Natural"]);
  const [filteredSubcategories, setFilteredSubcategories] = useState<string[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [createNewOption, setCreateNewOption] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });

    if (name === "subcategory") {
      if (!value) {
        setShowDropdown(false);
        return;
      }

      const matchingSubcategories = subcategories.filter((sub) =>
        sub.toLowerCase().includes(value.toLowerCase())
      );

      setFilteredSubcategories(matchingSubcategories);
      setCreateNewOption(!matchingSubcategories.includes(value));
      setShowDropdown(true);
    }
  };

  const handleSelectSubcategory = (subcategory: string) => {
    setForm({ ...form, subcategory });
    setShowDropdown(false);
  };

  const handleAddSubcategory = () => {
    if (form.subcategory && !subcategories.includes(form.subcategory)) {
      setSubcategories([...subcategories, form.subcategory]);
    }
    setShowDropdown(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.size || (form.category === "consumable" && !form.subcategory)) {
      setError("All fields are required!");
      return;
    }

    if (createNewOption) {
      handleAddSubcategory();
    }

    onSubmit(form);
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-20 backdrop-blur-sm">
      <div className="bg-white p-6 rounded-lg shadow-lg max-w-md w-full mx-4 relative">
        <h2 className="text-2xl font-bold mb-4">Add Inventory Item</h2>

        {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Item Name"
            className="w-full p-2 border rounded"
          />
          <input
            type="text"
            name="size"
            value={form.size}
            onChange={handleChange}
            placeholder="Size (e.g., 50kg, Medium)"
            className="w-full p-2 border rounded"
          />
          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            className="w-full p-2 border rounded"
          >
            <option value="consumable">Consumable</option>
            <option value="non-consumable">Non-Consumable</option>
          </select>

          {form.category === "consumable" && (
            <div className="relative">
              <input
                type="text"
                name="subcategory"
                value={form.subcategory}
                onChange={handleChange}
                placeholder="Subcategory"
                className="w-full p-2 border rounded"
                autoComplete="off"
              />

              {/* Dropdown */}
              {showDropdown && (
                <ul className="absolute w-full bg-white border rounded shadow-lg mt-1 max-h-40 overflow-auto z-50">
                  {filteredSubcategories.map((sub) => (
                    <li
                      key={sub}
                      onClick={() => handleSelectSubcategory(sub)}
                      className="p-2 hover:bg-gray-100 cursor-pointer"
                    >
                      {sub}
                    </li>
                  ))}
                  {createNewOption && (
                    <li
                      onClick={handleAddSubcategory}
                      className="p-2 bg-green-100 hover:bg-green-200 cursor-pointer"
                    >
                      + Add new: "{form.subcategory}"
                    </li>
                  )}
                </ul>
              )}
            </div>
          )}

          <button type="submit" className="w-full bg-green-600 text-white p-2 rounded flex items-center justify-center">
            <Save size={18} className="mr-2" /> Save
          </button>
        </form>

        <button onClick={onClose} className="absolute top-2 right-2 text-gray-500 hover:text-gray-700">
          <X size={18} />
        </button>
      </div>
    </div>
  );
}
