import { Toaster as Sonner } from "sonner";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      className="toaster group"
     toastOptions={{
  classNames: {
    toast:
      "bg-black border border-orange-500 text-white shadow-xl",
    title: "text-orange-400 font-semibold",
    description: "text-gray-300",
    actionButton:
      "bg-orange-500 text-black hover:bg-orange-400",
    cancelButton:
      "bg-zinc-800 text-white hover:bg-zinc-700",
  },
}}
      {...props}
    />
  );
};

export { Toaster };
