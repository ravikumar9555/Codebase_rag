import hashlib, re, shutil, subprocess
from pathlib import Path
from urllib.parse import urlparse
from .config import settings
ALLOWED={".py",".js",".jsx",".ts",".tsx",".java",".kt",".go",".rs",".c",".h",".cpp",".hpp",".cs",".php",".rb",".swift",".scala",".sql",".html",".css",".scss",".json",".yaml",".yml",".toml",".md",".txt",".xml",".sh",".properties",".gradle"}
IGNORED={".git","node_modules","vendor","dist","build","target",".next",".venv","venv","__pycache__","coverage"}
SECRETS={".env",".env.local",".env.production","id_rsa","id_ed25519","credentials.json","secrets.yaml","secrets.yml"}

def parse_github_url(url):
    p=urlparse(url.strip())
    if p.scheme!="https" or p.hostname!="github.com": raise ValueError("Only public HTTPS GitHub URLs are supported.")
    parts=[x for x in p.path.strip("/").split("/") if x]
    if len(parts)<2: raise ValueError("URL must look like https://github.com/owner/repository")
    owner,name=parts[0],re.sub(r"\.git$","",parts[1])
    if not re.fullmatch(r"[A-Za-z0-9_.-]+",owner) or not re.fullmatch(r"[A-Za-z0-9_.-]+",name): raise ValueError("Invalid GitHub owner or repository name.")
    return owner,name

def safe_clone(url, branch, repo_id):
    owner,name=parse_github_url(url); target=Path(settings.repo_dir).resolve()/repo_id; target.parent.mkdir(parents=True,exist_ok=True)
    cmd=["git","-c","protocol.ext.allow=never","clone","--depth","1","--no-tags"]
    if branch and branch.strip(): cmd += ["--branch",branch.strip()]
    cmd += ["--",f"https://github.com/{owner}/{name}.git",str(target)]
    try: subprocess.run(cmd,check=True,capture_output=True,text=True,timeout=180)
    except subprocess.TimeoutExpired as e: shutil.rmtree(target,ignore_errors=True); raise ValueError("Repository clone timed out.") from e
    except subprocess.CalledProcessError as e: shutil.rmtree(target,ignore_errors=True); raise ValueError("Could not clone repository: "+(e.stderr or "git clone failed")[-1000:]) from e
    sha=subprocess.run(["git","-C",str(target),"rev-parse","HEAD"],check=True,capture_output=True,text=True).stdout.strip()
    actual=subprocess.run(["git","-C",str(target),"branch","--show-current"],check=True,capture_output=True,text=True).stdout.strip()
    return target,owner,name,sha,actual or branch or "default"

def iter_source_files(root):
    count=0
    for path in root.rglob("*"):
        if not path.is_file(): continue
        rel=path.relative_to(root)
        if any(part in IGNORED for part in rel.parts) or path.name.lower() in SECRETS or path.name.lower().startswith(".env") or path.suffix.lower() not in ALLOWED: continue
        try:
            if path.stat().st_size>settings.max_file_bytes: continue
            raw=path.read_bytes()
            if b"\x00" in raw: continue
            content=raw.decode("utf-8",errors="strict")
        except (OSError,UnicodeDecodeError): continue
        if "-----BEGIN PRIVATE KEY-----" in content or "-----BEGIN RSA PRIVATE KEY-----" in content: continue
        yield rel.as_posix(),content
        count+=1
        if count>=settings.max_files: break

def chunk_text(file_path,content):
    lines=content.splitlines()
    if not lines: return []
    size=max(10,settings.chunk_lines); overlap=min(max(0,settings.chunk_overlap),size-1); out=[]; start=0
    while start<len(lines):
        end=min(start+size,len(lines)); body="\n".join(lines[start:end]).strip()
        if body:
            digest=hashlib.sha256((file_path+str(start+1)+body).encode()).hexdigest()
            out.append({"id":digest,"file_path":file_path,"start_line":start+1,"end_line":end,"content":body})
        if end==len(lines): break
        start=end-overlap
    return out
