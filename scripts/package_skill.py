"""Build a reproducible single-skill download without repository files."""
from argparse import ArgumentParser
from io import BytesIO
from pathlib import Path
from zipfile import ZipFile, ZipInfo

root = Path(__file__).resolve().parents[1]
skill = root / "skills/smartrosary-webmcp"
output = skill.with_suffix(".zip")
files = ("SKILL.md", "agents/openai.yaml", "assets/smart-rosary.png", "assets/smart-rosary.svg")


def package():
    data = BytesIO()
    with ZipFile(data, "w") as archive:
        for name in files:
            path = skill / name
            if not path.resolve().is_relative_to(skill.resolve()) or path.is_symlink():
                raise ValueError(f"Expected local file: {name}")
            info = ZipInfo(f"{skill.name}/{name}")
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, path.read_bytes())
    return data.getvalue()


if __name__ == "__main__":
    parser = ArgumentParser()
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    data = package()
    if args.check:
        if not output.is_file() or output.read_bytes() != data:
            raise SystemExit("Skill archive is out of date. Run npm run build.")
    else:
        output.write_bytes(data)
