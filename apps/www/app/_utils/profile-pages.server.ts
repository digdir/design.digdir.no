import { join } from 'node:path';
import {
  getFileFromContentDir,
  getProfileContentFiles,
} from '~/_utils/files.server';
import { generateFromMdx } from '~/_utils/generate-from-mdx';

export type ProfilePage = {
  url: string;
  // biome-ignore lint/suspicious/noExplicitAny: this is how frontmatter is typed in mdx-bundler
  frontmatter: { [key: string]: any };
};

/** Every published page in a profile, with its frontmatter. */
export const getProfilePages = async (
  profileSlug: string,
): Promise<ProfilePage[]> => {
  const pages: ProfilePage[] = [];

  for (const file of getProfileContentFiles(profileSlug)) {
    const fileContent = getFileFromContentDir(
      join(file.dir, file.relativePath),
    );
    const { frontmatter } = await generateFromMdx(fileContent);

    if (frontmatter.published === false) continue;

    const slug = file.relativePath.replace(/\.mdx$/, '').replace(/\\/g, '/');
    pages.push({ url: `/${profileSlug}/${slug}`, frontmatter });
  }

  return pages;
};
