/**
 * The illustration build, on small made-up SVGs: colours, slots, groups and
 * the CSS that goes with them.
 */
import assert from 'node:assert/strict';
import { beforeEach, describe, it, mock } from 'node:test';
import {
  buildCss,
  buildSlotCss,
  processSvg,
  VARIABLE_PREFIX,
} from '../scripts/build-illustrations.ts';
import {
  type IllustrationColor,
  illustrationAttribute,
  resolveColorScheme,
} from '../src/illustrations/index.ts';
import { findRule, readRules } from './css.ts';

const PROFILE = 'test';
const NAME = 'figur';

const variable = (name: string) => `${VARIABLE_PREFIX}-${PROFILE}-${name}`;
const color = (name: string, light: string, dark = light) => ({
  name,
  label: name,
  variable: variable(name),
  light,
  dark,
});

/** Only `figure` differs between light and dark mode. */
const colors: IllustrationColor[] = [
  color('figure', '#1e2b3c', '#59687b'),
  color('red', '#f05f63'),
  color('yellow', '#e5aa20'),
  color('red-40', '#fabfc1'),
  color('yellow-40', '#f4dda7'),
];

const shape = (fill: string, x = 0) =>
  `<path fill="${fill}" d="M${x} 0h5v5H${x}z"/>`;
const layer = (name: string, content: string) =>
  `<g data-name="${name}">${content}</g>`;

/** Run the build on an SVG the way Illustrator exports it. */
const build = (content: string, fixedColors = false) =>
  processSvg(
    `<svg id="Figur" data-name="Figur" xmlns="http://www.w3.org/2000/svg" width="20" height="10" viewBox="0 0 20 10">${content}</svg>`,
    PROFILE,
    NAME,
    colors,
    fixedColors,
  );

beforeEach(() => {
  // The build warns about colours outside the palette.
  mock.method(console, 'warn', () => {});
});

describe('processSvg', () => {
  it('swaps palette colours for variables that fall back to the light colour', () => {
    const { svg, slots } = build(shape('#1E2B3C'));

    assert.ok(svg.includes(`fill="var(${variable('figure')}, #1e2b3c)"`), svg);
    assert.deepEqual(slots, []);
  });

  it('names the root and drops its size and the layer names', () => {
    const { svg } = build(layer('Kropp', shape('#1E2B3C')));

    assert.match(
      svg,
      new RegExp(`^<svg[^>]* ${illustrationAttribute}="${NAME}"`),
    );
    assert.match(svg, /^<svg[^>]* viewBox="0 0 20 10"/);
    assert.doesNotMatch(svg, /^<svg[^>]* (width|height)=/);
    assert.doesNotMatch(svg, /data-name/);
  });

  it('leaves colours outside the palette alone', () => {
    const { svg } = build(shape('#123456'));

    assert.ok(svg.includes('fill="#123456"'), svg);
  });

  it('makes a slot of a layer named `Name [colour,…]`', () => {
    const { svg, slots, groups } = build(
      layer('Jojo [red,yellow]', shape('#E5AA20')) + shape('#1E2B3C', 10),
    );

    assert.deepEqual(slots, [
      {
        name: 'jojo',
        label: 'Jojo',
        attribute: 'data-jojo',
        variable: variable(`${NAME}-jojo`),
        default: 'yellow',
        colors: ['red', 'yellow'],
      },
    ]);
    assert.deepEqual(groups, []);
    assert.ok(
      svg.includes(
        `var(${variable(`${NAME}-jojo`)}, var(${variable('yellow')}, #e5aa20))`,
      ),
      svg,
    );
    // The rest of the illustration is not part of the slot.
    assert.ok(svg.includes(`fill="var(${variable('figure')}, #1e2b3c)"`), svg);
  });

  it('adds the drawn colour to a slot that does not list it', () => {
    const { slots } = build(layer('Jojo [red]', shape('#E5AA20')));

    assert.deepEqual(slots[0].colors, ['yellow', 'red']);
  });

  it('keeps the colours of a `[no-edit]` layer', () => {
    const { svg } = build(
      layer('Kort [no-edit]', shape('#1E2B3C')) + shape('#F05F63', 10),
    );

    assert.ok(svg.includes('fill="#1e2b3c"'), svg);
    assert.ok(!svg.includes(variable('figure')), svg);
    assert.ok(svg.includes(variable('red')), svg);
  });

  it('groups slots marked with the same `{Group}`', () => {
    const { slots, groups } = build(
      layer('Flammer [red-40,yellow-40] {Farger}', shape('#F4DDA7')) +
        layer('Sekk [red,yellow] {Farger}', shape('#E5AA20', 10)),
    );

    assert.deepEqual(groups, [
      {
        name: 'farger',
        label: 'Farger',
        attribute: 'data-farger',
        default: 'yellow',
        colors: ['red', 'yellow'],
      },
    ]);
    assert.deepEqual(
      slots.map((slot) => [slot.name, slot.group, slot.default]),
      [
        ['flammer', 'farger', 'yellow-40'],
        ['sekk', 'farger', 'yellow'],
      ],
    );
    // A grouped slot follows its group, and has no attribute of its own.
    assert.ok(slots.every((slot) => slot.attribute === undefined));
  });

  it('rejects layer names it cannot use', () => {
    const cases: [string, RegExp][] = [
      ['Jojo [green]', /unknown colour "green"/],
      ['Jojo []', /empty colour list/],
      ['[red]', /no name before/],
      ['Jojo {Farger}', /no \[colour,…\] list/],
      ['Color [red,yellow]', /clashes with the "data-color" attribute/],
      [
        `${illustrationAttribute.replace('data-', '')} [red,yellow]`,
        new RegExp(`clashes with the "${illustrationAttribute}" attribute`),
      ],
    ];
    for (const [name, message] of cases) {
      assert.throws(() => build(layer(name, shape('#E5AA20'))), message, name);
    }
  });

  it('rejects a group whose slots cover different colour families', () => {
    assert.throws(
      () =>
        build(
          layer('Flammer [yellow-40] {Farger}', shape('#F4DDA7')) +
            layer('Sekk [red,yellow] {Farger}', shape('#E5AA20', 10)),
        ),
      /must cover the same colour families/,
    );
  });
});

