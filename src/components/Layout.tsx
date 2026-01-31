import { useState, ReactNode, useEffect } from "react";
import axios from "axios";
import Link from "next/link";
import { useRouter } from "next/router";
import Head from "next/head";

// Import all custom icons with correct file names
import AttendanceIcon from "./Icons/AttendanceIcon";
import ActivityIcon from "./Icons/ActivityIcon";
import DailyLogIcon from "./Icons/DailyLogIcon";
import DashboardIcon from "./Icons/DashboardIcon";
import PeopleIcon from "./Icons/PeopleIcon";
import TaskListIcon from "./Icons/TaskListIcon";
import TransactionsIcon from "./Icons/TransactionsIcon";
import ViewMyFarmIcon from "./Icons/ViewMyFarmIcon";
import InventoryIcon from "./Icons/InventoryIcon";

import {
  ChevronLeft,
  ChevronRight,
  Tractor,
  Contact,
  Menu,
  X,
  Shield,
} from "lucide-react";
import { useFarm } from "@/context/FarmContext";
import Image from "next/image";
interface SubMenuItem {
  name: string;
  href: string;
  isSeparator: boolean;
}

interface MenuItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ size?: number }>;
  subItems?: SubMenuItem[]; // 👈 optional submenu
}

interface MenuGroup {
  title: string;
  items: MenuItem[];
}

const menuGroups: MenuGroup[] = [
  {
    title: "",
    items: [{ name: "Dashboard", href: "/dashboard", icon: DashboardIcon }],
  },
  {
    title: "Daily Activity",
    items: [
      {
        name: "Activity",
        href: "/activity",
        icon: ActivityIcon,
        subItems: [
          { name: "Add", href: "/activity/create", isSeparator: false },
          { name: "View", href: "/activity", isSeparator: false },
        ],
      },
      {
        name: "Attendance",
        href: "/attendance",
        icon: AttendanceIcon,
        subItems: [
          { name: "Mark & Report", href: "/attendance", isSeparator: false },
        ],
      },
      {
        name: "Daily Log",
        href: "/daily-log",
        icon: DailyLogIcon,
        subItems: [
          { name: "Add", href: "/daily-log/create", isSeparator: false },
          { name: "View", href: "/daily-log", isSeparator: false },
        ],
      },
      {
        name: "Task",
        href: "/tasks",
        icon: TaskListIcon,
        subItems: [
          { name: "Add", href: "/tasks/create", isSeparator: false },
          { name: "View", href: "/tasks", isSeparator: false },
        ],
      },
      {
        name: "Transaction",
        href: "/transactions",
        icon: TransactionsIcon,
        subItems: [
          {
            name: "Add Income",
            href: "/transactions/create?type=income",
            isSeparator: false,
          },
          {
            name: "View Income",
            href: "/transactions?type=income",
            isSeparator: false,
          },
          { name: "separator", href: "#", isSeparator: true },
          {
            name: "Add Expense",
            href: "/transactions/create?type=expense",
            isSeparator: false,
          },
          {
            name: "View Expense",
            href: "/transactions?type=expense",
            isSeparator: false,
          },
        ],
      },
    ],
  },
  {
    title: "Inventory Management",
    items: [
      {
        name: "Inventory",
        href: "/inventory",
        icon: InventoryIcon,
        subItems: [
          {
            name: "Add Consumable",
            href: "/inventory/create?type=consumable",
            isSeparator: false,
          },
          {
            name: "View Consumable",
            href: "/inventory?type=consumable",
            isSeparator: false,
          },
          { name: "separator", href: "#", isSeparator: true },
          {
            name: "Add Non-Consumable",
            href: "/inventory/create?type=non_consumable",
            isSeparator: false,
          },
          {
            name: "View Non-Consumable",
            href: "/inventory?type=non_consumable",
            isSeparator: false,
          },
        ],
      },
    ],
  },
  {
    title: "Contact Management",
    items: [
      {
        name: "Contact",
        href: "/contacts",
        icon: PeopleIcon,
        subItems: [
          { name: "Add", href: "/contacts/create", isSeparator: false },
          { name: "View", href: "/contacts", isSeparator: false },
        ],
      },
    ],
  },
  {
    title: "My Farm",
    items: [
      { name: "View My Farm", href: "/farm-view", icon: ViewMyFarmIcon },
      { name: "Switch Farm", href: "/select-farm", icon: ViewMyFarmIcon },
    ],
  },
  {
    title: "Farm Setup",
    items: [
      {
        name: "Farm",
        href: "/farms",
        icon: ViewMyFarmIcon,
        subItems: [
          { name: "Add", href: "/farms/create", isSeparator: false },
          { name: "View", href: "/farms", isSeparator: false },
        ],
      },
      {
        name: "User",
        href: "/users",
        icon: PeopleIcon,
        subItems: [
          { name: "Add", href: "/users/create", isSeparator: false },
          { name: "View", href: "/users", isSeparator: false },
        ],
      },
      {
        name: "Role Management",
        href: "/users/permissions",
        icon: Shield,
      },
    ],
  },
];

