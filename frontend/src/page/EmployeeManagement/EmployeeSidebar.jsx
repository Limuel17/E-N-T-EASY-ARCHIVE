
import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";

import {
  MdDashboard,
  MdKeyboardArrowDown,
  MdMenu,
  MdClose,
  MdInventory2,
  MdPeople,
  MdShoppingCart,
  MdWork,
} from "react-icons/md";

import { RiAdminFill } from "react-icons/ri";
import { SiDevelopmentcontainers } from "react-icons/si";
import { VscDeveloperTools } from "react-icons/vsc";

import { useAuth } from "../../context/AuthContext";

// ============================================================
// COMPONENT
// ============================================================

const EmployeeSidebar = () => {
  const location = useLocation();
  const currentPath = location.pathname;

  const { user: currentUser } = useAuth();

  // ==========================================================
  // USER AND PERMISSIONS
  // ==========================================================

  const currentUserRole = String(
    currentUser?.role || ""
  ).toLowerCase();

  const isAdmin = currentUserRole === "admin";

  const permissions = currentUser?.permissions || {};

  const canViewCustomers =
    isAdmin || permissions.customer?.view === true;

  const canViewProducts =
    isAdmin || permissions.product?.view === true;
    

  const canViewFactoryCard =
    isAdmin || permissions.factoryCard?.view === true;

  const canViewMachineOperationLog =
    isAdmin ||
    permissions.machineOperationLog?.view === true;

  const canViewTicket =
    isAdmin || permissions.ticket?.view === true;

  // Not yet configured
  const canViewJobOrders = false;
  const canViewInventory = false;
  const canViewProcurement = false;

  const canViewAdminManagement = isAdmin;

  // ==========================================================
  // PAGE DETECTION
  // ==========================================================

  const isCustomersPage =
    currentPath.startsWith("/employee/customers") ||
    currentPath.startsWith("/employee/products");

  const isDevelopmentPage =
    currentPath.startsWith("/employee/development");

  const isInventoryPage =
    currentPath.startsWith("/employee/inventory");

  const isProcurementPage =
    currentPath.startsWith("/employee/procurement");

  // ==========================================================
  // DROPDOWN STATES
  // ==========================================================

  const [customersManuallyOpen, setCustomersManuallyOpen] =
    useState(false);

  const [developmentManuallyOpen, setDevelopmentManuallyOpen] =
    useState(false);

  const [inventoryManuallyOpen, setInventoryManuallyOpen] =
    useState(false);

  const [procurementManuallyOpen, setProcurementManuallyOpen] =
    useState(false);

  const [mobileOpen, setMobileOpen] = useState(false);

  // Active routes automatically keep their dropdown expanded.
  // No useEffect or synchronous state updates are needed.

  const customersOpen =
    isCustomersPage || customersManuallyOpen;

  const developmentOpen =
    isDevelopmentPage || developmentManuallyOpen;

  const inventoryOpen =
    isInventoryPage || inventoryManuallyOpen;

  const procurementOpen =
    isProcurementPage || procurementManuallyOpen;

  // ==========================================================
  // MOBILE MENU
  // ==========================================================

  const closeMobileMenu = () => {
    setMobileOpen(false);
  };

  // ==========================================================
  // NAVIGATION STYLES
  // ==========================================================

  const navClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-lg px-4 py-3 transition ${
      isActive
        ? "bg-indigo-600 text-white shadow-sm"
        : "text-gray-300 hover:bg-slate-800 hover:text-white"
    }`;

  const dropdownLinkClass = ({ isActive }) =>
    `block rounded-lg px-3 py-2.5 text-sm transition ${
      isActive
        ? "bg-indigo-600 text-white shadow-sm"
        : "text-gray-400 hover:bg-slate-800 hover:text-white"
    }`;

  const dropdownButtonClass = (isActive) =>
    `flex w-full items-center justify-between rounded-lg px-4 py-3 transition ${
      isActive
        ? "bg-slate-800 text-white"
        : "text-gray-300 hover:bg-slate-800 hover:text-white"
    }`;

  const arrowClass = (isOpen) =>
    `text-xl transition-transform duration-200 ${
      isOpen ? "rotate-180" : ""
    }`;

  // ==========================================================
  // ACTIVE NESTED ROUTE
  // ==========================================================

  const nestedLinkClass = (basePath) => {
    return ({ isActive }) =>
      dropdownLinkClass({
        isActive:
          isActive ||
          currentPath.startsWith(`${basePath}/`),
      });
  };

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <>
      {/* MOBILE HEADER */}

      <div className="fixed left-0 right-0 top-0 z-40 flex h-16 items-center bg-slate-900 px-4 text-white shadow-md lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="rounded-lg p-2 text-2xl transition hover:bg-slate-800"
          aria-label="Open menu"
          aria-expanded={mobileOpen}
        >
          <MdMenu />
        </button>

        <span className="ml-3 text-lg font-bold">
          ENT System
        </span>
      </div>

      {/* MOBILE OVERLAY */}

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={closeMobileMenu}
          aria-hidden="true"
        />
      )}

      {/* SIDEBAR */}

      <aside
        className={`
          fixed left-0 top-0 z-50
          flex h-screen w-72 flex-col
          bg-slate-900 p-5 text-white shadow-xl
          transition-transform duration-300
          lg:w-64 lg:translate-x-0
          ${
            mobileOpen
              ? "translate-x-0"
              : "-translate-x-full"
          }
        `}
      >
        {/* LOGO */}

        <div className="mb-8 flex shrink-0 items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-600">
              <VscDeveloperTools className="text-xl" />
            </div>

            <div>
              <p className="text-base font-bold text-white">
                ENT System
              </p>

              <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400">
                Easy Archive
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeMobileMenu}
            className="rounded-lg p-2 text-2xl text-gray-300 transition hover:bg-slate-800 hover:text-white lg:hidden"
            aria-label="Close menu"
          >
            <MdClose />
          </button>
        </div>

        {/* NAVIGATION */}

        <nav className="min-h-0 flex-1 overflow-y-auto pb-20">
          <ul className="space-y-2">

            {/* DASHBOARD */}

            <li>
              <NavLink
                to="/employee/dashboard"
                end
                onClick={closeMobileMenu}
                className={navClass}
              >
                <MdDashboard className="text-xl" />
                <span>Dashboard</span>
              </NavLink>
            </li>

            {/* CUSTOMERS */}

            {(canViewCustomers || canViewProducts) && (
              <li>
                <button
                  type="button"
                  onClick={() =>
                    setCustomersManuallyOpen((previous) => !previous)
                  }
                  className={dropdownButtonClass(isCustomersPage)}
                  aria-expanded={customersOpen}
                >
                  <div className="flex items-center gap-3">
                    <MdPeople className="text-xl" />
                    <span>Customers</span>
                  </div>

                  <MdKeyboardArrowDown
                    className={arrowClass(customersOpen)}
                  />
                </button>

                {customersOpen && (
                  <ul className="mt-1 space-y-1 pl-6 sm:pl-10">

                    {canViewCustomers && (
                      <li>
                        <NavLink
                          to="/employee/customers"
                          end
                          onClick={closeMobileMenu}
                          className={dropdownLinkClass}
                        >
                          Client Profiles
                        </NavLink>
                      </li>
                    )}

                    {canViewProducts && (
                      <li>
                        <NavLink
                          to="/employee/products"
                          onClick={closeMobileMenu}
                          className={nestedLinkClass(
                            "/employee/products"
                          )}
                        >
                          Product
                        </NavLink>
                      </li>
                    )}

                  </ul>
                )}
              </li>
            )}

            {/* JOB ORDERS */}

            {canViewJobOrders && (
              <li>
                <NavLink
                  to="/employee/job-orders"
                  end
                  onClick={closeMobileMenu}
                  className={navClass}
                >
                  <MdWork className="text-xl" />
                  <span>Job Orders</span>
                </NavLink>
              </li>
            )}

            {/* ADMIN MANAGEMENT */}

            {canViewAdminManagement && (
              <li>
                <NavLink
                  to="/admin/management"
                  onClick={closeMobileMenu}
                  className={navClass}
                >
                  <RiAdminFill className="text-xl" />
                  <span>Admin Management</span>
                </NavLink>
              </li>
            )}

            {/* DEVELOPMENT */}

            {(canViewFactoryCard ||
              canViewMachineOperationLog) && (
              <li>
                <button
                  type="button"
                  onClick={() =>
                    setDevelopmentManuallyOpen(
                      (previous) => !previous
                    )
                  }
                  className={dropdownButtonClass(
                    isDevelopmentPage
                  )}
                  aria-expanded={developmentOpen}
                >
                  <div className="flex items-center gap-3">
                    <SiDevelopmentcontainers className="text-xl" />
                    <span>Development</span>
                  </div>

                  <MdKeyboardArrowDown
                    className={arrowClass(developmentOpen)}
                  />
                </button>

                {developmentOpen && (
                  <ul className="mt-1 space-y-1 pl-6 sm:pl-10">

                    {canViewFactoryCard && (
                      <li>
                        <NavLink
                          to="/employee/development/factorycard"
                          className={nestedLinkClass(
                            "/employee/development/factorycard"
                          )}
                          onClick={closeMobileMenu}
                        >
                          Factory Card
                        </NavLink>
                      </li>
                    )}

                    {canViewMachineOperationLog && (
                      <li>
                        <NavLink
                          to="/employee/development/machine-operation-log"
                          className={nestedLinkClass(
                            "/employee/development/machine-operation-log"
                          )}
                          onClick={closeMobileMenu}
                        >
                          Machine Operation Log
                        </NavLink>
                      </li>
                    )}

                  </ul>
                )}
              </li>
            )}

            {/* INVENTORY */}

            {canViewInventory && (
              <li>
                <button
                  type="button"
                  onClick={() =>
                    setInventoryManuallyOpen((previous) => !previous)
                  }
                  className={dropdownButtonClass(isInventoryPage)}
                  aria-expanded={inventoryOpen}
                >
                  <div className="flex items-center gap-3">
                    <MdInventory2 className="text-xl" />
                    <span>Inventory</span>
                  </div>

                  <MdKeyboardArrowDown
                    className={arrowClass(inventoryOpen)}
                  />
                </button>

                {inventoryOpen && (
                  <ul className="mt-1 space-y-1 pl-6 sm:pl-10">
                    <li>
                      <NavLink
                        to="/employee/inventory/milled-run-sheets"
                        onClick={closeMobileMenu}
                        className={dropdownLinkClass}
                      >
                        Milled Run Sheets
                      </NavLink>
                    </li>

                    <li>
                      <NavLink
                        to="/employee/inventory/consumables"
                        onClick={closeMobileMenu}
                        className={dropdownLinkClass}
                      >
                        Consumables
                      </NavLink>
                    </li>

                    <li>
                      <NavLink
                        to="/employee/inventory/tools"
                        onClick={closeMobileMenu}
                        className={dropdownLinkClass}
                      >
                        Tools
                      </NavLink>
                    </li>

                    <li>
                      <NavLink
                        to="/employee/inventory/paper-roll"
                        onClick={closeMobileMenu}
                        className={dropdownLinkClass}
                      >
                        Paper Roll
                      </NavLink>
                    </li>

                    <li>
                      <NavLink
                        to="/employee/inventory/finished-goods"
                        onClick={closeMobileMenu}
                        className={dropdownLinkClass}
                      >
                        Finished Goods
                      </NavLink>
                    </li>
                  </ul>
                )}
              </li>
            )}

            {/* PROCUREMENT */}

            {canViewProcurement && (
              <li>
                <button
                  type="button"
                  onClick={() =>
                    setProcurementManuallyOpen(
                      (previous) => !previous
                    )
                  }
                  className={dropdownButtonClass(
                    isProcurementPage
                  )}
                  aria-expanded={procurementOpen}
                >
                  <div className="flex items-center gap-3">
                    <MdShoppingCart className="text-xl" />
                    <span>Procurement</span>
                  </div>

                  <MdKeyboardArrowDown
                    className={arrowClass(procurementOpen)}
                  />
                </button>

                {procurementOpen && (
                  <ul className="mt-1 space-y-1 pl-6 sm:pl-10">
                    <li>
                      <NavLink
                        to="/employee/procurement/requisitions"
                        onClick={closeMobileMenu}
                        className={dropdownLinkClass}
                      >
                        Requisitions
                      </NavLink>
                    </li>

                    <li>
                      <NavLink
                        to="/employee/procurement/purchase-orders"
                        onClick={closeMobileMenu}
                        className={dropdownLinkClass}
                      >
                        Purchase Orders
                      </NavLink>
                    </li>
                  </ul>
                )}
              </li>
            )}

            {/* TICKET */}

            {canViewTicket && (
              <li>
                <NavLink
                  to="/employee/ticket"
                  onClick={closeMobileMenu}
                  className={navClass}
                >
                  <VscDeveloperTools className="text-xl" />
                  <span>Ticket</span>
                </NavLink>
              </li>
            )}

          </ul>
        </nav>

        {/* FOOTER */}

        <div className="absolute bottom-5 left-5 right-5">
          <div className="border-t border-slate-800 pt-4">
            <p className="px-4 text-[10px] uppercase tracking-wider text-gray-500">
              E-N-T Easy Archive
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};

export default EmployeeSidebar;
