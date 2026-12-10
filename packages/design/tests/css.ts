import postcss from 'postcss';

export type CssRule = {
  /** The `@media` query around the rule, if any. */
  media?: string;
  selector: string;
  declarations: Record<string, string>;
};

/** `[a='b'] , [c="d"]` → `[a=b],[c=d]`, so the tests don't depend on formatting. */
const normalize = (text: string) => text.replace(/['"\s]/g, '');

/** Every rule in a stylesheet, one entry per selector. */
export const readRules = (css: string): CssRule[] => {
  const rules: CssRule[] = [];
  postcss.parse(css).walkRules((rule) => {
    const declarations: Record<string, string> = {};
    rule.walkDecls((declaration) => {
      declarations[declaration.prop] = normalize(declaration.value);
    });
    const parent = rule.parent;
    const media =
      parent?.type === 'atrule'
        ? normalize((parent as postcss.AtRule).params)
        : undefined;
    for (const selector of rule.selectors) {
      rules.push({ media, selector: normalize(selector), declarations });
    }
  });
  return rules;
};

/** The declarations of the rule with this selector, outside or inside `media`. */
export const findRule = (rules: CssRule[], selector: string, media?: string) =>
  rules.find(
    (rule) =>
      rule.selector === normalize(selector) &&
      rule.media === (media && normalize(media)),
  )?.declarations;
