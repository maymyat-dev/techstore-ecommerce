import {
  Smartphone,
  Tablet,
  Laptop,
  Monitor,
  Headphones,
  Watch,
} from "lucide-react";

import SuggestionButton from "./suggestion-button";

const SUGGESTIONS = [
  { label: "iPhone", value: "iphone", icon: Smartphone },
  { label: "iPad", value: "ipad", icon: Tablet },
  { label: "MacBook", value: "macbook", icon: Laptop },
  { label: "iMac", value: "imac", icon: Monitor },
  { label: "AirPods", value: "airpods", icon: Headphones },
  { label: "Apple Watch", value: "iwatch", icon: Watch },
] as const;

type SuggestionGridProps = {
  onSelect: (value: string) => void;
};

const SuggestionGrid = ({ onSelect }: SuggestionGridProps) => {
  return (
    <section aria-label="Explore products" className="space-y-3">
      <h3 className="font-medium text-muted-foreground">
        Explore products
      </h3>

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {SUGGESTIONS.map(({ label, value, icon }) => (
          <li key={value} className="min-w-0">
            <SuggestionButton
              label={label}
              icon={icon}
              onClick={() => onSelect(value)}
            />
          </li>
        ))}
      </ul>
    </section>
  );
};

export default SuggestionGrid;