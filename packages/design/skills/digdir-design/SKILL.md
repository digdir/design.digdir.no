---
name: digdir-design
description: Use when writing or reviewing UI code in a project that depends on @digdir/digdir-design, Digdir's design package built on Designsystemet. Covers which imports to use, theme and CSS setup, styling with --ds-* tokens and data-color, the profiles' own components and illustrations.
---

# @digdir/digdir-design

Components, themes and illustrations for Digdir's visual profiles. The package
re-exports Designsystemet's CSS and web components and adds what each profile
needs on top. It is HTML, CSS and web components. There are no React
components.

The package changes between versions, so this file holds the rules, not the
contents. Read the installed files for names and values. Do not invent import
paths, components, props, classes or variables.

## Where to look

Everything is in `node_modules/@digdir/digdir-design/`. Start with `exports`
in `package.json`: it lists every import path and the file behind it.

| To find                                  | Read                                                             |
| ---------------------------------------- | ---------------------------------------------------------------- |
| Import paths, profiles and scopes        | `exports` in `package.json`                                      |
| Colour names and `--ds-*` variables      | The file behind `<profile>/theme`                                |
| Web components                           | The `types` file behind `<profile>/web`, and what it re-exports  |
| Class names                              | The `types` file behind `<profile>/styles`                       |
| Classes of the profile's own components  | The files behind `<profile>/css/global/*.css`                    |
| Illustrations, their tags and attributes | The file behind `<profile>/illustrations/meta`                   |
| Logos and their fill colours             | The file behind `<profile>/logos/meta`                           |
| Designsystemet's components and patterns | https://designsystemet.no/llms.txt                               |
| Examples and guidance for the profiles   | https://design.digdir.no                                         |

## Imports

Every import is `@digdir/digdir-design/<profile>/<scope>`. Use the profile the
project already imports from. If there is none, ask.

```ts
// Once, at the root of the app.
import '@digdir/digdir-design/<profile>/theme';
import '@digdir/digdir-design/<profile>/css';
// Registers the web components, such as <ds-tabs>.
import '@digdir/digdir-design/<profile>/web';
// Wherever a class name is needed.
import { styles } from '@digdir/digdir-design/<profile>/styles';
```

- `css` contains Designsystemet's CSS. Do not also import
  `@digdir/designsystemet-css`. Its first lines say which version it is.
- Designsystemet's CSS is in the `ds` layer, and the profile's components are
  in `dd`. If the project sets its own layer order, `dd` must be in it, after
  `ds`: `@layer ds, dd, app;`. Left out, `dd` comes last and beats the
  project's own layers.
- The class names in `css` are hashed. Take every class from `styles`, such
  as `styles['ds-button']`. Do not write the class names as strings.
- If the project imports `css/global` instead of `css`, the class names are
  plain. Write them as strings, such as `class="ds-button"`. Do not import
  both stylesheets.
- `web` contains Designsystemet's web components. Do not also import
  `@digdir/designsystemet-web`.
- In a project with Tailwind, import the profile's
  `theme/index.tailwind.css` first, before `css`, `theme` and `tailwindcss`.
  Its first lines show the order.
- There is no `react` scope. Do not import React components from this package.
- If the profile lacks a scope in `exports`, say so. Do not guess a path.

## Styling

Style with Designsystemet's design tokens and data attributes. Do not
hard-code colours, spacing, radii, shadows or font sizes.

- **Use `--ds-*` variables.** The theme file defines them all.
- **Set colour with `data-color`.** It applies to the element and everything
  inside it. The theme file has one `[data-color="<name>"]` rule per colour.
- **Prefer the unnamed colour variables.** Each colour has named variables,
  with the colour in the name. The `[data-color]` rules also set an unnamed
  set, without it, that points to the nearest `data-color`. Use the unnamed
  ones in your own CSS, so the component changes colour with `data-color` like
  Designsystemet's components do.
- **Use a named variable only when the colour must not change**, for example
  neutral body text.
- **`data-color-scheme`** is `light`, `dark` or `auto`. It resets `data-color`,
  so set `data-color` again on that element or inside it.
- **`data-size`** scales sizes and fonts for the element and everything inside.
  Body text is 18px, and 16px with `data-size="sm"` on `<body>`.

```css
/* Follows data-color, data-color-scheme and data-size. */
.card {
  padding: var(--ds-size-6);
  border-radius: var(--ds-border-radius-md);
  background: var(--ds-color-surface-tinted);
  color: var(--ds-color-text-default);
}
```

Details: https://designsystemet.no/en/fundamentals/code/colors.md,
https://designsystemet.no/en/fundamentals/code/sizes.md and
https://designsystemet.no/en/fundamentals/code/css.md

## Components

Components are HTML with classes and data attributes:

```tsx
<button className={styles['ds-button']} data-variant="secondary">Lagre</button>
```

- Components from Designsystemet are documented by Designsystemet. Use the
  HTML examples, not the React ones. They show the plain class names, which
  are the keys in `styles`. Append `.md` to a documentation URL to
  get it as Markdown.
- A profile can add components. Their classes are in the profile's `css`
  files, and https://design.digdir.no has the markup.
- In a framework, write the same markup in its templates.

## Illustrations

```ts
import '@digdir/digdir-design/<profile>/illustrations/css';
import { someIllustration } from '@digdir/digdir-design/<profile>/illustrations/svg';

element.innerHTML = someIllustration;
```

```html
<span data-dd-illu="some-illustration" data-some-part="red" aria-hidden="true"></span>
```

- Pick an illustration that exists. `illustrations/meta` lists them with
  titles and tags.
- Put the SVG inline. In an `<img>` it does not follow dark mode or colour
  choices.
- The `illustrations/css` import gives dark mode and the colour attributes.
- Some have parts that can change colour. `slots` and `groups` in
  `illustrations/meta` give the `attribute` and the `colors` it takes. Set
  them on the SVG or the element around it, together with
  `data-dd-illu="<name>"`.
- Illustrations are decorative by default. Add `aria-hidden="true"`, or
  `role="img"` and `aria-label` when the illustration carries information.

## Logos

```ts
import '@digdir/digdir-design/<profile>/logos/css';
import { someLogo } from '@digdir/digdir-design/<profile>/logos/svg';

element.innerHTML = someLogo;
```

```html
<span data-dd-logo="white" role="img" aria-label="Some logo"></span>
```

- Pick a logo that exists. `logos/meta` lists them.
- Do not redraw, recolour or stretch a logo. The only change allowed is
  `data-dd-logo`, set to the name of one of the `fills` in `logos/meta`.
  The `logos/css` import makes it work.
- Use the white fill on dark backgrounds.
