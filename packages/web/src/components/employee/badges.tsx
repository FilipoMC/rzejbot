import { Badge } from "../ui/badge";

type BadgeStyle = "Red" | "Green" | "Blue";

export default function IsActiveBadge({
  style,
  value,
}: {
  style: BadgeStyle;
  value: string;
}) {
  switch (style) {
    case "Red":
      return (
        <Badge className="bg-red-200 text-red-700 dark:bg-red-950 dark:text-red-300">
          {value}
        </Badge>
      );
    case "Green":
      return (
        <Badge className="bg-green-200 text-green-700 dark:bg-green-950 dark:text-green-300">
          {value}
        </Badge>
      );
    case "Blue":
      return (
        <Badge className="bg-blue-200 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
          {value}
        </Badge>
      );
  }
}
