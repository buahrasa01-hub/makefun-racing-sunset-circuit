import { access, cp, mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repositoryDirectory = dirname(fileURLToPath(import.meta.url));
const outputDirectory = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000
};

await mkdir(outputDirectory, { recursive: true });
await cp(join(repositoryDirectory, 'game'), join(outputDirectory, 'game'), {
  recursive: true,
  force: true
});

try {
  await access(join(repositoryDirectory, 'screenshots'));
  await cp(join(repositoryDirectory, 'screenshots'), join(outputDirectory, 'screenshots'), {
    recursive: true,
    force: true
  });
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

const dossier = await buildDossier(outputDirectory, caps);
await writeFile(join(outputDirectory, 'dossier.json'), `${JSON.stringify(dossier, null, 2)}\n`);
