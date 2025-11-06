export enum PERMISSION {
  ADMIN = "admin",

  SHIPPING_ORDER_CREATE = "shipping.order.create",
  SHIPPING_ORDER_LIST = "shipping.order.list",
  SHIPPING_ORDER_DETAIL = "shipping.order.detail",
  SHIPPING_ORDER_EDIT = "shipping.order.edit",

  SHIPPING_ORDER_AU_AU_LIST = "shipping.order.au.au.list",
  SHIPPING_ORDER_VN_VN_LIST = "shipping.order.vn.vn.list",
  SHIPPING_ORDER_VN_AU_LIST = "shipping.order.vn.au.list",
  SHIPPING_ORDER_AU_VN_LIST = "shipping.order.au.vn.list",

  SHIPPING_ORDER_AU_AU_CREATE = "shipping.order.au.au.create",
  SHIPPING_ORDER_VN_VN_CREATE = "shipping.order.vn.vn.create",
  SHIPPING_ORDER_VN_AU_CREATE = "shipping.order.vn.au.create",
  SHIPPING_ORDER_AU_VN_CREATE = "shipping.order.au.vn.create",

  SHIPPING_ORDER_AU_AU_EDIT = "shipping.order.au.au.edit",
  SHIPPING_ORDER_VN_VN_EDIT = "shipping.order.vn.vn.edit",
  SHIPPING_ORDER_VN_AU_EDIT = "shipping.order.vn.au.edit",
  SHIPPING_ORDER_AU_VN_EDIT = "shipping.order.au.vn.edit",

  SHIPPING_ORDER_AU_AU_DETAIL = "shipping.order.au.au.detail",
  SHIPPING_ORDER_VN_VN_DETAIL = "shipping.order.vn.vn.detail",
  SHIPPING_ORDER_VN_AU_DETAIL = "shipping.order.vn.au.detail",
  SHIPPING_ORDER_AU_VN_DETAIL = "shipping.order.au.vn.detail;",

  USER_LIST = "user.list",
  USER_CREATE = "user.create",
  USER_EDIT = "user.edit",
  USER_DETAIL = "user.detail",

  PERMISSION_ROLE_LIST = "permission.role.list",
  PERMISSION_ROLE_CREATE = "permission.role.create",
  PERMISSION_ROLE_EDIT = "permission.role.edit",
  PERMISSION_ROLE_DETAIL = "permission.role.detail",

  PERMISSION_GROUP_LIST = "permission.group.list",
  PERMISSION_GROUP_CREATE = "permission.group.create",
  PERMISSION_GROUP_EDIT = "permission.group.edit",
  PERMISSION_GROUP_DETAIL = "permission.group.detail",

  PERMISSION_PERMISSION_LIST = "permission.permission.list",
  PERMISSION_PERMISSION_CREATE = "permission.permission.create",
  PERMISSION_PERMISSION_EDIT = "permission.permission.edit",
  PERMISSION_PERMISSION_DETAIL = "permission.permission.detail",
}
