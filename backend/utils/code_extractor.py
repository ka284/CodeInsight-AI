"""
CodeExtractor – extract and index files from a ZIP archive.
"""
import os
import zipfile
import json
from pathlib import Path
from django.conf import settings

# Language mapping by file extension
LANGUAGE_MAP = {
    '.py': 'Python', '.js': 'JavaScript', '.ts': 'TypeScript',
    '.jsx': 'JavaScript', '.tsx': 'TypeScript',
    '.java': 'Java', '.kt': 'Kotlin', '.cs': 'C#',
    '.cpp': 'C++', '.c': 'C', '.h': 'C/C++ Header',
    '.rb': 'Ruby', '.php': 'PHP', '.go': 'Go',
    '.rs': 'Rust', '.swift': 'Swift', '.dart': 'Dart',
    '.html': 'HTML', '.css': 'CSS', '.scss': 'SCSS',
    '.json': 'JSON', '.yaml': 'YAML', '.yml': 'YAML',
    '.md': 'Markdown', '.sql': 'SQL', '.sh': 'Shell',
    '.tf': 'Terraform', '.xml': 'XML', '.vue': 'Vue',
}

# Directories to skip
SKIP_DIRS = {
    'node_modules', '.git', '__pycache__', '.idea', '.vscode',
    'venv', 'env', '.env', 'dist', 'build', 'coverage',
    '.pytest_cache', 'migrations', '.mypy_cache',
}

# Binary / non-code extensions
BINARY_EXTENSIONS = {
    '.png', '.jpg', '.jpeg', '.gif', '.svg', '.ico', '.pdf',
    '.woff', '.woff2', '.ttf', '.eot', '.mp4', '.mp3',
    '.zip', '.tar', '.gz', '.pyc', '.class', '.exe', '.dll',
}


