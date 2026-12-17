
// ============================================================
// PERMISSION MODULES
// ============================================================

export const PERMISSION_MODULES = [
  {
    key: "factoryCard",
    label: "Factory Card",
    description: "Manage factory card records",
  },
  {
    key: "customer",
    label: "Customers",
    description: "Manage customer records",
  },
  {
    key: "product",
    label: "Product",
    description: "Manage customer products",
  },
  {
    key: "machineOperationLog",
    label: "Machine Operation Log",
    description: "Manage machine operation records",
  },
  {
    key: "ticket",
    label: "Ticket",
    description: "Manage support tickets",
  },
  {
    key: "milledRunSheet",
    label: "Milled Run Sheet",
    description: "Manage milled run sheet records",
  },
];

// ============================================================
// PERMISSION ACTIONS
// ============================================================

export const PERMISSION_ACTIONS = [
  "view",
  "add",
  "edit",
  "delete",
];

// ============================================================
// DEFAULT PERMISSIONS
// ============================================================

export const createDefaultPermissions = () => {
  return Object.fromEntries(
    PERMISSION_MODULES.map((module) => [
      module.key,
      {
        view: true,
        add: false,
        edit: false,
        delete: false,
      },
    ])
  );
};
