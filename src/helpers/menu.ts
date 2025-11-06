const FULFILLMENT_MENU = [
  {
    itemKey: "storages",
    text: "Storages",
    path: "/fulfillment/storages",
    permissionKey: "fulfillment.storage.list",
  },
  {
    itemKey: "warehouses",
    text: "Warehouses",
    path: "/fulfillment/warehouses",
    permissionKey: "fulfillment.warehouse.list",
  },
  {
    itemKey: "packages",
    text: "Packages",
    path: "/fulfillment/packages",
    permissionKey: "fulfillment.package.list",
  },
];

const INBOUND_MENU = [
  {
    itemKey: "storage-labels",
    text: "Storage Labels",
    path: "/fulfillment/inbound/storage-labels",
    permissionKey: "fulfillment.inbound.storage.label.list",
  },
];

const OUTBOUND_MENU = [
  {
    itemKey: "picking-jobs",
    text: "Picking Jobs",
    path: "/fulfillment/outbound/picking-jobs",
    permissionKey: "fulfillment.outbound.picking.job.list",
  },
  {
    itemKey: "packing-jobs",
    text: "Packing Jobs",
    path: "/fulfillment/outbound/packing-jobs",
    permissionKey: "fulfillment.outbound.packing.job.list",
  },
];

export const MENU = {
  FULFILLMENT_MENU,
  INBOUND_MENU,
  OUTBOUND_MENU,
};
