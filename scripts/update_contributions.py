"""Build the public contribution calendar snapshot served by GitHub Pages."""

import argparse
from datetime import date, datetime, timedelta, timezone
from html.parser import HTMLParser
import json
import os
from pathlib import Path
import re
import time
from urllib.parse import urlencode
from urllib.request import Request, urlopen


class ContributionCalendar(HTMLParser):
    def __init__(self):
        super().__init__()
        self.cells = {}
        self.counts = {}
        self.heading = ""
        self.capture = None
        self.text = []

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if tag == "td" and "ContributionCalendar-day" in attrs.get("class", "").split():
            self.cells[attrs["id"]] = (date.fromisoformat(attrs["data-date"]), int(attrs["data-level"]))
        elif tag == "tool-tip" and attrs.get("for", "").startswith("contribution-day-component-"):
            self.capture = (tag, attrs["for"])
            self.text = []
        elif tag == "h2" and attrs.get("id") == "js-contribution-activity-description":
            self.capture = (tag, None)
            self.text = []

    def handle_data(self, data):
        if self.capture:
            self.text.append(data)

    def handle_endtag(self, tag):
        if not self.capture or tag != self.capture[0]:
            return
        text = " ".join("".join(self.text).split())
        if tag == "h2":
            self.heading = text
        else:
            match = re.match(r"^(No|[0-9,]+) contributions? on ", text)
            if match:
                value = match.group(1)
                self.counts[self.capture[1]] = int(value.replace(",", "")) if value != "No" else 0
        self.capture = None

    def snapshot(self, expected_label):
        total = re.fullmatch(r"([0-9,]+) contributions? in (.+)", self.heading)
        if not total or total.group(2) != expected_label or not self.cells or self.cells.keys() != self.counts.keys():
            raise ValueError(f"Unexpected or incomplete GitHub calendar for {expected_label}")
        days = [
            {"date": day.isoformat(), "count": self.counts[cell], "level": level}
            for cell, (day, level) in sorted(self.cells.items(), key=lambda item: item[1][0])
        ]
        count = int(total.group(1).replace(",", ""))
        if count != sum(day["count"] for day in days):
            raise ValueError(f"GitHub calendar totals disagree for {expected_label}")
        return {"total": count, "days": days}


def fetch_calendar(username, year=None):
    url = f"https://github.com/users/{username}/contributions"
    if year is not None:
        url += "?" + urlencode({"from": f"{year}-01-01", "to": f"{year}-12-31"})
    request = Request(url, headers={"Accept-Language": "en-US", "User-Agent": "PortfolioCalendar/1.0"})
    parser = ContributionCalendar()
    with urlopen(request, timeout=20) as response:
        parser.feed(response.read().decode("utf-8"))
    parser.close()
    return parser.snapshot(str(year) if year else "the last year")


def fetch_calendar_authenticated(username, token, year=None):
    """Fetch public + private contributions through GitHub GraphQL."""
    now = datetime.now(timezone.utc)
    if year is None:
        start = now - timedelta(days=365)
        end = now
        label = "the last year"
    else:
        start = datetime(year, 1, 1, tzinfo=timezone.utc)
        end = min(datetime(year + 1, 1, 1, tzinfo=timezone.utc) - timedelta(seconds=1), now)
        label = str(year)
    query = """
    query($login: String!, $from: DateTime!, $to: DateTime!) {
      user(login: $login) {
        contributionsCollection(from: $from, to: $to) {
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays { date contributionCount contributionLevel }
            }
          }
        }
      }
    }
    """
    payload = json.dumps({"query": query, "variables": {
        "login": username,
        "from": start.isoformat().replace("+00:00", "Z"),
        "to": end.isoformat().replace("+00:00", "Z"),
    }}).encode("utf-8")
    request = Request(
        "https://api.github.com/graphql",
        data=payload,
        headers={
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
            "User-Agent": "PortfolioCalendar/1.0",
        },
    )
    with urlopen(request, timeout=20) as response:
        result = json.loads(response.read().decode("utf-8"))
    if result.get("errors") or not result.get("data", {}).get("user"):
        raise ValueError("GitHub GraphQL contribution query failed")
    calendar = result["data"]["user"]["contributionsCollection"]["contributionCalendar"]
    levels = {"NONE": 0, "FIRST_QUARTILE": 1, "SECOND_QUARTILE": 2, "THIRD_QUARTILE": 3, "FOURTH_QUARTILE": 4}
    days = [
        {"date": item["date"], "count": item["contributionCount"], "level": levels[item["contributionLevel"]]}
        for week in calendar["weeks"] for item in week["contributionDays"]
    ]
    if calendar["totalContributions"] != sum(item["count"] for item in days):
        raise ValueError(f"GitHub GraphQL totals disagree for {label}")
    return {"total": calendar["totalContributions"], "days": days}


def validate(snapshot):
    days = snapshot["days"]
    dates = [date.fromisoformat(day["date"]) for day in days]
    if not dates or dates != sorted(set(dates)):
        raise ValueError("Missing, duplicate or unordered calendar dates")
    if any(type(day["count"]) is not int or day["count"] < 0 or
           type(day["level"]) is not int or not 0 <= day["level"] <= 4 for day in days):
        raise ValueError("Invalid calendar day")
    if snapshot["total"] != sum(day["count"] for day in days):
        raise ValueError("Contribution totals disagree")
    return snapshot


def restore(username, first_year, now):
    url = f"https://{username.lower()}.github.io/portfolio/contributions.json"
    with urlopen(url, timeout=20) as response:
        data = json.load(response)
    updated = datetime.fromisoformat(data["updatedAt"].replace("Z", "+00:00"))
    if updated > now or updated.year < first_year:
        raise ValueError("Invalid snapshot timestamp")
    for period in ["last-year", *map(str, range(first_year, updated.year + 1))]:
        validate(data["periods"][period])
    print(f"Restored the snapshot from {updated.isoformat()}")
    return data


def refresh(username, first_year, now, token):
    periods = {}
    for year in [None, *range(first_year, now.year + 1)]:
        label = str(year) if year else "last-year"
        for attempt in range(3):
            try:
                data = (fetch_calendar_authenticated(username, token, year)
                        if token else fetch_calendar(username, year))
                periods[label] = validate(data)
                break
            except (OSError, ValueError, KeyError, TypeError) as error:
                if attempt == 2:
                    raise
                print(f"Retrying {label} after {type(error).__name__}")
                time.sleep(5 * (attempt + 1))
        print(f"{label}: {periods[label]['total']} contributions")
    return {"updatedAt": now.isoformat(), "periods": periods}


def main():
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument("username")
    args.add_argument("first_year", type=int)
    args.add_argument("output", type=Path)
    args.add_argument("--restore", action="store_true")
    config = args.parse_args()
    if not re.fullmatch(r"[A-Za-z0-9-]+", config.username):
        args.error("Expected a GitHub username")
    now = datetime.now(timezone.utc)
    token = os.environ.get("GITHUB_CONTRIBUTIONS_TOKEN")
    data = (restore(config.username, config.first_year, now) if config.restore else
            refresh(config.username, config.first_year, now, token))
    config.output.parent.mkdir(parents=True, exist_ok=True)
    config.output.write_text(json.dumps(data, separators=(",", ":")) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
