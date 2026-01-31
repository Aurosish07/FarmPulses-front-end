import { useRouter } from "next/router";
import { AppProps } from "next/app";
import "@/styles/globals.css";
import { AuthGuard } from "../../utils/AuthGuard";
import { FarmProvider } from "@/context/FarmContext";
import { useState, useEffect } from "react";

function MyApp({ Component, pageProps }: AppProps) {
  const router = useRouter();
  const excludeLayout = ["/login", "/select-farm"];
  const [user, setUser] = useState({
    name: "",
    avatar: "",
  });

  useEffect(() => {
    // Fetch user data here. Replace with your actual data fetching logic.
    const fetchUser = async () => {
      // Example:
      const userData = {
        name: "John Doe",
        avatar: "/images/avatar.png",
      };
      setUser(userData);
    };

    fetchUser();
  }, []);

  return (
    <AuthGuard>
      <FarmProvider>
        {excludeLayout.includes(router.pathname) ? (
          <Component {...pageProps} />
        ) : (
            <Component {...pageProps} />
        )}
      </FarmProvider>
    </AuthGuard>
  );
}

export default MyApp;
