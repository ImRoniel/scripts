import csv
import json
import re
import sys
import xml.etree.ElementTree as ElementTree
import zipfile
from pathlib import Path


def extract(source, destination):
    destination.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(source) as archive:
        document = ElementTree.fromstring(archive.read("word/document.xml"))
    namespace = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}
    paragraphs = [
        "".join(node.text or "" for node in paragraph.findall(".//w:t", namespace))
        for paragraph in document.findall(".//w:p", namespace)
    ]
    (destination / "master-extracted.txt").write_text("\n".join(paragraphs) + "\n")
    issues = []
    for table in document.findall(".//w:tbl", namespace):
        for row in table.findall("w:tr", namespace):
            cells = [
                "".join(node.text or "" for node in cell.findall(".//w:t", namespace))
                for cell in row.findall("w:tc", namespace)
            ]
            if len(cells) != 5 or not re.fullmatch(r"TC-\d{3}", cells[0]):
                continue
            identifier, title, estimate, needs, acceptance = cells
            member, points = (int(value.strip()) for value in estimate.split("/"))
            dependencies = []
            for part in needs.split(","):
                numbers = re.findall(r"\d+", part)
                if len(numbers) == 2:
                    dependencies.extend(range(int(numbers[0]), int(numbers[1]) + 1))
                elif numbers:
                    dependencies.append(int(numbers[0]))
            issues.append({
                "id": identifier, "title": title, "storyPoints": points,
                "sprint": (int(identifier[3:]) - 1) // 10 + 1,
                "priority": "P1" if identifier in {"TC-045", "TC-049"} else "P0",
                "memberPlaceholder": f"M{member}", "assignee": None,
                "dependencies": [f"TC-{number:03}" for number in dependencies],
                "acceptanceCriteria": acceptance,
            })
    assert {issue["id"] for issue in issues} == {f"TC-{number:03}" for number in range(1, 61)}
    indexed = {issue["id"]: issue for issue in issues}
    ordered = []
    visiting = set()

    def visit(identifier):
        assert identifier in indexed, f"Unknown dependency {identifier}"
        assert identifier not in visiting, f"Cycle at {identifier}"
        if identifier in ordered:
            return
        visiting.add(identifier)
        for dependency in indexed[identifier]["dependencies"]:
            visit(dependency)
        visiting.remove(identifier)
        ordered.append(identifier)

    for issue in issues:
        visit(issue["id"])
    assert ordered.index("TC-015") < ordered.index("TC-013")
    total = sum(issue["storyPoints"] for issue in issues)
    assert total == 285, f"Source total differs: {total}"
    milestones = [{"number": sprint, "title": f"Sprint {sprint}", "weeks": [2*sprint-1, 2*sprint],
                   "storyPoints": sum(issue["storyPoints"] for issue in issues if issue["sprint"] == sprint)}
                  for sprint in range(1, 7)]
    for name, value in [("issues", issues), ("milestones", milestones),
                        ("labels", [{"name": value} for value in ["P0", "P1", "blocked", "research", "backend", "frontend", "blockchain", "ai"]]),
                        ("integrity", {"issues": len(issues), "storyPoints": total, "cycles": [], "buildOrder": ordered})]:
        (destination / f"{name}.json").write_text(json.dumps(value, indent=2) + "\n")
    with (destination / "issues.csv").open("w", newline="") as output:
        writer = csv.DictWriter(output, fieldnames=list(issues[0]))
        writer.writeheader()
        writer.writerows({**issue, "dependencies": ",".join(issue["dependencies"])} for issue in issues)
    (destination / "backlog.md").write_text("# TorqueChain backlog\n\nExtracted from the supplied master. Estimates are planned work, not completed functionality.\n\n" + "\n\n".join(
        f"## {issue['id']} — {issue['title']}\n\nSprint {issue['sprint']} · {issue['storyPoints']} points · {issue['priority']} · {issue['memberPlaceholder']} (confirm assignment)\n\nDependencies: {', '.join(issue['dependencies']) or 'none'}\n\nAcceptance: {issue['acceptanceCriteria']}" for issue in issues) + "\n")
    (destination / "roadmap.md").write_text("# Roadmap\n\n60 planned issues, 285 points, six two-week sprints. TC-015 precedes TC-013.\n\n" + "\n".join(f"- {item['title']}: weeks {item['weeks']}, {item['storyPoints']} points" for item in milestones) + "\n\nNo issues are sent to GitHub. After reviewing assignees and repository permissions, use issues.json with `gh issue create --title ... --body-file ...` for each reviewed issue. GitHub issue numbers will differ; retain TC identifiers in titles.\n")
    print(json.dumps({"issues": len(issues), "storyPoints": total, "sprints": milestones}))


if __name__ == "__main__":
    extract(Path(sys.argv[1]), Path(sys.argv[2]))
