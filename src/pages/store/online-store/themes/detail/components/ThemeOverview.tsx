import SDUIStatusTag from "@/components/helpers/SDUIStatugTag";
import { dayjs } from "@/utils/dayjs";
import { Tag, Typography } from "antd";
import { FC } from "react";

interface ThemeOverviewProps {
  data?: any;
}

const ThemeOverview: FC<ThemeOverviewProps> = ({ data }) => {
  return (
    <div className="grid gap-2 md:grid-cols-2">
      <div className="grid gap-2 place-items-start">
        <div className="flex gap-1">
          <Typography.Text strong>Code:</Typography.Text>
          <Typography.Text copyable>{data?.code}</Typography.Text>
        </div>
        <div className="flex gap-1">
          <Typography.Text strong>Name:</Typography.Text>{" "}
          <Typography.Text>{data?.name}</Typography.Text>
        </div>
        {/* <div className="flex gap-1">
          <Typography.Text strong>Default domain:</Typography.Text>
          <Link to={data?.service?.url} target="_blank">
            <Typography.Link copyable>{data?.service?.url}</Typography.Link>
          </Link>
        </div> */}
        <div className="flex gap-1">
          <Typography.Text strong>Created at:</Typography.Text>{" "}
          <Typography.Text>
            {dayjs(data?.created_at)?.format("HH:mm DD/MM/YYYY")}
          </Typography.Text>
        </div>
      </div>

      <div className="grid gap-2 place-items-start">
        <div className="flex gap-1">
          <Typography.Text strong>Status:</Typography.Text>
          <SDUIStatusTag status={data?.status} />
        </div>
        <div className="flex gap-1">
          <Typography.Text strong>Action:</Typography.Text>{" "}
          <Tag color={data?.published ? "green" : "red"}>
            {data?.published ? "Published" : "Unpublished"}
          </Tag>
        </div>
        <div className="flex gap-1">
          <Typography.Text strong>Created at:</Typography.Text>{" "}
          <Typography.Text>
            {dayjs(data?.createdAt)?.format("HH:mm DD/MM/YYYY")}
          </Typography.Text>
        </div>
      </div>
    </div>
  );
};

export default ThemeOverview;