interface LayoutProps {
  children: ReactNode;
  title?: string;
}

const Layout = ({ children, title }: LayoutProps) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [user, setUser] = useState<{
    name: string;
    email: string;
    avatar?: string;
  } | null>(null);
  const [openMenus, setOpenMenus] = useState<{ [key: string]: boolean }>({});

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = localStorage.getItem("authToken");
        const response = await axios.get(
          process.env.NEXT_PUBLIC_API_URL + "/users/me/",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        setUser({
          name: response.data.name || "",
          email: response.data.email || "",
          avatar: response.data.avatar,
        });
      } catch (error) {
        console.error("Error fetching user data:", error);
      }
    };

    fetchUser();
  }, []);

  const toggleMenu = (menuName: string) => {
    setOpenMenus((prev) => {
      const isCurrentlyOpen = prev[menuName];

      // If closing the menu, just close it
      if (isCurrentlyOpen) {
        return { ...prev, [menuName]: false };
      }

      // If opening a menu, close all others except those that contain the active route
      const newOpenMenus: { [key: string]: boolean } = {};

      // Check which menus should remain open because they contain the active route
      menuGroups.forEach((group) => {
        group.items.forEach((item) => {
          const shouldStayOpen = item.subItems?.some((sub) => {
            const subPath = sub.href.split("?")[0];
            return (
              router.pathname === subPath || router.asPath.startsWith(subPath)
            );
          });

          if (shouldStayOpen) {
            newOpenMenus[item.name] = true;
          }
        });
      });

      // Open the clicked menu
      newOpenMenus[menuName] = true;

      return newOpenMenus;
    });
  };

  const { selectedFarm } = useFarm();
  const router = useRouter();

  useEffect(() => {
    menuGroups.forEach((group) => {
      group.items.forEach((item) => {
        // Check if current path matches any submenu item (including query params)
        const shouldBeOpen = item.subItems?.some((sub) => {
          const subPath = sub.href.split("?")[0]; // Get base path without query
          return (
            router.pathname === subPath ||
            router.asPath.startsWith(sub.href.split("?")[0])
          );
        });

        if (shouldBeOpen) {
          setOpenMenus((prev) => ({ ...prev, [item.name]: true }));
        }
      });
    });
  }, [router.pathname, router.asPath]);

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    router.push("/login");
  };

  return (
    <div className="h-screen flex flex-col">
      <Head>
        <title>{title ? `${title}` : "Shyam Vatika"}</title>
      </Head>
      <header className="w-full h-16 bg-white shadow-md flex items-center px-4 md:px-6 justify-between relative">
        <div className="flex items-center">
          {/* Mobile hamburger menu */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-gray-700 hover:text-black hover:bg-gray-100 transition mr-2"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>


          {/* Temporary text instead of logo */}
          <span className="mb-2 hidden sm:block text-xl font-bold text-emerald-700 tracking-wide select-none">
            Farm Pulses
          </span>

          {/* Desktop collapse button */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden md:block ml-4 p-2 rounded-full text-gray-700 hover:text-black transition group"
          >
            {collapsed ? <ChevronRight size={24} /> : <ChevronLeft size={24} />}
          </button>
        </div>

        {/* Center: Farm Name only */}
        <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 flex items-center">
          <span className="text-base md:text-xl font-bold text-gray-800 truncate max-w-xs md:max-w-md text-center">
            {selectedFarm?.name || "Your Farm"}
          </span>
        </div>

        <div className="flex items-center space-x-2 md:space-x-6">

          <div className="relative">
            <button
              onClick={() => setProfileMenuOpen(!profileMenuOpen)}
              className="flex items-center space-x-2 p-2 rounded-full text-gray-700 hover:text-black transition"
            >
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-semibold text-sm">
                {user
                  ? (() => {
                      const nameParts = user.name.trim().split(" ");
                      const initials =
                        nameParts.length >= 2
                          ? `${nameParts[0][0]}${
                              nameParts[nameParts.length - 1][0]
                            }`
                          : nameParts[0]?.[0] || "U";
                      return initials.toUpperCase();
                    })()
                  : "U"}
              </div>
              <span className="text-xs md:text-sm font-medium hidden md:inline">
                {user?.name || "User"}
              </span>
            </button>

            {profileMenuOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white shadow-lg rounded-md overflow-hidden z-50">
                <Link
                  href="/profile"
                  className="block px-4 py-2 hover:bg-gray-100"
                >
                  My Profile
                </Link>
                <Link
                  href="/settings"
                  className="block px-4 py-2 hover:bg-gray-100"
                >
                  Settings
                </Link>
                <button
                  className="block w-full text-left px-4 py-2 hover:bg-gray-100"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Mobile backdrop overlay */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside
          className={`fixed md:relative inset-y-0 left-0 z-50 h-full p-4 flex flex-col transition-all duration-300 bg-white border-r border-gray-200 text-gray-800 shadow-lg md:shadow-sm overflow-y-auto scrollbar-hide
                  ${
                    mobileMenuOpen
                      ? "translate-x-0"
                      : "-translate-x-full md:translate-x-0"
                  }
                  ${collapsed ? "md:w-20" : "md:w-64"}
                  w-64`}
        >
          {menuGroups.map((group) => (
            <div key={group.title} className="mb-6">
              <h3
                className={`text-gray-500 uppercase text-xs font-semibold px-3 mb-3 tracking-wider transition-all
                  ${collapsed ? "hidden opacity-0" : "block opacity-100"}
                `}
              >
                {group.title}
              </h3>
              <ul className="space-y-1">
                {group.items.map(({ name, href, icon: Icon, subItems }) => (
                  <li key={href} className="relative group">
                    <div
                      onClick={() => {
                        if (subItems) {
                          toggleMenu(name);
                        } else {
                          router.push(href);
                          setMobileMenuOpen(false); // Close mobile menu on navigation
                        }
                      }}
                      className={`flex items-center justify-between p-3 rounded-lg cursor-pointer transition-all duration-200
          ${
            router.pathname.startsWith(href)
              ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md"
              : "hover:bg-gray-100 text-gray-700 hover:text-gray-900"
          }
        `}
                    >
                      <div className="flex items-center">
                        <span className="flex justify-center w-7">
                          {name === "Farm" ? (
                            <Image
                              src="/images/FARM D1.svg"
                              alt="Farm Icon"
                              width={28}
                              height={28}
                            />
                          ) : name === "View My Farm" ? (
                            <Image
                              src="/images/VIEW MY FARM D1.svg"
                              alt="View My Farm Icon"
                              width={28}
                              height={28}
                            />
                          ) : name === "Switch Farm" ? (
                            <Image
                              src="/images/SWITCH D1.svg"
                              alt="Switch Farm Icon"
                              width={28}
                              height={28}
                            />
                          ) : name === "Daily Log" ? (
                            <Image
                              src="/images/DAILY LOG D1.svg"
                              alt="Daily Log Icon"
                              width={28}
                              height={28}
                            />
                          ) : name === "Inventory" ? (
                            <Image
                              src="/images/INVENTORY D2.svg"
                              alt="Inventory Icon"
                              width={28}
                              height={28}
                            />
                          ) : name === "User" ? (
                            <Image
                              src="/images/USER D2.svg"
                              alt="User Icon"
                              width={28}
                              height={28}
                            />
                          ) : (
                            <Icon size={28} />
                          )}
                        </span>
                        <span
                          className={`font-medium text-sm transition-all ml-3 ${
                            collapsed
                              ? "md:hidden md:opacity-0 md:w-0"
                              : "block opacity-100 w-auto"
                          }`}
                        >
                          {name}
                        </span>
                      </div>

                      {!collapsed && subItems && (
                        <ChevronRight
                          size={16}
                          className={`transform transition-transform duration-200 ${
                            openMenus[name] ? "rotate-90" : ""
                          }`}
                        />
                      )}
                    </div>

                    {/* Submenu */}
                    {!collapsed && subItems && openMenus[name] && (
                      <ul className="ml-9 mt-1 space-y-1">
                        {subItems.map((sub, index) => {
                          // Check if this is a separator
                          if (sub.isSeparator) {
                            return (
                              <li key={`separator-${index}`} className="py-1">
                                <div className="border-t border-emerald-500"></div>
                              </li>
                            );
                          }

                          const isActive =
                            router.asPath === sub.href ||
                            router.pathname === sub.href;
                          return (
                            <li key={sub.href}>
                              <Link
                                href={sub.href}
                                onClick={() => setMobileMenuOpen(false)} // Close mobile menu on navigation
                                className={`block text-sm px-3 py-2 rounded-md transition-all duration-200
                    ${
                      isActive
                        ? "bg-emerald-500 text-white"
                        : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                    }
                  `}
                              >
                                {sub.name}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </aside>

        <main className="flex-1 p-4 md:p-6 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
};

export default Layout;
