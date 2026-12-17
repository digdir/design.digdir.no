/**
 * The built package: the real illustrations, their CSS, the logos and the
 * exports in `package.json` must agree with each other. Run `pnpm build` first.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { buildExports, packageRoot } from '../scripts/exports.ts';
import {
  type IllustrationProfileMeta,
  illustrationAttribute,
  slotColorInFamily,
  type VectorIllustrationMeta,
} from '../src/illustrations/index.ts';
import {
  type LogoProfileMeta,
  logoFillAttribute,
  resolveLogoFill,
} from '../src/logos/index.ts';
import { findRule, readRules } from './css.ts';

const distDir = path.join(packageRoot, 'dist');
const illustrationsDir = path.join(distDir, 'illustrations');

assert.ok(
  fs.existsSync(illustrationsDir),
  'There is no dist/ folder. Run `pnpm build` before the tests.',
);

const read = (...segments: string[]) =>
  fs.readFileSync(path.join(packageRoot, ...segments), 'utf8');

const packageJson = JSON.parse(read('package.json')) as {
  exports: Record<string, string | Record<string, string>>;
  dependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
};

/** Profiles with built illustration modules. */
const profiles = fs
  .readdirSync(illustrationsDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

const isVector = (
  item: IllustrationProfileMeta['illustrations'][number],
): item is VectorIllustrationMeta => item.format === 'svg';

for (const profile of profiles) {
  describe(`illustrations for ${profile}`, async () => {
    const meta: IllustrationProfileMeta = await import(
      path.join(illustrationsDir, profile, 'meta.js')
    );
    const svgs: Record<string, string> = await import(
      path.join(illustrationsDir, profile, 'svg.js')
    );
    const rules = readRules(read('dist', 'illustrations', `${profile}.css`));
    const vectors = meta.illustrations.filter(isVector);
    const paletteVariable = (name: string) =>
      meta.colors.find((color) => color.name === name)?.variable;

    it('defines every palette colour in the CSS', () => {
      const root = findRule(rules, ':root') ?? {};
      for (const color of meta.colors) {
        assert.equal(root[color.variable], color.light, color.name);
        if (color.dark !== color.light) {
          assert.equal(
            findRule(rules, '[data-color-scheme=dark]')?.[color.variable],
            color.dark,
            color.name,
          );
        }
      }
    });

    it('has every SVG as a string and as a file, named on the root', () => {
      for (const item of vectors) {
        const svg = svgs[item.exportName];
        assert.ok(svg, `${item.name} is missing from svg.js`);
        assert.match(
          svg,
          new RegExp(`^<svg[^>]* ${illustrationAttribute}="${item.name}"`),
        );
        assert.equal(
          read('dist', 'illustrations', profile, 'svg', `${item.name}.svg`),
          `${svg}\n`,
        );
      }
    });

    it('only uses variables that the CSS or the slots define', () => {
      const palette = new Set(meta.colors.map((color) => color.variable));
      for (const item of vectors) {
        const svg = svgs[item.exportName];
        const used = new Set(
          [...svg.matchAll(/var\((--[\w-]+)/g)].map((match) => match[1]),
        );
        const slotVariables = new Set(item.slots.map((slot) => slot.variable));
        for (const name of used) {
          assert.ok(
            palette.has(name) || slotVariables.has(name),
            `${item.name} uses ${name}`,
          );
        }
        for (const name of slotVariables) {
          assert.ok(used.has(name), `${item.name} never uses ${name}`);
        }
      }
    });

    it('has one CSS rule for every colour choice, and no others', () => {
      let expected = 0;
      for (const item of vectors) {
        const selector = (attribute: string, value: string) =>
          `[${illustrationAttribute}=${item.name}][${attribute}=${value}]`;
        const colorValue = (name: string | undefined) => {
          const variable = name && paletteVariable(name);
          assert.ok(variable, `${item.name}: no palette colour "${name}"`);
          return `var(${variable})`;
        };

        for (const slot of item.slots) {
          if (slot.group) {
            assert.equal(
              slot.attribute,
              undefined,
              `${item.name}/${slot.name}`,
            );
            continue;
          }
          assert.ok(slot.attribute, `${item.name}/${slot.name}`);
          for (const color of slot.colors) {
            expected++;
            assert.deepEqual(
              findRule(rules, selector(slot.attribute, color)),
              { [slot.variable]: colorValue(color) },
              selector(slot.attribute, color),
            );
          }
        }

        for (const group of item.groups) {
          const members = item.slots.filter(
            (slot) => slot.group === group.name,
          );
          assert.ok(members.length > 0, `${item.name}/${group.name}`);
          for (const family of group.colors) {
            expected++;
            assert.deepEqual(
              findRule(rules, selector(group.attribute, family)),
              Object.fromEntries(
                members.map((slot) => [
                  slot.variable,
                  colorValue(slotColorInFamily(slot, family)),
                ]),
              ),
              selector(group.attribute, family),
            );
          }
        }
      }

      const slotRules = rules.filter((rule) =>
        rule.selector.includes(illustrationAttribute),
      );
      assert.equal(slotRules.length, expected);
    });
  });
}

describe('logos for digdir', async () => {
  const logosDir = path.join(distDir, 'logos', 'digdir');
  const meta: LogoProfileMeta = await import(path.join(logosDir, 'meta.js'));
  const svgs: Record<string, string> = await import(
    path.join(logosDir, 'svg.js')
  );

  it('has every logo as a string and as a file', () => {
    assert.ok(meta.logos.length > 0);
    assert.deepEqual(
      Object.keys(svgs).sort(),
      meta.logos.map((logo) => logo.exportName).sort(),
    );
    for (const logo of meta.logos) {
      assert.ok(
        fs.existsSync(path.join(logosDir, 'svg', `${logo.name}.svg`)),
        `${logo.name}.svg is not built`,
      );
    }
  });

  const rules = readRules(read('dist', 'logos', 'digdir.css'));
  const fillRule = (name: string) =>
    findRule(rules, `[${logoFillAttribute}=${name}]`) ?? {};

  it('has one CSS rule for every fill, and no others', () => {
    assert.ok(meta.fills.length > 0);
    assert.equal(rules.length, meta.fills.length);
    for (const fill of meta.fills) {
      assert.deepEqual(Object.values(fillRule(fill.name)), [fill.value]);
    }
  });

  it('can fill every logo with one colour', () => {
    const [variable] = Object.keys(fillRule(meta.fills[0].name));
    for (const logo of meta.logos) {
      const svg = svgs[logo.exportName];
      // Every colour follows the variable that the attribute sets.
      assert.deepEqual(
        [...new Set(svg.match(/(?:fill|stroke)="(?!none)[^",]*/g))],
        [`fill="var(${variable}`],
        logo.name,
      );
      assert.doesNotMatch(resolveLogoFill(svg), /var\(/, logo.name);
      assert.deepEqual(
        [...new Set(resolveLogoFill(svg, '#fff').match(/fill="[^"]*"/g))],
        ['fill="#fff"'],
        logo.name,
      );
      // The files work outside browsers too, so they have plain colours.
      assert.doesNotMatch(
        read('dist', 'logos', 'digdir', 'svg', `${logo.name}.svg`),
        /var\(/,
        logo.name,
      );
    }
  });
});

describe('package', () => {
  it('has the exports that scripts/exports.ts builds', () => {
    assert.deepEqual(
      packageJson.exports,
      buildExports(),
      'Run `pnpm run exports`.',
    );
  });

  it('has a built file behind every export', () => {
    for (const [key, target] of Object.entries(packageJson.exports)) {
      const files =
        typeof target === 'string' ? [target] : Object.values(target);
      for (const file of files) {
        // `./x/*.css` – check the folder the pattern points into.
        const checked = file.includes('*') ? path.dirname(file) : file;
        assert.ok(
          fs.existsSync(path.join(packageRoot, checked)),
          `${key} points to ${file}, which is not built`,
        );
      }
    }
  });

  it('says which Designsystemet version the CSS is', () => {
    const version = packageJson.dependencies?.['@digdir/designsystemet-web'];
    for (const file of ['index.css', 'designsystemet.css']) {
      assert.ok(
        read('dist', 'digdir', 'css', file).includes(
          `Designsystemet's CSS ${version}`,
        ),
        file,
      );
    }
  });

  it('has a Tailwind theme next to the theme', () => {
    assert.match(
      read('dist', 'digdir', 'theme', 'index.tailwind.css'),
      /@theme inline/,
    );
  });

  it('has nothing to do with React', () => {
    const names = [
      ...Object.keys(packageJson.exports),
      ...Object.keys(packageJson.dependencies ?? {}),
      ...Object.keys(packageJson.peerDependencies ?? {}),
    ];
    assert.deepEqual(
      names.filter((name) => /react/i.test(name)),
      [],
    );

    const scripts = fs
      .readdirSync(distDir, { recursive: true, encoding: 'utf8' })
      .filter((file) => file.endsWith('.js'));
    assert.ok(scripts.length > 0);
    for (const file of scripts) {
      assert.doesNotMatch(
        read('dist', file),
        /from\s*['"](react|react-dom|@digdir\/designsystemet-react)[/'"]/,
        file,
      );
    }
  });

  it('uses the current attribute name in the docs', () => {
    for (const file of ['README.md', 'skills/digdir-design/SKILL.md']) {
      assert.ok(
        read(file).includes(`${illustrationAttribute}="`),
        `${file} does not show ${illustrationAttribute}`,
      );
      assert.doesNotMatch(read(file), /data-illustration/, file);
    }
  });
});
