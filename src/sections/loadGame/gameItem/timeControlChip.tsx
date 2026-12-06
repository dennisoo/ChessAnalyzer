import { Icon } from "@/components/icon";
import { Chip, Tooltip } from "@mui/material";

interface Props {
  timeControl?: string;
}

export default function TimeControlChip({ timeControl }: Props) {
  if (!timeControl) return null;

  return (
    <Tooltip title="Time Control">
      <Chip
        icon={<Icon icon="material-symbols:timer-outline" />}
        label={timeControl}
        size="small"
      />
    </Tooltip>
  );
}
