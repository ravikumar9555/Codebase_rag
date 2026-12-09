import hashlib, re, shutil, subprocess
from pathlib import Path
from urllib.parse import urlparse
from .config import settings

ALLOWED={".py",".js",".jsx",".ts",".tsx",".java",".kt",".go",".rs",".c",".h",".cpp",".hpp",".cs",".php",".rb",".swift",
        ".scala",".sql",".html",".css",".scss",".json",".yaml",".yml",".toml",".md",".txt",".xml",".sh",".properties",".gradle"}

IGNORED={".git","node_modules","vendor","dist","build","target",".next",".venv","venv","__pycache__","coverage"}

SECRETS={".env",".env.local",".env.production","id_rsa","id_ed25519","credentials.json","secrets.yaml","secrets.yml"}

def parse_github_url(url):
    p=urlparse(url.strip())
    
    if p.scheme!="https" or p.hostname!="github.com":
        raise ValueError("Only public HTTPS GitHub URLs are supported.")
    
    parts = []
    clean_path = p.path.strip("/")

    for x in clean_path.split("/"):
        if x:
            parts.append(x)
    
    if len(parts)<2:
        raise ValueError("URL must look like https://github.com/owner/repository")
    
    owner,name=parts[0],re.sub(r"\.git$","",parts[1])
    
    if not re.fullmatch(r"[A-Za-z0-9_.-]+",owner) or not re.fullmatch(r"[A-Za-z0-9_.-]+",name):
        raise ValueError("Invalid GitHub owner or repository name.")
    
    return owner,name




def safe_clone(url: str, branch: str , repo_id: str):
    owner, name = parse_github_url(url)

    target = Path(settings.repo_dir).resolve() / repo_id
    target.parent.mkdir(parents=True, exist_ok=True)

    cmd = [
        "git",
        "-c", "protocol.ext.allow=never",
        "clone",
        "--depth", "1",
        "--no-tags",
    ]

    if branch and branch.strip():
        cmd += ["--branch", branch.strip()]

    cmd += ["--", f"https://github.com/{owner}/{name}.git", str(target)]

    try:
        subprocess.run(cmd, check=True, capture_output=True, text=True, timeout=180)
    except subprocess.TimeoutExpired as e:
        shutil.rmtree(target, ignore_errors=True)
        raise ValueError("Repository clone timed out.") from e
    except subprocess.CalledProcessError as e:
        shutil.rmtree(target, ignore_errors=True)
        error_msg = (e.stderr or "git clone failed")[-1000:]
        raise ValueError(f"Could not clone repository: {error_msg}") from e

    sha = subprocess.run(
        ["git", "-C", str(target), "rev-parse", "HEAD"],
        check=True,
        capture_output=True,
        text=True,
    ).stdout.strip()

    actual_branch = subprocess.run(
        ["git", "-C", str(target), "branch", "--show-current"],
        check=True,
        capture_output=True,
        text=True,
    ).stdout.strip()

    resolved_branch = actual_branch or branch or "default"
    return target, owner, name, sha, resolved_branch

def iter_source_files(root):
    count = 0

    for path in root.rglob("*"):
        # 1. Skip directories and symlinks to directories
        if not path.is_file():
            continue

        rel = path.relative_to(root)
        filename_lower = path.name.lower()

        # 2. Skip ignored folders (e.g., .git, node_modules)
        in_ignored_folder = False
        for part in rel.parts:
            if part in IGNORED:
                in_ignored_folder = True
                break
        if in_ignored_folder:
            continue

        # 3. Skip secret files, .env files, and unsupported file extensions
        if filename_lower in SECRETS or filename_lower.startswith(".env"):
            continue
        if path.suffix.lower() not in ALLOWED:
            continue

        # 4. Read and validate file size, binary content, and UTF-8 encoding
        try:
            if path.stat().st_size > settings.max_file_bytes:
                continue

            raw = path.read_bytes()

            # Null bytes indicate a binary file masquerading with a text extension
            if b"\x00" in raw:
                continue

            content = raw.decode("utf-8", errors="strict")
        except (OSError, UnicodeDecodeError):
            continue

        # 5. Skip files containing embedded private keys
        if (
            "-----BEGIN PRIVATE KEY-----" in content
            or "-----BEGIN RSA PRIVATE KEY-----" in content
        ):
            continue

        # 6. Yield clean relative POSIX path and text content
        yield rel.as_posix(), content

        count += 1
        if count >= settings.max_files:
            break

def chunk_text(file_path: str, content: str):
    lines = content.splitlines()
    if not lines:
        return []

    size = max(10, settings.chunk_lines)
    overlap = min(max(0, settings.chunk_overlap), size - 1)

    out = []
    start = 0

    while start < len(lines):
        end = min(start + size, len(lines))
        body = "\n".join(lines[start:end]).strip()

        if body:
            raw_key = f"{file_path}{start + 1}{body}"
            digest = hashlib.sha256(raw_key.encode()).hexdigest()

            out.append({
                "id": digest,
                "file_path": file_path,
                "start_line": start + 1,
                "end_line": end,
                "content": body,
            })

        if end == len(lines):
            break

        start = end - overlap

    return out