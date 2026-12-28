const parseFolder = name => {
  const match = name.match(/^(\d+)-(.+)$/);
  return match && { number: Number(match[1]), slug: match[2] };
};

/**
 * Picks the folder a submission belongs in, so one problem never gets two folders.
 * An existing folder is reused when its slug matches, or else its number (LeetCode
 * sometimes renames a problem). Otherwise the problem is new and keeps `problemName`.
 * @param {string[]} folders - Top-level folder names in the repository.
 * @param {string} problemName - The computed name, e.g. `0001-two-sum`.
 * @returns {string}
 */
function pickProblemFolder(folders, problemName) {
  if (folders.includes(problemName)) {
    return problemName;
  }
  const wanted = parseFolder(problemName);
  if (!wanted) {
    return problemName;
  }
  const existing = folders.map(name => ({ name, ...parseFolder(name) }));
  const match =
    existing.find(folder => folder.slug === wanted.slug) ??
    existing.find(folder => folder.number === wanted.number);
  return match?.name ?? problemName;
}

export { pickProblemFolder };
