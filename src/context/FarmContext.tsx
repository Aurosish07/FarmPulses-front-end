import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export interface Farm {
    id: number;
    name: string;
    location?: string;
    address?: string;
    state?: string;
    city?: string;
    country?: string;
    pincode?: string;
    latitude?: number;
    longitude?: number;
    plus_code?: string;
    area?: number;
    borewells_count?: number;
    has_electricity?: boolean;
}

interface FarmContextType {
    farms: Farm[];
    selectedFarm: Farm | null;
    loading: boolean;
    selectFarm: (farm: Farm) => void;
    setFarms: React.Dispatch<React.SetStateAction<Farm[]>>;
}

export const FarmContext = createContext<FarmContextType | null>(null);

interface FarmProviderProps {
    children: ReactNode;
}

export const FarmProvider = ({ children }: FarmProviderProps) => {
    const [selectedFarm, setSelectedFarm] = useState<Farm | null>(null);
    const [farms, setFarms] = useState<Farm[]>([]);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        const storedFarm = localStorage.getItem("selectedFarm");
        if (storedFarm) {
            setSelectedFarm(JSON.parse(storedFarm));
        }

        const storedFarms = localStorage.getItem("farms");
        if (storedFarms) {
            setFarms(JSON.parse(storedFarms));
        }
        setLoading(false);
    }, []);

    const selectFarm = (farm: Farm) => {
        setSelectedFarm(farm);
        localStorage.setItem("selectedFarm", JSON.stringify(farm));
        console.log("selectFarm localStorage set to:", farm);
    };

    const updateFarms: React.Dispatch<React.SetStateAction<Farm[]>> = (value) => {
        if (typeof value === "function") {
          setFarms((prevFarms) => {
            const result = (value as (prev: Farm[]) => Farm[])(prevFarms);
            localStorage.setItem("farms", JSON.stringify(result));
            return result;
          });
        } else {
          setFarms(value);
          localStorage.setItem("farms", JSON.stringify(value));
        }
      };
      

    return (
        <FarmContext.Provider value={{ farms, selectedFarm, loading, selectFarm, setFarms: updateFarms }}>
            {children}
        </FarmContext.Provider>
    );
};

export const useFarm = (): FarmContextType => {
    const context = useContext(FarmContext);
    if (!context) {
        throw new Error("useFarm must be used within a FarmProvider");
    }
    return context;
};
