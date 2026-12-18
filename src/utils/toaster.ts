import { toast } from "sonner";

export const showToast = (message: string, type: "success" | "error") => {
  toast[type](message, {
    position: "top-center",
    style: {
      backgroundColor: "#fff",
      borderColor: type === "success" ? "#008330" : "#c41c1c",
      color: type === "success" ? "#008330" : "#c41c1c",
    },
  });
};
