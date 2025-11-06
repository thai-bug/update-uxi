import _ from "lodash";

export const convertNumber = (num: number): number => {
  return _.round(num / 100, 2);
};
