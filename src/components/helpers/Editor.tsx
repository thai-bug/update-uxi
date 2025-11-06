import { FC } from "react";
import ReactQuill, { ReactQuillProps } from "react-quill";
import "react-quill/dist/quill.snow.css";

type EditorProps = ReactQuillProps;

export const Editor: FC<EditorProps> = (props: EditorProps) => {
  return <ReactQuill {...props} theme="snow" />;
};
