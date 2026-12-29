const parseFolder = name => {
  const match = name.match(/^(\d+)-(.+)$/);
  return match && { number: Number(match[1]), slug: match[2] };
};

/**
 * Picks the folder a submission belongs in, so one problem never gets two folders.
 * An existing folder is reused when its slug matches, whatever its number or padding.
 * A folder that only shares the number is not reused: older LeetHub versions numbered
 * folders by LeetCode's internal ID, so the same number can belong to another problem.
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
  const match = folders.find(name => parseFolder(name)?.slug === wanted.slug);
  return match ?? problemName;
}

export { pickProblemFolder };
