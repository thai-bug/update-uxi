/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useCallback } from "react";
import FileSaver from "file-saver";
import * as XLSX from "xlsx";

interface ExportExcelProps {
  children?: React.ReactNode;
  headings?: any;
  headers?: string[];
  data: any[];
  fileName?: string;
  wscols?: any[];
  className?: string;
}

const fileType =
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8";
const fileExtension = ".xlsx";

function ExportExcel(
  {
    children,
    headings,
    headers,
    data,
    fileName,
    wscols = [],
    className,
  }: ExportExcelProps,
  ref: React.Ref<HTMLDivElement>
) {
  const exportToCSV = useCallback(() => {
    const ws = XLSX.utils.json_to_sheet(headings, {
      header: headers,
      skipHeader: true,
    });

    ws["!cols"] = wscols;
    XLSX.utils.sheet_add_json(ws, data, {
      header: headers,
      skipHeader: true,
      origin: -1, //ok
    });

    const wb = { Sheets: { data: ws }, SheetNames: ["data"] };
    const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });

    const buffers = new Blob([excelBuffer], { type: fileType });

    FileSaver.saveAs(buffers, fileName + fileExtension);
  }, [data, fileName, headers, headings, wscols]);

  return (
    <div onClick={exportToCSV} ref={ref} className={className}>
      {children}
    </div>
  );
}

export default React.forwardRef(ExportExcel);