class CodeExtractor:
    """Extracts a ZIP archive and indexes all code files."""

    def extract_zip(self, zip_path: str, project_id: str) -> str:
        """
        Extract a ZIP file and return the path to extracted contents.
        """
        extract_dir = os.path.join(str(settings.EXTRACTED_DIR), project_id)
        os.makedirs(extract_dir, exist_ok=True)

        with zipfile.ZipFile(zip_path, 'r') as zf:
            # Security: prevent path traversal
            for member in zf.namelist():
                member_path = os.path.realpath(os.path.join(extract_dir, member))
                if not member_path.startswith(os.path.realpath(extract_dir)):
                    raise ValueError(f"Unsafe ZIP path: {member}")
            zf.extractall(extract_dir)

        return extract_dir

    def index_files(self, extract_path: str) -> dict:
        """
        Walk the extracted directory and collect file metadata.
        Returns a dict with file_list, file_tree_str, language_counts, etc.
        """
        file_list = []
        language_counts = {}
        total_lines = 0
        total_classes = 0
        total_functions = 0

        for root, dirs, files in os.walk(extract_path):
            # Skip unwanted directories in-place
            dirs[:] = [d for d in dirs if d not in SKIP_DIRS]

            for fname in files:
                fpath = os.path.join(root, fname)
                ext = Path(fname).suffix.lower()

                if ext in BINARY_EXTENSIONS:
                    continue

                rel_path = os.path.relpath(fpath, extract_path)
                language = LANGUAGE_MAP.get(ext, 'Other')
                size_bytes = os.path.getsize(fpath)

                lines = 0
                content_preview = ''
                try:
                    with open(fpath, 'r', encoding='utf-8', errors='ignore') as f:
                        content = f.read()
                    lines = content.count('\n') + 1
                    content_preview = content[:500]
                    # Count classes and functions (rough heuristic)
                    if language == 'Python':
                        total_classes += content.count('\nclass ')
                        total_functions += content.count('\ndef ')
                    elif language in ('JavaScript', 'TypeScript'):
                        total_functions += content.count('function ') + content.count('=>')
                except Exception:
                    pass

                total_lines += lines
                language_counts[language] = language_counts.get(language, 0) + 1

                file_list.append({
                    'path': rel_path,
                    'name': fname,
                    'extension': ext,
                    'language': language,
                    'size_bytes': size_bytes,
                    'lines_of_code': lines,
                    'content_preview': content_preview,
                })

        # Detect primary language
        primary_language = max(language_counts, key=language_counts.get) if language_counts else 'Unknown'

        # Build tree string
        file_tree = self._build_file_tree(extract_path)

        return {
            'file_list': file_list,
            'file_tree': file_tree,
            'primary_language': primary_language,
            'language_counts': language_counts,
            'total_files': len(file_list),
            'total_lines': total_lines,
            'total_classes': total_classes,
            'total_functions': total_functions,
        }

    def get_file_samples(self, file_list: list, max_files: int = 10, max_chars: int = 5000) -> str:
        """Get representative file content samples for AI analysis."""
        samples = []
        char_count = 0
        # Prioritize important files
        priority_names = {'main.py', 'app.py', 'index.js', 'App.js', 'models.py', 'views.py', 'urls.py'}

        sorted_files = sorted(
            [f for f in file_list if f['extension'] not in BINARY_EXTENSIONS],
            key=lambda f: (f['name'] not in priority_names, f['lines_of_code']),
        )

        for f in sorted_files[:max_files]:
            if char_count >= max_chars:
                break
            preview = f.get('content_preview', '')[:500]
            sample = f"--- {f['path']} ---\n{preview}\n"
            samples.append(sample)
            char_count += len(sample)

        return '\n'.join(samples)

    def _build_file_tree(self, root_path: str, max_depth: int = 4) -> str:
        """Build a text representation of the file tree."""
        lines = []

        def _walk(path: str, prefix: str = '', depth: int = 0):
            if depth > max_depth:
                return
            try:
                items = sorted(os.listdir(path))
            except PermissionError:
                return
            items = [i for i in items if i not in SKIP_DIRS]
            for i, item in enumerate(items):
                is_last = i == len(items) - 1
                connector = '└── ' if is_last else '├── '
                lines.append(f"{prefix}{connector}{item}")
                full = os.path.join(path, item)
                if os.path.isdir(full):
                    extension = '    ' if is_last else '│   '
                    _walk(full, prefix + extension, depth + 1)

        lines.append(os.path.basename(root_path) + '/')
        _walk(root_path)
        return '\n'.join(lines)

    def detect_framework(self, file_list: list, primary_language: str) -> str:
        """Heuristic framework detection from file contents and names."""
        all_paths = ' '.join(f['path'] for f in file_list).lower()
        all_previews = ' '.join(f.get('content_preview', '') for f in file_list[:20]).lower()

        checks = {
            'Django': ['django', 'manage.py', 'wsgi.py', 'asgi.py'],
            'FastAPI': ['fastapi', 'uvicorn'],
            'Flask': ['from flask', 'import flask'],
            'React': ['react', 'jsx', 'useState', 'useEffect'],
            'Vue.js': ['vue', 'vuex', 'vue-router'],
            'Angular': ['@angular', 'ngmodule'],
            'Express.js': ['express', 'app.listen', 'router.get'],
            'Spring Boot': ['springframework', '@springbootapplication'],
            'Laravel': ['laravel', 'artisan'],
            'Ruby on Rails': ['rails', 'activerecord'],
            'Next.js': ['next.js', 'getstaticprops', 'getserversideprops'],
        }

        for framework, keywords in checks.items():
            if any(kw in all_paths or kw in all_previews for kw in keywords):
                return framework

        return 'None detected'

    def detect_dependencies(self, extract_path: str) -> list:
        """Extract dependency list from common config files."""
        deps = []
        dep_files = {
            'requirements.txt': self._parse_requirements,
            'package.json': self._parse_package_json,
            'pom.xml': self._parse_pom_xml,
            'Gemfile': self._parse_gemfile,
        }
        for fname, parser in dep_files.items():
            fpath = os.path.join(extract_path, fname)
            if os.path.exists(fpath):
                try:
                    deps.extend(parser(fpath))
                except Exception:
                    pass
        return deps[:50]  # Cap at 50

    def _parse_requirements(self, path: str) -> list:
        with open(path) as f:
            lines = f.readlines()
        return [l.strip().split('==')[0].split('>=')[0] for l in lines if l.strip() and not l.startswith('#')]

    def _parse_package_json(self, path: str) -> list:
        import json
        with open(path) as f:
            data = json.load(f)
        deps = list(data.get('dependencies', {}).keys())
        deps += list(data.get('devDependencies', {}).keys())
        return deps

    def _parse_pom_xml(self, path: str) -> list:
        import xml.etree.ElementTree as ET
        tree = ET.parse(path)
        root = tree.getroot()
        ns = {'m': 'http://maven.apache.org/POM/4.0.0'}
        deps = []
        for dep in root.findall('.//m:dependency', ns):
            artifact = dep.find('m:artifactId', ns)
            if artifact is not None:
                deps.append(artifact.text)
        return deps

    def _parse_gemfile(self, path: str) -> list:
        gems = []
        with open(path) as f:
            for line in f:
                line = line.strip()
                if line.startswith("gem '") or line.startswith('gem "'):
                    parts = line.split("'") if "'" in line else line.split('"')
                    if len(parts) >= 2:
                        gems.append(parts[1])
        return gems
