import {
  colorFamily,
  type IllustrationLibrary,
  illustrationAttribute,
  slotColorInFamily,
  type VectorIllustrationMeta,
} from '@digdir/digdir-design/illustrations';

/**
 * Slot values for showing `item` in the user's preferred colour: every slot
 * that allows the colour gets it, the rest keep their drawn colour. A grouped
 * slot follows its group: it takes its own colour in the preferred colour's
 * family. Keyed by the slot's CSS variable, like the dialog's own slot state.
 */
export const preferredSlotValues = (
  item: VectorIllustrationMeta,
  color: string | null,
): Record<string, string> =>
  Object.fromEntries(
    item.slots.map((slot) => {
      const preferred =
        color && slot.group
          ? slotColorInFamily(slot, colorFamily(color))
          : color && slot.colors.includes(color)
            ? color
            : undefined;
      return [slot.variable, preferred ?? slot.default];
    }),
  );

/**
 * The `data-*` attributes that apply slot values to an illustration, for the
 * SVG or an element around it. A grouped slot sets its group's attribute, to
 * the colour family of the slot's value.
 */
export const slotAttributes = (
  item: VectorIllustrationMeta,
  values: Record<string, string>,
): Record<string, string> => {
  const attributes: Record<string, string> = {
    [illustrationAttribute]: item.name,
  };
  for (const slot of item.slots) {
    const value = values[slot.variable] ?? slot.default;
    const group = item.groups.find(
      (candidate) => candidate.name === slot.group,
    );
    if (group) attributes[group.attribute] = colorFamily(value);
    else if (slot.attribute) attributes[slot.attribute] = value;
  }
  return attributes;
};

/** Colours offered in the gallery filter. Tints and neutrals are left out. */
const FILTER_COLORS = ['red', 'yellow', 'blue'];

/** Filter colours that at least one slot in the library can take. */
export const selectableColors = (library: IllustrationLibrary) => {
  const used = new Set(
    library.illustrations.flatMap((item) =>
      item.format === 'svg'
        ? [
            ...item.slots.flatMap((slot) => slot.colors),
            ...item.groups.flatMap((group) => group.colors),
          ]
        : [],
    ),
  );
  return library.colors.filter(
    (color) => FILTER_COLORS.includes(color.name) && used.has(color.name),
  );
};
