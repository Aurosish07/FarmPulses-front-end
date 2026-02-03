import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/router";
import { Eye, EyeOff, Mail, Lock } from "lucide-react";
import axios from "axios";

const Login = () => {
  const router = useRouter();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const [errors, setErrors] = useState({ email: "", password: "", api: "" });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const newErrors = { ...errors };

    if (name === "email") {
      if (!value) {
        newErrors.email = "Email is required.";
      } else if (!/\S+@\S+\.\S+/.test(value)) {
        newErrors.email = "Please enter a valid email address.";
      } else {
        newErrors.email = "";
      }
    }

    if (name === "password") {
      if (!value) {
        newErrors.password = "Password is required.";
      } else if (value.length < 5) {
        newErrors.password = "Password must be at least 6 characters.";
      } else {
        newErrors.password = "";
      }
    }

    setErrors(newErrors);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const NEXT_PUBLIC_API_URL = process.env.NEXT_PUBLIC_API_URL;

      const response = await axios.post(
        `${NEXT_PUBLIC_API_URL}/login/`,
        formData
      );

      const { access, role } = response?.data;
      if (role === "admin") {
        localStorage.setItem("authToken", access);
        window.location.href = "/select-farm";
      } else {
        setErrors((prevErrors) => ({
          ...prevErrors,
          api: "You are not authorized.",
        }));
      }
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.error ||
        "Something went wrong. Please try again.";
      setErrors((prevErrors) => ({
        ...prevErrors,
        api: errorMessage,
      }));
    }
  };

  return (
    <div className="bg-[#dbefe5] min-h-screen flex items-center justify-center px-2">
      <div className="flex flex-col md:flex-row bg-white md:h-[90vh] w-full max-w-4xl rounded-3xl overflow-hidden shadow-lg">
        <div className="w-full md:w-1/2 flex flex-col justify-center items-center p-6 md:p-10 relative">
        <div className="w-full flex justify-center md:block">
          <Image
            src="/images/shyam-vatika.png"
            alt="Farm"
            width={160}
            height={40}
            className="mb-2 md:absolute md:top-16"
          />
        </div>
          <h1 className="text-2xl md:text-3xl font-bold text-[#405349] py-5 text-center md:text-left">
            Login to continue
          </h1>
          {errors.api && (
            <div className="mt-4 rounded-md bg-red-100 p-3 text-sm text-red-600">
              {errors.api}
            </div>
          )}
          <form className="w-full max-w-xs space-y-4" onSubmit={handleSubmit}>
            <div className="relative">
              <label className="block text-gray-500 text-sm my-2">Email</label>
              <div className="flex items-center border rounded-md border-green-600 bg-white">
                <input
                  type="text"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className="w-full p-2 pl-4 border-none rounded-md text-sm focus:outline-0"
                  required
                  placeholder="Enter your email"
                />
                <Mail className="text-green-500 mr-4" size={20} />
              </div>
              {errors.email && (
                <p className="mt-1 text-sm text-red-500">{errors.email}</p>
              )}
            </div>

            <div className="relative">
              <label className="text-gray-500 text-sm my-2">Password</label>
              <div className="flex items-center border rounded-md border-green-600 bg-white">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className="w-full p-2 pl-4 border-none rounded-md text-sm focus:outline-0"
                  required
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className=" text-gray-500 mr-4"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
                <Lock className="text-green-500 mr-4" size={20} />
              </div>
              {errors.password && (
                <p className="mt-1 text-sm text-red-500">{errors.password}</p>
              )}
            </div>

            <div className="flex flex-col md:flex-row items-center justify-between text-sm text-gray-600 gap-2 md:gap-0">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => setIsChecked(!isChecked)}
                  className="hidden"
                />

                <div
                  className={`w-5 h-5 border rounded-md flex items-center justify-center transition-all duration-200 ${
                    isChecked
                      ? "bg-green-600 border-green-600"
                      : "border-green-600"
                  }`}
                >
                  {isChecked && (
                    <svg
                      className="w-4 h-4 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M5 12l4 4L19 7" />
                    </svg>
                  )}
                </div>

                <span className="text-gray-600 text-sm">Remember me</span>
              </label>

              <a href="#" className="text-green-600 hover:underline">
                Forgot Password?
              </a>
            </div>
            <button
              type="submit"
              className="w-full p-3 bg-green-600 text-white rounded-md hover:bg-green-700 flex items-center justify-center gap-2 transition-colors duration-200"
            >
              Login
            </button>
            <p className="text-xs text-gray-500 text-center mt-3">
              By logging in, you agree to our{" "}
              <a href="#" className="text-green-600 hover:underline">
                Terms & Conditions
              </a>{" "}
              and{" "}
              <a href="#" className="text-green-600 hover:underline">
                Privacy Policy
              </a>
            </p>
          </form>
        </div>

        <div className="w-full md:w-1/2 flex flex-col justify-center items-center bg-[#405349] text-white p-6 md:p-8">
          <Image
            src="/images/farm-graphics.png"
            alt="Farm"
            width={220}
            height={220}
            className="mb-4 md:mb-6"
          />
          <div className="text-center">
            <h2 className="text-xl md:text-3xl font-semibold">
              Welcome to Shyam Gayatri Vatika
            </h2>
            <p className="text-xs md:text-sm mt-2 text-gray-300">
              Manage your farm activities efficiently and track your progress.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
