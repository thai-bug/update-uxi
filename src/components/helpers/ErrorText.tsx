import { FC } from "react";

interface ErrorTextProps {
  message?: string;
  children?: React.ReactNode;
}

const ErrorText: FC<ErrorTextProps> = ({ message, children }) => {
  if (message) {
    return (
      <div
        className="text-red-500 text-sm"
        dangerouslySetInnerHTML={{
          __html: message ? message : "",
        }}
      />
    );
  }

  return (
    <>
      {children && (
        <span className="text-red-500 text-sm">{children ? children : ""}</span>
      )}
    </>
  );
};

export default ErrorText;
