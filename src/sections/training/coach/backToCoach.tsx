import { useRouter } from "next/router";
import { Chip } from "@mui/material";
import NavLink from "@/components/NavLink";
import { Icon } from "@/components/icon";

/** Chip shown in Fix / Puzzles / Sprint / lesson summary when the mode was opened from the coach (?coach=<weakness id>) */
export const useCoachId = () => {
  const c = useRouter().query.coach;
  return typeof c === "string" && c ? (c === "1" ? undefined : c) : undefined;
};

export default function BackToCoach() {
  const router = useRouter();
  // Fix links carry w=<id>&coach=1
  const wid = useCoachId() ?? (typeof router.query.w === "string" ? router.query.w : undefined);
  if (!router.query.coach || !wid) return null;
  return (
    <NavLink href={`/training?mode=coach&w=${encodeURIComponent(wid)}`}>
      <Chip clickable component="span" icon={<Icon icon="mdi:arrow-left" width={18} />} label="Back to coach" sx={{ fontWeight: 700, alignSelf: "flex-start" }} />
    </NavLink>
  );
}
