import { useQuery } from "@tanstack/react-query";
import { Button, Divider, message, Typography } from "antd";
import { FC, useCallback, useEffect, useRef, useState } from "react";
import TransactionsList from "./TransactionsList";
import { socket } from "@/client/socket";
import { ExportOutlined, FilterFilled, SyncOutlined } from "@ant-design/icons";
import TransactionsFilter from "./TransactionsFilter";
// import ExportExcel from "@/components/helpers/ExportExcel";
// import { dayjs } from "@/utils/dayjs";
import { CurrentStoreState } from "@/services/store/store.state";
import { useRecoilValue } from "recoil";
import { getRouteApi } from "@tanstack/react-router";
import { getGlobalAccountTransactions } from "@/services/finance/wallet/wallet.api";
import ExportExcel from "@/components/helpers/ExportExcel";
import { dayjs } from "@/utils/dayjs";

interface GlobalAccountProps {
  data?: any;
  currency?: string;
}

const routeApi = getRouteApi("/_authenticated/$slug/finance/wallets/");

const GlobalAccount: FC<GlobalAccountProps> = ({ data, currency }) => {
  const store = useRecoilValue(CurrentStoreState);
  const search: any = routeApi.useSearch();
  const navigate = routeApi.useNavigate();
  const [openFilter, setOpenFilter] = useState(false);
  const [openExport, setOpenExport] = useState(false);
  const [exportedData, setExportedData] = useState<any[]>([]);
  const [exporting, setExporting] = useState(false);

  const exportExcelRef = useRef<HTMLDivElement>(null);

  const socketRef = useRef<any>();

  const {
    data: transactionsData,
    isLoading,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["getGlobalAccountTransactions", data?.id, search],
    queryFn: () => getGlobalAccountTransactions(data?.id, search),
    enabled: !!data?.id,
  });

  const handledExportExcel = useCallback(
    async (fromDate: string, toDate: string) => {
      setExporting(true);
      try {
        let page = 1;
        const limit = 100;
        let response = await getGlobalAccountTransactions(data?.id, {
          fromDate,
          toDate,
          limit,
          page,
        });
        let tempData = response.items || [];
        while (response?.has_more) {
          page++;
          response = await getGlobalAccountTransactions(data?.id, {
            fromDate,
            toDate,
            limit,
            page,
          });
          tempData = [...tempData, ...response.items];
        }
        setExportedData(
          tempData?.map((item: any) => {
            return {
              id: item.id,
              currency: item.currency,
              amount: item.amount,
              description: item.description,
              payer_name: item.payer_name,
              status: item.status,
              type: item.type,
              create_time:
                item.create_time &&
                dayjs(item.create_time).format("DD/MM/YYYY HH:mm:ss"),
            };
          })
        );

        setTimeout(() => {
          exportExcelRef?.current?.click();
        }, 1000);
      } finally {
        setExporting(false);
      }
    },
    [data?.id]
  );

  useEffect(() => {
    if (!store?.slug) return;

    if (!socketRef.current) {
      socketRef.current = socket([store?.slug]);

      socketRef.current.on(`${currency}.global.account.settled`, () => {
        refetch();

        message.info("Balance is settled");
      });
    }

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [currency, refetch, store?.slug]);

  return (
    <>
      <div className="grid md:grid-cols-2">
        <div>
          <Typography.Text strong>Account name: </Typography.Text>
          {data?.accountDetail?.account_name}
        </div>
        {currency === "EUR" && (
          <div>
            <span className="font-semibold">iban: </span>
            {data?.accountDetail?.iban}
          </div>
        )}
        {currency === "AUD" && (
          <div>
            <span className="font-semibold">BSB: </span>
            {data?.accountDetail?.routing_codes?.[0]?.value}
          </div>
        )}
        <div>
          <Typography.Text strong>Swift code: </Typography.Text>
          {data?.accountDetail?.swift_code}
        </div>
        <div>
          <Typography.Text strong>Bank name: </Typography.Text>
          {data?.accountDetail?.institution?.name}
        </div>
      </div>

      <Divider />
      <div>
        <div>Transactions</div>
        <div className="my-2 flex justify-end items-center gap-x-2">
          {" "}
          <Button
            className=""
            icon={<SyncOutlined />}
            onClick={() => refetch()}
            loading={isFetching}
          />
          <Button icon={<FilterFilled />} onClick={() => setOpenFilter(true)} />
          <Button
            icon={<ExportOutlined />}
            onClick={() => setOpenExport(true)}
            loading={exporting}
          />
        </div>
        <TransactionsList
          data={transactionsData?.items || []}
          loading={isLoading || isFetching}
          currency={data?.currency}
          total={transactionsData?.total_count || 0}
        />
      </div>
      <TransactionsFilter
        onClose={() => setOpenFilter(false)}
        onOk={(e) => {
          const [fromDate, toDate] = e;
          if (!fromDate || !toDate) {
            navigate({
              search: {
                ...search,
                fromDate: undefined,
                toDate: undefined,
              },
            });

            setOpenFilter(false);
            return;
          }

          if (toDate?.isBefore(fromDate)) {
            return message?.error("End date must be greater than start date");
          }

          if (toDate?.diff(fromDate, "month") > 3) {
            return message?.error("Maximum date range is 3 months");
          }

          navigate({
            search: {
              ...search,
              fromDate: fromDate?.startOf("day").toISOString(),
              toDate: toDate?.endOf("day").toISOString(),
            },
          });

          setOpenFilter(false);
        }}
        currency={data?.currency}
        open={openFilter}
      />

      <TransactionsFilter
        name="Export transactions"
        onClose={() => setOpenExport(false)}
        onOk={(e) => {
          const [fromDate, toDate] = e;
          if (!fromDate || !toDate) {
            message?.error("Please select date range");
            return;
          }

          if (toDate?.isBefore(fromDate)) {
            return message?.error("End date must be greater than start date");
          }

          if (toDate?.diff(fromDate, "month") > 3) {
            return message?.error("Maximum date range is 3 months");
          }

          handledExportExcel(
            fromDate?.startOf("day").toISOString(),
            toDate?.endOf("day").toISOString()
          );

          setOpenExport(false);
        }}
        open={openExport}
      />

      <ExportExcel
        data={exportedData}
        headers={[
          "id",
          "payer_name",
          "amount",
          "description",
          "status",
          "type",
          "create_time",
        ]}
        headings={[
          {
            id: "ID",
            payer_name: "Payer Name",
            amount: "Amount",
            description: "Reference",
            status: "Status",
            type: "Payment Type",
            create_time: "Create Time",
          },
        ]}
        wscols={exportedData?.map(() => {
          return {
            wch: 20,
          };
        })}
        ref={exportExcelRef}
        fileName={`transactions-${currency}`}
      />
    </>
  );
};

export default GlobalAccount;
