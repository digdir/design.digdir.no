# `@digdir/digdir-design`

Components, themes and illustrations for Digdir's visual profiles. Built on
[Designsystemet](https://designsystemet.no).

## Install

```bash
npm install @digdir/digdir-design
```

Designsystemet is included, so there is nothing else to install.

## Use

Everything is imported per profile: `@digdir/digdir-design/<profile>/<scope>`.

```ts
import '@digdir/digdir-design/digdir/theme';
import '@digdir/digdir-design/digdir/css';
import '@digdir/digdir-design/digdir/web';
import { styles } from '@digdir/digdir-design/digdir/styles';

button.className = styles['ds-button'];
```

The class names are hashed, so get them from `styles`. See
[Class names](#class-names).

The package is HTML, CSS and web components, and works in every framework.
There are no React components.

| Scope                      | Contents                                          |
| -------------------------- | ------------------------------------------------- |
| `theme`                    | The profile's Designsystemet theme                |
| `theme/index.tailwind.css` | The theme for Tailwind                            |
| `css`                      | Designsystemet's CSS and the profile's components |
| `css/designsystemet.css`   | Designsystemet's CSS alone                        |
| `css/components.css`       | The profile's components alone                    |
| `css/global`               | `css` with plain class names                      |
| `styles`                   | The class names in `css`, as an object            |
| `web`                      | Designsystemet's web components and the profile's |
| `illustrations/svg`        | Illustrations as SVG strings                      |
| `illustrations/*.svg`      | Illustrations as SVG files                        |
| `illustrations/meta`       | Titles, tags, colours and attributes              |
| `illustrations/images`     | URLs of raster illustrations                      |
| `illustrations/css`        | Dark mode and colour choices                      |
| `logos/svg`                | Logos as SVG strings                              |
| `logos/*.svg`              | Logos as SVG files                                |
| `logos/meta`               | Names, titles and fill colours                    |
| `logos/css`                | The fill colours                                  |

### Illustrations

Put the SVG inline, so it follows the colours of the page:

```ts
import '@digdir/digdir-design/digdir/illustrations/css';
import { personMedJojo } from '@digdir/digdir-design/digdir/illustrations/svg';

element.innerHTML = personMedJojo;
```

Some illustrations have parts that can change colour. Set it with data
attributes on the SVG or an element around it:

```html
<span data-dd-illu="person-med-jojo" data-jojo="red"></span>
```

`illustrations/meta` lists the attributes and colours of each illustration.

### Logos

```ts
import '@digdir/digdir-design/digdir/logos/css';
import { digdir } from '@digdir/digdir-design/digdir/logos/svg';

element.innerHTML = digdir;
```

A logo has its own colours. Set `data-dd-logo` on the SVG or an element
around it to fill the whole logo with one colour, for example white on a dark
background:

```html
<span data-dd-logo="white"></span>
```

`logos/meta` lists the logos and the fills they may have. A logo cannot have
other colours.

Only `digdir` has every scope for now. `altinn`, `dodsfall-og-arv`, `ki-norge`,
`norge-no` and `uutilsynet` export `theme`.

The theme does not load the font. See
[Designsystemet's setup](https://designsystemet.no/en/fundamentals/code/setup).

Body text is 18px. Set `data-size="sm"` on `<body>` for 16px.

### Layers

Designsystemet's CSS is in the `ds` layer, and the profile's components are in
`dd`. If you set your own layer order, put `dd` in it, after `ds`:

```css
@layer ds, dd, my-styles;
```

### Class names

The class names in `css` are hashed, like in a CSS module, so they do not
collide with other CSS on the page. `styles` has the names. The keys are the
class names from Designsystemet's documentation, such as `styles['ds-button']`.

The names are hashed when the package is built, so your project needs no
setup for CSS modules. Only class names are hashed. Variables, data attributes
and layers have their usual names.

To write the plain class names yourself, import `css/global` instead of
`css`. Every file in `css` is also in `css/global`.

```ts
import '@digdir/digdir-design/digdir/css/global';
```

```html
<button class="ds-button" data-variant="secondary">Lagre</button>
```

Designsystemet's React components use the plain class names, so they need
`css/global`.

### Tailwind

The theme has a file for Tailwind 4. It gives Tailwind the theme's colours,
sizes and fonts. Import it first:

```css
@import '@digdir/digdir-design/digdir/theme/index.tailwind.css';
@import '@digdir/digdir-design/digdir/css';
@import '@digdir/digdir-design/digdir/theme';
@import 'tailwindcss';
```

### Designsystemet version

The first lines of `css` say which version of Designsystemet it contains, and
the first lines of `theme` say which version built it.

## Documentation

- Components from Designsystemet: [designsystemet.no](https://designsystemet.no/en/components)
- Our own components and the profiles: [design.digdir.no](https://design.digdir.no)

## AI assistants

The package ships a skill in `skills/digdir-design/SKILL.md`. With pnpm, link
it with `pnpm approve @digdir/digdir-design`. Otherwise, copy the folder to
where your assistant reads skills, for example `.claude/skills/`.

## Development

```bash
pnpm build
pnpm typecheck
pnpm test
```

The tests are in `tests/`. They check the built package, and the type check
reads `styles` from it, so build first.

- **Components** live in `profiles/<profile>/<component>/`. CSS files in the
  folder become part of the profile's `css`, and web components are exported
  from the profile's `index.web.ts`.
- **Illustrations** live in `illustrations/<profile>/<name>/`, with one image
  and a `meta.json`. Layer names for colours are described in
  [the guide for designers](https://design.digdir.no/digdir/illustrasjoner/for-designeren).
- **Logos** live in `logos/<profile>/`, one SVG each. The file name is the
  logo's name. `fills.json` lists the colours a whole logo may be filled with,
  and `fills.css` has a rule for each.
- **Themes** are built with `pnpm tokens` in the repository root, each with a
  file for Tailwind. A profile with more than one lists them in
  `profiles/<profile>/themes.json`.
- **Exports** in `package.json` are written by `pnpm run exports`. To publish
  more than the theme of a profile, add it to `PUBLISHED_PROFILES` in
  `scripts/exports.ts` first.
- **Designsystemet** is pinned: `@digdir/designsystemet-web` and `-css` must
  have the same version. Run `pnpm tokens` in the repository root after a new
  version, so the themes are built with it too. Classes that the web
  components set themselves are not hashed. They are listed in
  `UNHASHED_CLASSES` in `scripts/build-profiles.ts`.
