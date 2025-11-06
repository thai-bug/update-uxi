import { useMemo } from "react";
import { useGetStoreDetailQuery } from "./store";
import {
  IconAddressBook,
  IconBarcode,
  IconBuildingWarehouse,
  IconCode,
  IconContract,
  IconCubeSend,
  IconCurrencyDollar,
  IconDiscount,
  IconPlugConnected,
  IconSettings,
  IconTemplate,
} from "@tabler/icons-react";
import { BUSINESS_TYPE } from "@/utils/enums";
import { useGetSettingValueByKeyQuery } from "./setting";

export const useMenu = (payload?: { slug: string }) => {
  const { data: store } = useGetStoreDetailQuery(payload?.slug as string, {
    refetchOnWindowFocus: false,
  });

  const { data: contactCenterBusinessTypes } = useGetSettingValueByKeyQuery(
    "contact-center.config.availableBusinessTypes",
    {
      refetchOnWindowFocus: false,
    }
  );

  const availableContactCenterBusinessTypes = useMemo(() => {
    return contactCenterBusinessTypes || [];
  }, [contactCenterBusinessTypes]);

  const { data: sduiBusinessTypes } = useGetSettingValueByKeyQuery(
    "sdui.config.availableBusinessTypes",
    {
      refetchOnWindowFocus: false,
    }
  );

  const availableSDUIBusinessTypes = useMemo(() => {
    return sduiBusinessTypes || [];
  }, [sduiBusinessTypes]);

  const MENU_PATHS: any[] = useMemo(() => {
    const initPaths: any[] = [];

    const saleItemPaths: any[] = [];

    saleItemPaths.push(
      {
        itemKey: "categories",
        text: "Categories",
        path: `/${store?.slug}/sales/categories`,
        permissionKey: "sales.categories.list",
      },
      {
        itemKey: "products",
        text: "Products",
        path: `/${store?.slug}/sales/products`,
        permissionKey: "sales.products.list",
      },
      {
        itemKey: "attributes",
        text: "Attributes",
        path: `/${store?.slug}/sales/attributes`,
        permissionKey: "sales.attributes.list",
      },
      {
        itemKey: "variants",
        text: "Variants",
        path: `/${store?.slug}/sales/variants`,
        permissionKey: "sales.variants.list",
      }
    );

    if (
      [BUSINESS_TYPE.FULFILLMENT, BUSINESS_TYPE.RETAIL].includes(
        store?.businessType as BUSINESS_TYPE
      )
    ) {
      saleItemPaths.push({
        itemKey: "inventories",
        text: "Inventories",
        path: `/${store?.slug}/sales/inventories`,
        permissionKey: "sales.inventories.list",
      });
    }

    initPaths.push(
      {
        itemKey: "sales",
        text: "Sales",
        icon: <IconBarcode />,
        items: saleItemPaths,
      },

      {
        itemKey: "orders",
        text: "Orders",
        path: `/${store?.slug}/orders`,
        icon: <IconContract />,
        // permissionKey: "orders.list",
      }
    );

    if (
      [BUSINESS_TYPE.FULFILLMENT].includes(store?.businessType as BUSINESS_TYPE)
    ) {
      initPaths.push({
        itemKey: "fulfillment",
        text: "Fulfillment",
        icon: <IconBuildingWarehouse />,
        items: [
          {
            itemKey: "inbound-request",
            text: "Inbound Requests",
            permissionKey: "fulfillment.inbound-requests",
            path: `/${store?.slug}/fulfillment/inbound-requests`,
          },
          {
            itemKey: "storage-labels",
            text: "Storage labels",
            permissionKey: "fulfillment.storage.labels",
            path: `/${store?.slug}/fulfillment/storage-labels`,
          },
        ],
      });
    }

    if (
      availableSDUIBusinessTypes.includes(store?.businessType as BUSINESS_TYPE)
    ) {
      initPaths.push({
        itemKey: "online-store",
        text: "Online store",
        icon: <IconTemplate />,
        items: [
          {
            itemKey: "themes",
            text: "Themes",
            path: `/${store?.slug}/online-store/themes`,
          },
        ],
      });
    }

    if (
      availableContactCenterBusinessTypes.includes(
        store?.businessType as BUSINESS_TYPE
      )
    ) {
      initPaths.push({
        itemKey: "contact-center",
        text: "Contact center",
        icon: <IconAddressBook />,
        items: [
          {
            itemKey: "phone-numbers",
            text: "Phone numbers",
            path: `/${store?.slug}/contact-center/phone-numbers`,
          },
          {
            itemKey: "conversations",
            text: "Conversations",
            path: `/${store?.slug}/contact-center/conversations`,
          },
        ],
      });
    }

    if (
      [
        BUSINESS_TYPE.RETAIL,
        BUSINESS_TYPE.GROCERY,
        BUSINESS_TYPE.RESTAURANT,
      ].includes(store?.businessType as BUSINESS_TYPE)
    ) {
      initPaths.push({
        itemKey: "discount",
        text: "Discount",
        icon: <IconDiscount />,
        items: [
          {
            itemKey: "promotions",
            text: "Promotions",
            path: `/${store?.slug}/discount/promotions`,
          },
          // {
          //   itemKey: "promotion-codes",
          //   text: "Promotion codes",
          //   path: `/${store?.slug}/discount/promotion-codes`,
          // },
        ],
      });
    }

    if (
      [BUSINESS_TYPE.FULFILLMENT].includes(store?.businessType as BUSINESS_TYPE)
    ) {
      initPaths.push({
        itemKey: "shipping",
        text: "Shipping",
        icon: <IconCubeSend />,
        items: [
          {
            itemKey: "labels",
            text: "Labels",
            path: `/${store?.slug}/shipping/labels`,
          },
        ],
      });
    }

    const financeItemPaths: any[] = [];
    if (
      [BUSINESS_TYPE.RETAIL, BUSINESS_TYPE.FULFILLMENT].includes(
        store?.businessType as BUSINESS_TYPE
      )
    ) {
      financeItemPaths.push(
        {
          itemKey: "wallets",
          text: "Wallets",
          path: `/${store?.slug}/finance/wallets`,
        },
        {
          itemKey: "wallet-transactions",
          text: "Wallet transactions",
          path: `/${store?.slug}/finance/wallet-transactions`,
        }
      );
      if (
        store?.businessType === BUSINESS_TYPE.RETAIL &&
        store?.setting?.kycStatus === "VERIFIED"
      ) {
        financeItemPaths.push({
          itemKey: "monmi-payments",
          text: "Monmi Payment",
          path: `/${store?.slug}/finance/monmi-payments`,
        });
      } else if (store?.businessType === BUSINESS_TYPE.FULFILLMENT) {
        financeItemPaths.push({
          itemKey: "online-payments",
          text: "Online Payments",
          path: `/${store?.slug}/finance/online-payments`,
        });
      }

      financeItemPaths.push({
        itemKey: "payouts",
        text: "Payout",
        path: `/${store?.slug}/finance/payouts`,
      });
    } else if (
      [BUSINESS_TYPE.RESTAURANT].includes(store?.businessType as BUSINESS_TYPE)
    ) {
      financeItemPaths.push({
        itemKey: "balance",
        text: "Balance",
        path: `/${store?.slug}/finance/balance`,
      });
    }
    initPaths.push(
      {
        itemKey: "finance",
        text: "Finance",
        icon: <IconCurrencyDollar />,
        items: financeItemPaths,
      },
      {
        itemKey: "integrations",
        text: "Integrations",
        path: `/${store?.slug}/integrations`,
        icon: <IconPlugConnected />,
        // permissionKey: "integrations.list",
      },
      {
        itemKey: "developer",
        text: "Developer",
        icon: <IconCode />,
        items: [
          {
            itemKey: "api-keys",
            text: "API keys",
            path: `/${store?.slug}/developer/api-keys`,
          },
        ],
      },
      {
        itemKey: "setting",
        text: "Setting",
        icon: <IconSettings />,
        path: `/${store?.slug}/setting`,
      }
    );

    return initPaths;
  }, [
    availableContactCenterBusinessTypes,
    availableSDUIBusinessTypes,
    store?.businessType,
    store?.setting?.kycStatus,
    store?.slug,
  ]);

  return { MENU_PATHS };
};
