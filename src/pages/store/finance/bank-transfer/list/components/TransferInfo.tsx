import { Typography } from "antd";
import { get } from "lodash";
import { FC } from "react";

interface TransferInfoProps {
  data: any;
}

const TransferInfo: FC<TransferInfoProps> = ({ data }) => {
  return (
    <>
      <Typography.Title level={4}>Transfer info:</Typography.Title>
      <div className="grid gap-2 grid-cols-2">
        <div className="flex flex-col">
          {get(data, "type") === "eu_bank_transfer" && (
            <>
              <Typography.Text strong>IBan:</Typography.Text>
              <Typography.Text copyable>
                {get(data, "financial_addresses[0].iban.iban")}
              </Typography.Text>
            </>
          )}

          {data?.country === "US" && (
            <>
              <Typography.Text strong>Account number:</Typography.Text>
              <Typography.Text copyable>
                {get(data, "financial_addresses[0].aba.account_number")}
              </Typography.Text>
            </>
          )}
          {data?.country === "GB" && (
            <>
              <Typography.Text strong>Account number:</Typography.Text>
              <Typography.Text copyable>
                {get(data, "financial_addresses[0].sort_code.account_number")}
              </Typography.Text>
            </>
          )}
        </div>

        <div className="flex flex-col">
          <Typography.Text strong>Account holder name:</Typography.Text>
          <Typography.Text copyable>
            {get(data, "financial_addresses[0].iban.account_holder_name") ||
              get(data, "financial_addresses[0].aba.account_holder_name") ||
              get(data, "financial_addresses[0].sort_code.account_holder_name")}
          </Typography.Text>
        </div>

        <div className="flex flex-col">
          <Typography.Text strong>Country:</Typography.Text>
          <Typography.Text copyable>
            {get(
              data,
              "financial_addresses[0].iban.account_holder_address.country"
            ) ||
              get(data, "financial_addresses[0].aba.bank_address.country") ||
              get(
                data,
                "financial_addresses[0].sort_code.bank_address.country"
              )}
          </Typography.Text>
        </div>
        <div className="flex flex-col">
          <Typography.Text strong>City:</Typography.Text>
          <Typography.Text copyable>
            {get(
              data,
              "financial_addresses[0].iban.account_holder_address.city"
            ) ||
              get(data, "financial_addresses[0].aba.bank_address.city") ||
              get(data, "financial_addresses[0].sort_code.bank_address.city")}
          </Typography.Text>
        </div>
        <div className="flex flex-col">
          <Typography.Text strong>Line:</Typography.Text>
          <Typography.Text copyable>
            {get(
              data,
              "financial_addresses[0].iban.account_holder_address.line1"
            ) ||
              get(data, "financial_addresses[0].aba.bank_address.line1") ||
              get(data, "financial_addresses[0].sort_code.bank_address.line1")}
          </Typography.Text>
        </div>
        <div className="flex flex-col">
          <Typography.Text strong>Postal code:</Typography.Text>
          <Typography.Text copyable>
            {get(
              data,
              "financial_addresses[0].iban.account_holder_address.postal_code"
            ) ||
              get(
                data,
                "financial_addresses[0].aba.bank_address.postal_code"
              ) ||
              get(
                data,
                "financial_addresses[0].sort_code.bank_address.postal_code"
              )}
          </Typography.Text>
        </div>
        <div className="flex flex-col">
          <Typography.Text strong>State:</Typography.Text>
          <Typography.Text copyable>
            {get(
              data,
              "financial_addresses[0].iban.account_holder_address.state"
            ) ||
              get(data, "financial_addresses[0].aba.bank_address.state") ||
              get(data, "financial_addresses[0].sort_code.bank_address.state")}
          </Typography.Text>
        </div>

        <div className="flex flex-col">
          <Typography.Text strong>Account type:</Typography.Text>
          <Typography.Text copyable>
            {get(data, "financial_addresses[0].type")}
          </Typography.Text>
        </div>

        <div className="flex flex-col">
          <Typography.Text strong>BIC:</Typography.Text>
          <Typography.Text copyable>
            {get(data, "financial_addresses[0].iban.bic")}
          </Typography.Text>
        </div>

        <div className="flex flex-col">
          <Typography.Text strong>Bank name:</Typography.Text>
          <Typography.Text copyable>CITI Bank</Typography.Text>
        </div>

        {["US", "GB"].includes(data?.country) && (
          <div className="flex flex-col">
            <Typography.Text strong>
              {data?.country === "US" && "Routing number"}
              {data?.country === "GB" && "Sort code"}
            </Typography.Text>
            <Typography.Text copyable>
              {get(data, "financial_addresses[0].sort_code.sort_code") ||
                get(data, "financial_addresses[0].aba.routing_number")}
            </Typography.Text>
          </div>
        )}
      </div>
    </>
  );
};

export default TransferInfo;
