import {
  Box,
  Hand,
  Layers,
  MousePointerClick,
  Sparkles,
  Undo2,
} from "lucide-react";
import { motion } from "motion/react";
import { pageItem, pageList } from "../../animations/variants";
import { ITEM_IDS, ITEMS } from "../../config/items";
import { useTranslation } from "../../i18n/useTranslation";
import { useItemGuideStore } from "../../stores/itemGuideStore";
import { ITEM_ICONS } from "../ui/hud/itemIcons";
import { MenuPage } from "./MenuPage";

// Guide des objets (menu principal) : chaque objet utilisable en course, son effet et la façon
// de s'en servir, déduite de sa configuration (config/items.js) : appui simple, ou maintenu
// derrière le kart puis lâché (en freinant : lancé vers l'arrière), nombre de charges. L'objet
// survolé ou choisi est présenté en 3D, animé, sur le podium à droite (ItemShowcase).
function usageOf(item) {
  if (item.trail && item.kind === "trap") return "drop";
  if (item.trail) return "throw";
  return "press";
}

const USAGE_ICONS = { press: MousePointerClick, drop: Hand, throw: Undo2 };

function ItemCard({ itemId }) {
  const { t } = useTranslation();
  const item = ITEMS[itemId];
  const Icon = ITEM_ICONS[itemId] ?? Box;
  const usage = usageOf(item);
  const UsageIcon = USAGE_ICONS[usage];
  const active = useItemGuideStore((state) => state.itemId === itemId);
  const show = () => useItemGuideStore.getState().setItem(itemId);
  return (
    <motion.li variants={pageItem} className="flex">
      <button
        type="button"
        id={`item-guide-${itemId}`}
        aria-pressed={active}
        onClick={show}
        onMouseEnter={show}
        onFocus={show}
        className={`flex w-full cursor-pointer flex-col gap-2 bg-brand-ink/90 p-4 text-left text-white transition duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-yellow ${active ? "shadow-[6px_6px_0_0_var(--color-brand-yellow)]" : "shadow-[6px_6px_0_0_rgb(0_0_0/0.35)] hover:bg-brand-ink"}`}
      >
        <div className="flex items-center gap-3">
          <span className="flex size-11 shrink-0 -skew-x-6 items-center justify-center bg-white/10 text-brand-yellow">
            <Icon
              aria-hidden="true"
              className="size-6 skew-x-6"
              strokeWidth={2.25}
            />
          </span>
          <h3 className="font-display text-lg uppercase leading-none">
            {t(`items.${itemId}.name`)}
          </h3>
          {item.charges > 1 ? (
            <span className="ml-auto inline-flex items-center gap-1 bg-white/10 px-2 py-1 text-[11px] font-bold uppercase tracking-wider">
              <Layers
                aria-hidden="true"
                className="size-3.5"
                strokeWidth={2.5}
              />
              {t("itemGuide.charges", { count: item.charges })}
            </span>
          ) : null}
        </div>
        <p className="text-sm text-white/80">
          {t(`items.${itemId}.description`)}
        </p>
        <p className="mt-auto inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-yellow">
          <UsageIcon
            aria-hidden="true"
            className="size-4 shrink-0"
            strokeWidth={2.5}
          />
          {t(`itemGuide.use.${usage}`)}
        </p>
      </button>
    </motion.li>
  );
}

export function ItemGuide() {
  const { t } = useTranslation();
  return (
    <MenuPage
      step="itemGuide"
      title={t("itemGuide.title")}
      subtitle={t("itemGuide.subtitle")}
    >
      <motion.p
        variants={pageItem}
        className="mb-4 inline-flex max-w-4xl items-start gap-2 bg-brand-ink/85 px-4 py-3 text-sm text-white/85"
      >
        <Sparkles
          aria-hidden="true"
          className="mt-0.5 size-4 shrink-0 text-brand-yellow"
          strokeWidth={2.5}
        />
        {t("itemGuide.boxes")}
      </motion.p>
      <motion.ul
        variants={pageList}
        className="grid max-w-4xl grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
      >
        {ITEM_IDS.map((itemId) => (
          <ItemCard key={itemId} itemId={itemId} />
        ))}
      </motion.ul>
    </MenuPage>
  );
}
