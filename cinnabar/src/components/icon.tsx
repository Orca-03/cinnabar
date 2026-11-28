import { VscFilter, VscSearch, VscAdd, VscKebabVertical, VscNewFile,  } from "react-icons/vsc";
import { GrUpdate } from "react-icons/gr";
import { TbReload } from "react-icons/tb";
import { FaCodeMerge } from "react-icons/fa6";
import { VscRunCompact } from "react-icons/vsc";
/** Data. The icon names `Icon` can draw. */

export type IconName = "filter" | "search" | "plus" | "kebab" | "reload" | "new" | "updated" | "merged" | "run";

const ICONS: Record<IconName, React.ComponentType<{ size?: number }>> = {
  filter: VscFilter,
  search: VscSearch,
  plus: VscAdd,
  kebab: VscKebabVertical,
  reload: TbReload,
  new: VscNewFile,
  updated: GrUpdate,
  merged: FaCodeMerge,
  run: VscRunCompact
};

export default function Icon({ name }: { name: IconName }) {
  const Component = ICONS[name];
  return <Component size={20} />;
}
