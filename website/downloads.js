// Points the download links at the files of the newest published release, so the page never has to
// change for a new version. Until GitHub answers, or if it doesn't, every link keeps the address it
// has in the page: the release itself, where the same files are listed.
{
  const repo = 'Priyadharshan0903/Tabrador-releases';
  const endings = { mac: '-macos-arm64.dmg', deb: '-linux-x86_64.deb', tar: '-linux-x86_64.tar.gz' };

  // GitHub leaves drafts and pre-releases out of "latest", and answers 404 before the first release.
  fetch(`https://api.github.com/repos/${repo}/releases/latest`, { headers: { Accept: 'application/vnd.github+json' } })
    .then((answer) => (answer.ok ? answer.json() : null))
    .then((release) => {
      if (!release) return;
      for (const link of document.querySelectorAll('[data-file]')) {
        const file = release.assets.find((one) => one.name.endsWith(endings[link.dataset.file]));
        if (file?.browser_download_url.startsWith(`https://github.com/${repo}/releases/download/`)) link.href = file.browser_download_url;
      }
      const version = /^v(\d+\.\d+\.\d+)$/.exec(release.tag_name)?.[1];
      for (const line of document.querySelectorAll('[data-version]')) {
        if (version) line.textContent = ` The newest is ${version}.`;
      }
    })
    .catch(() => {});
}
