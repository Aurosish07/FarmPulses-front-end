import { useRouter } from "next/router";
import { useState, useEffect } from "react";
import axios from "axios";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [selectedFarm, setSelectedFarm] = useState(null);

  useEffect(() => {
    const validateToken = async () => {
      const token = localStorage.getItem("authToken");
      const selectedFarmString = localStorage.getItem("selectedFarm");
      const selectedFarm = selectedFarmString ? JSON.parse(selectedFarmString) : null;
      const isLoginPage = router.pathname === "/login";
      const isSelectFarmPage = router.pathname === "/select-farm";

      if (!token) {
        if (!isLoginPage) {
          router.push("/login");
        } else {
          setLoading(false);
        }
        return;
      }

      if (!selectedFarm?.id && !isSelectFarmPage) {
        router.push("/select-farm");
        return;
      }

      try {
        const NEXT_PUBLIC_API_URL = process.env.NEXT_PUBLIC_API_URL;
        const response = await axios.get(`${NEXT_PUBLIC_API_URL}/verify/`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
      
        if (isLoginPage) {
          router.push("/dashboard");
        } else {
          setLoading(false);
        }
      } catch (error: any) {
        if (error.response?.status === 401) {
          console.warn("Invalid or expired token. Redirecting to login.");
        } else {
          console.error("Unexpected error:", error.message);
        }
        localStorage.removeItem("authToken");
        router.push("/login");
      }
      
    };

    validateToken();
  }, [router, selectedFarm]);

  if (loading) {
    return null;
  }

  return <>{children}</>;
}