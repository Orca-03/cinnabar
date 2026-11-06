import { VscFilter, VscSearch, VscAdd, VscKebabVertical } from "react-icons/vsc";
import { TbReload } from "react-icons/tb";

/** Data. The icon names `Icon` can draw. */

export type IconName = "filter" | "search" | "plus" | "kebab" | "reload";

const ICONS: Record<IconName, React.ComponentType<{ size?: number }>> = {
  filter: VscFilter,
  search: VscSearch,
  plus: VscAdd,
  kebab: VscKebabVertical,
  reload: TbReload
};

export default function Icon({ name }: { name: IconName }) {
  const Component = ICONS[name];
  return <Component size={20} />;
}