describe('buildSlotCss', () => {
  it('has one rule per colour of an ungrouped slot', () => {
    const { slots, groups } = build(
      layer('Jojo [red,yellow]', shape('#E5AA20')),
    );
    const rules = readRules(
      buildSlotCss(PROFILE, NAME, slots, groups).join('\n'),
    );

    assert.equal(rules.length, 2);
    for (const name of ['red', 'yellow']) {
      assert.deepEqual(
        findRule(
          rules,
          `[${illustrationAttribute}=${NAME}][data-jojo=${name}]`,
        ),
        { [variable(`${NAME}-jojo`)]: `var(${variable(name)})` },
      );
    }
  });

  it('has one rule per colour family of a group, setting every slot in it', () => {
    const { slots, groups } = build(
      layer('Flammer [red-40,yellow-40] {Farger}', shape('#F4DDA7')) +
        layer('Sekk [red,yellow] {Farger}', shape('#E5AA20', 10)),
    );
    const rules = readRules(
      buildSlotCss(PROFILE, NAME, slots, groups).join('\n'),
    );

    assert.equal(rules.length, 2);
    assert.deepEqual(
      findRule(rules, `[${illustrationAttribute}=${NAME}][data-farger=red]`),
      {
        [variable(`${NAME}-flammer`)]: `var(${variable('red-40')})`,
        [variable(`${NAME}-sekk`)]: `var(${variable('red')})`,
      },
    );
  });
});

describe('buildCss', () => {
  const light = Object.fromEntries(
    colors.map((entry) => [entry.variable, entry.light]),
  );
  const figure = (value: string) => ({ [variable('figure')]: value });

  it('sets every colour for light mode, and only the ones that differ for dark', () => {
    const rules = readRules(buildCss(PROFILE, colors, []));

    assert.deepEqual(findRule(rules, ':root'), light);
    assert.deepEqual(findRule(rules, '[data-color-scheme=light]'), light);
    assert.deepEqual(
      findRule(rules, '[data-color-scheme=dark]'),
      figure('#59687b'),
    );
    assert.deepEqual(
      findRule(
        rules,
        '[data-color-scheme=auto]',
        '(prefers-color-scheme:dark)',
      ),
      figure('#59687b'),
    );
    // Back to light inside a dark container.
    assert.deepEqual(
      findRule(
        rules,
        '[data-color-scheme=auto]',
        '(prefers-color-scheme:light)',
      ),
      figure('#1e2b3c'),
    );
  });

  it('has no dark mode rules when no colour differs', () => {
    const rules = readRules(buildCss(PROFILE, colors.slice(1), []));

    assert.deepEqual(
      rules.map((rule) => rule.selector),
      [':root', '[data-color-scheme=light]'],
    );
  });

  it('has no rules for a profile without a palette', () => {
    assert.deepEqual(readRules(buildCss(PROFILE, [], [])), []);
  });
});

describe('resolveColorScheme', () => {
  it('resolves variables to the colours of one colour scheme', () => {
    const { svg, slots } = build(
      layer('Jojo [red,yellow]', shape('#E5AA20')) + shape('#1E2B3C', 10),
    );

    const dark = resolveColorScheme(svg, colors, 'dark');
    assert.ok(dark.includes('fill="#59687b"'), dark);
    assert.ok(dark.includes('fill="#e5aa20"'), dark);
    assert.ok(!dark.includes('var('), dark);

    const red = resolveColorScheme(svg, colors, 'light', {
      [slots[0].variable]: 'red',
    });
    assert.ok(red.includes('fill="#f05f63"'), red);
    assert.ok(red.includes('fill="#1e2b3c"'), red);
  });
});
