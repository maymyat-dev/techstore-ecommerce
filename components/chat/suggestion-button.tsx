import { ArrowUpRight, type LucideIcon } from "lucide-react";

type SuggestionButtonProps = {
  label: string;
  icon: LucideIcon;
  onClick: () => void;
};

const SuggestionButton = ({
  label,
  icon: Icon,
  onClick,
}: SuggestionButtonProps) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex h-full w-full cursor-pointer flex-col gap-4 rounded-xl border bg-card p-4 text-left hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <Icon size={22} aria-hidden="true" />

      <span className="flex w-full items-center justify-between gap-2">
        <span className="font-medium">{label}</span>

        <ArrowUpRight
          size={16}
          className="shrink-0 text-muted-foreground group-hover:text-foreground"
          aria-hidden="true"
        />
      </span>
    </button>
  );
};

export default SuggestionButton;