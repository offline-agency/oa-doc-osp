// Facts read from a tagged source tree or from registry metadata, shared by the release scripts.

// Packagist p2 files are minified: each version repeats only changed keys.
export function expandPackagist(data) {
  const expanded = [];
  let previous = {};
  for (const entry of Object.values(data.packages || {})[0] || []) {
    const current = { ...previous };
    for (const [key, value] of Object.entries(entry)) { if (value === '__unset') delete current[key]; else current[key] = value; }
    expanded.push(current);
    previous = current;
  }
  return expanded;
}

export function trustFor(files, declared) {
  const first = (...paths) => paths.find(path => files.has(path)) || null;
  const license = first('LICENSE', 'LICENSE.md', 'LICENSE.txt', 'license.md');
  return {
    license: license ? { spdx: declared || 'License file', path: license } : null,
    changelog: first('CHANGELOG.md', 'changelog.md'),
    contributing: first('CONTRIBUTING.md', '.github/CONTRIBUTING.md'),
    security: first('SECURITY.md', '.github/SECURITY.md'),
    workflows: [...files.keys()].some(file => file.startsWith('.github/workflows/')) ? '.github/workflows' : null,
  };
}
