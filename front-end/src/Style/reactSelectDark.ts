import { StylesConfig } from "react-select";

export const reactSelectDarkStyles: StylesConfig = {
  control: (base, state) => ({
    ...base,
    backgroundColor: "#0F172A",
    borderColor: state.isFocused ? "#60A5FA" : "rgba(59,130,246,0.4)",
    boxShadow: "none",
    "&:hover": {
      borderColor: "#60A5FA",
    },
    minHeight: "42px",
  }),

  menu: (base) => ({
    ...base,
    backgroundColor: "#0F172A",
    color: "#E2E8F0",
  }),

  option: (base, state) => ({
    ...base,
    backgroundColor: state.isFocused ? "rgba(59,130,246,0.2)" : "#0F172A",
    color: "#E2E8F0",
    cursor: "pointer",
  }),

  multiValue: (base) => ({
    ...base,
    backgroundColor: "rgba(59,130,246,0.25)",
  }),

  multiValueLabel: (base) => ({
    ...base,
    color: "#E2E8F0",
  }),

  multiValueRemove: (base) => ({
    ...base,
    color: "#E2E8F0",
    ":hover": {
      backgroundColor: "#EF4444",
      color: "white",
    },
  }),

  placeholder: (base) => ({
    ...base,
    color: "#94A3B8",
  }),

  input: (base) => ({
    ...base,
    color: "#E2E8F0",
  }),

  singleValue: (base) => ({
    ...base,
    color: "#E2E8F0",
  }),
};
