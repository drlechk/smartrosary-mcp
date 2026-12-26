"""Ship the Skill ZIP and a desktop installer without npm or build tools."""
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

root = Path("dist/Smart Rosary")
artifacts = ("server.mjs", "version.txt", "LICENSE", "NOTICE.txt", "install.cjs",
             "Start.html", "Install macOS.command", "Install Windows.cmd", "smartrosary-webmcp.zip")
with ZipFile("dist/smartrosary-codex.zip", "w", compression=ZIP_DEFLATED) as output:
    for name in artifacts:
        item = ZipInfo(f"{root.name}/{name}")
        item.create_system = 3
        item.external_attr = (0o100755 if name.endswith(".command") else 0o100644) << 16
        output.writestr(item, (root / name).read_bytes(), compress_type=ZIP_DEFLATED)
    with ZipFile(root / artifacts[-1]) as skill:
        for name in skill.namelist():
            if name.startswith("/") or ".." in Path(name).parts:
                raise ValueError("Invalid skill member")
            item = ZipInfo(f"{root.name}/{name}")
            item.create_system = 3
            item.external_attr = 0o100644 << 16
            output.writestr(item, skill.read(name), compress_type=ZIP_DEFLATED)
