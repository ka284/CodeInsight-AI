"""
GitHubImporter – clone a public GitHub repository for analysis.
"""
import os
import shutil
from django.conf import settings

try:
    import git
    GIT_AVAILABLE = True
except ImportError:
    GIT_AVAILABLE = False


class GitHubImporter:
    """Clones a public GitHub repository to local storage."""

    def clone_repo(self, github_url: str, project_id: str) -> str:
        """
        Clone a GitHub repository and return the local path.
        """
        extract_dir = os.path.join(str(settings.EXTRACTED_DIR), project_id)
        os.makedirs(os.path.dirname(extract_dir), exist_ok=True)

        # Clean up if already exists
        if os.path.exists(extract_dir):
            shutil.rmtree(extract_dir)

        if GIT_AVAILABLE:
            git.Repo.clone_from(
                github_url,
                extract_dir,
                depth=1,  # Shallow clone for speed
            )
        else:
            # Fallback: download ZIP from GitHub
            self._download_github_zip(github_url, extract_dir)

        return extract_dir

    def _download_github_zip(self, github_url: str, extract_dir: str):
        """Download ZIP archive from GitHub as fallback."""
        import requests
        import zipfile
        import io

        # Convert https://github.com/user/repo to ZIP URL
        url = github_url.rstrip('/')
        if url.endswith('.git'):
            url = url[:-4]
        zip_url = f"{url}/archive/refs/heads/main.zip"

        response = requests.get(zip_url, timeout=60)
        if response.status_code != 200:
            # Try master branch
            zip_url = f"{url}/archive/refs/heads/master.zip"
            response = requests.get(zip_url, timeout=60)

        response.raise_for_status()

        with zipfile.ZipFile(io.BytesIO(response.content)) as zf:
            zf.extractall(extract_dir)
