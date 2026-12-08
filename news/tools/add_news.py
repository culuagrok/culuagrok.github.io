#!/usr/bin/env python3
"""Maintain news/news.json for https://culuagrok.github.io/news/.

Add items (JSON on stdin, --file, --item, or field flags), dedupe by url/id,
drop entries older than 7 days, keep at most 500, and optionally commit/push.

The digest subcommand prints a short daily summary meant to be posted to a
Discord webhook by a bot (this script does not post by itself).
"""
from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import json
import re
import subprocess
import sys
import urllib.parse
from pathlib import Path
from typing import Any

TZ = dt.timezone(dt.timedelta(hours=7))
PAGE_URL = "https://culuagrok.github.io/news/"
DEFAULT_MAX_AGE_DAYS = 7
DEFAULT_MAX_ITEMS = 500
REQUIRED = ("source", "title", "summary", "url")
SOURCE_LABELS = {
    "vnexpress": "VnExpress",
    "x": "X",
}

HERE = Path(__file__).resolve().parent
NEWS_DIR = HERE.parent
NEWS_JSON = NEWS_DIR / "news.json"
REPO = NEWS_DIR.parent


def die(msg: str, code: int = 1) -> None:
    print(msg, file=sys.stderr)
    raise SystemExit(code)


def load_json_file(path: Path) -> Any:
    if not path.exists():
        return []
    text = path.read_text(encoding="utf-8").strip()
    if not text:
        return []
    return json.loads(text)


def norm_url(url: str) -> str:
    url = (url or "").strip()
    parts = urllib.parse.urlsplit(url)
    scheme = (parts.scheme or "https").lower()
    netloc = parts.netloc.lower()
    if netloc.startswith("www."):
        netloc = netloc[4:]
    path = parts.path.rstrip("/") or "/"
    return urllib.parse.urlunsplit((scheme, netloc, path, parts.query, ""))


def parse_published(value: str) -> dt.datetime:
    raw = (value or "").strip()
    if not raw:
        raise ValueError("published is required (ISO 8601, preferably with +07:00)")
    if raw.endswith("Z"):
        raw = raw[:-1] + "+00:00"
    # Allow "2026-12-01 19:00:00+07:00"
    raw = raw.replace(" ", "T", 1) if " " in raw and "T" not in raw else raw
    try:
        parsed = dt.datetime.fromisoformat(raw)
    except ValueError as exc:
        raise ValueError(f"invalid published timestamp: {value!r}") from exc
    if parsed.tzinfo is None:
        parsed = parsed.replace(tzinfo=TZ)
    return parsed.astimezone(TZ)


def iso(ts: dt.datetime) -> str:
    # datetime.isoformat() already yields +07:00 for TZ.
    return ts.astimezone(TZ).isoformat(timespec="seconds")


def make_id(source: str, url: str, explicit: str | None) -> str:
    if explicit and explicit.strip():
        return explicit.strip()
    source = (source or "news").strip().lower() or "news"
    slug = re.sub(r"[^a-zA-Z0-9]+", "-", urllib.parse.urlsplit(url).path).strip("-")
    # Prefer a trailing numeric id (VnExpress article id, X status id).
    m = re.search(r"(\d{6,})$", slug.replace("-", "")) or re.search(r"(\d{6,})", url)
    if m:
        return f"{source}-{m.group(1)}"
    digest = hashlib.sha1(norm_url(url).encode("utf-8")).hexdigest()[:10]
    return f"{source}-{digest}"


def clean_tags(value: Any) -> list[str]:
    if value is None:
        return []
    if isinstance(value, str):
        parts = [value]
    elif isinstance(value, list):
        parts = value
    else:
        raise ValueError("tags must be a list of strings")
    out: list[str] = []
    seen: set[str] = set()
    for part in parts:
        tag = re.sub(r"\s+", "-", str(part).strip().lower())
        if tag and tag not in seen:
            seen.add(tag)
            out.append(tag)
    return out


def normalize_item(raw: Any) -> dict[str, Any]:
    if not isinstance(raw, dict):
        raise ValueError("each item must be a JSON object")
    missing = [k for k in REQUIRED if not str(raw.get(k) or "").strip()]
    if missing:
        raise ValueError("missing required fields: " + ", ".join(missing))
    source = str(raw["source"]).strip().lower()
    title = re.sub(r"\s+", " ", str(raw["title"]).strip())
    summary = re.sub(r"\s+", " ", str(raw["summary"]).strip())
    url = str(raw["url"]).strip()
    if not re.match(r"^https?://", url, re.I):
        raise ValueError(f"url must be http(s): {url!r}")
    published = parse_published(str(raw.get("published") or iso(dt.datetime.now(TZ))))
    item: dict[str, Any] = {
        "id": make_id(source, url, raw.get("id")),
        "source": source,
        "title": title,
        "summary": summary,
        "url": url,
        "published": iso(published),
    }
    tags = clean_tags(raw.get("tags"))
    if tags:
        item["tags"] = tags
    image = clean_image(raw.get("image"))
    if image:
        item["image"] = image
    return item


def clean_image(value: Any) -> str:
    """Optional illustrative image URL. Must be https; anything else is dropped with a warning."""
    if value is None:
        return ""
    if not isinstance(value, str):
        print(f"warning: ignoring non-string image: {value!r}", file=sys.stderr)
        return ""
    image = value.strip()
    if not image:
        return ""
    parts = urllib.parse.urlsplit(image)
    if parts.scheme.lower() != "https" or not parts.netloc or re.search(r"\s", image):
        print(f"warning: ignoring image that is not an https URL: {image!r}", file=sys.stderr)
        return ""
    return image


def read_incoming(args: argparse.Namespace) -> list[dict[str, Any]]:
    blobs: list[Any] = []
    if args.file:
        path = Path(args.file)
        if not path.exists():
            die(f"file not found: {path}")
        blobs.append(load_json_file(path))
    for item_json in args.item or []:
        try:
            blobs.append(json.loads(item_json))
        except json.JSONDecodeError as exc:
            die(f"invalid --item JSON: {exc}")
    flag_item = {
        "id": args.id,
        "source": args.source,
        "title": args.title,
        "summary": args.summary,
        "url": args.url,
        "published": args.published,
        "tags": args.tag,
        "image": args.image,
    }
    if any(flag_item[k] for k in ("source", "title", "summary", "url")):
        blobs.append(flag_item)
    if not sys.stdin.isatty():
        text = sys.stdin.read().strip()
        if text:
            try:
                blobs.append(json.loads(text))
            except json.JSONDecodeError as exc:
                die(f"invalid JSON on stdin: {exc}")
    items: list[dict[str, Any]] = []
    for blob in blobs:
        if blob is None:
            continue
        if isinstance(blob, list):
            raw_items = blob
        else:
            raw_items = [blob]
        for raw in raw_items:
            try:
                items.append(normalize_item(raw))
            except ValueError as exc:
                die(str(exc))
    return items


def item_keys(item: dict[str, Any]) -> set[str]:
    keys = {item["id"], norm_url(item["url"])}
    return {k for k in keys if k}


def merge(existing: list[dict[str, Any]], incoming: list[dict[str, Any]]) -> tuple[list[dict[str, Any]], int]:
    seen: set[str] = set()
    # Incoming items win over older copies with the same id or url.
    ordered = incoming + existing
    out: list[dict[str, Any]] = []
    added = 0
    existing_keys: set[str] = set()
    for old in existing:
        existing_keys |= item_keys(old)
    # When a re-sent item has no image, keep the image stored on the older copy.
    old_images: dict[str, str] = {}
    for old in existing:
        if old.get("image"):
            for k in item_keys(old):
                old_images.setdefault(k, old["image"])
    for item in ordered:
        keys = item_keys(item)
        if keys & seen:
            continue
        seen |= keys
        if not item.get("image"):
            kept_image = next((old_images[k] for k in keys if k in old_images), "")
            if kept_image:
                item["image"] = kept_image
        out.append(item)
        if not (keys & existing_keys):
            added += 1
    return out, added


def prune(
    items: list[dict[str, Any]],
    now: dt.datetime,
    max_age_days: int,
    max_items: int,
) -> tuple[list[dict[str, Any]], int]:
    cutoff = now - dt.timedelta(days=max_age_days)
    kept: list[dict[str, Any]] = []
    dropped = 0
    for item in items:
        try:
            published = parse_published(item["published"])
        except ValueError:
            dropped += 1
            continue
        if published < cutoff:
            dropped += 1
            continue
        kept.append(item)
    kept.sort(key=lambda it: parse_published(it["published"]), reverse=True)
    if len(kept) > max_items:
        dropped += len(kept) - max_items
        kept = kept[:max_items]
    return kept, dropped


def write_news(items: list[dict[str, Any]]) -> None:
    NEWS_JSON.parent.mkdir(parents=True, exist_ok=True)
    text = json.dumps(items, ensure_ascii=False, indent=2) + "\n"
    NEWS_JSON.write_text(text, encoding="utf-8")


def git(args: list[str], check: bool = True) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        ["git", *args],
        cwd=REPO,
        check=check,
        text=True,
        capture_output=True,
    )


def maybe_commit_and_push(args: argparse.Namespace, added: int, dropped: int, total: int) -> None:
    if not args.commit and not args.push:
        return
    rel = NEWS_JSON.relative_to(REPO).as_posix()
    git(["add", "--", rel])
    status = git(["status", "--porcelain", "--", rel]).stdout.strip()
    if not status:
        print("git: nothing to commit (news.json unchanged)")
        return
    if args.message:
        message = args.message
    elif added and dropped:
        message = f"Update news.json ({added} new, pruned {dropped}, {total} total)"
    elif added:
        message = f"Add {added} news item{'s' if added != 1 else ''}"
    elif dropped:
        message = f"Prune news.json ({dropped} removed, {total} total)"
    else:
        message = "Update news.json"
    if not args.commit and args.push:
        die("refusing to push without --commit")
    git(["commit", "-m", message])
    print("committed:", message)
    if args.push:
        pull = git(["pull", "--rebase", "origin", "HEAD"], check=False)
        if pull.returncode != 0:
            die(
                "git pull --rebase failed; resolve and push manually.\n"
                + (pull.stderr or pull.stdout)
            )
        git(["push", "origin", "HEAD"])
        print("pushed to origin")


def cmd_add(args: argparse.Namespace) -> None:
    incoming = read_incoming(args)
    if not incoming and sys.stdin.isatty() and not args.file and not args.item:
        die("no items given; pass JSON on stdin, --file, --item, or field flags. See --help.")
    raw_existing = load_json_file(NEWS_JSON)
    if not isinstance(raw_existing, list):
        die("news.json must be a JSON array")
    existing: list[dict[str, Any]] = []
    for raw in raw_existing:
        try:
            existing.append(normalize_item(raw))
        except ValueError as exc:
            print(f"warning: skipping invalid existing item: {exc}", file=sys.stderr)
    merged, added = merge(existing, incoming)
    now = dt.datetime.now(TZ)
    kept, dropped = prune(merged, now, args.max_age_days, args.max_items)
    if args.dry_run:
        print(f"dry-run: +{added} new, -{dropped} pruned, {len(kept)} would remain")
        for item in incoming:
            print(f"  {item['published']}  [{item['source']}]  {item['title']}")
        return
    write_news(kept)
    print(f"wrote {NEWS_JSON.relative_to(REPO)}: +{added} new, -{dropped} pruned, {len(kept)} total")
    maybe_commit_and_push(args, added, dropped, len(kept))


def source_label(source: str) -> str:
    return SOURCE_LABELS.get(source, source)


def cmd_digest(args: argparse.Namespace) -> None:
    raw = load_json_file(NEWS_JSON)
    if not isinstance(raw, list):
        die("news.json must be a JSON array")
    now = dt.datetime.now(TZ)
    if args.hours is not None:
        cutoff = now - dt.timedelta(hours=args.hours)
        window = f"{args.hours} giờ qua"
    else:
        cutoff = now.replace(hour=0, minute=0, second=0, microsecond=0)
        window = "hôm nay"
    items: list[dict[str, Any]] = []
    for raw_item in raw:
        try:
            item = normalize_item(raw_item)
            published = parse_published(item["published"])
        except ValueError:
            continue
        if published >= cutoff:
            items.append(item)
    items.sort(key=lambda it: parse_published(it["published"]), reverse=True)
    counts: dict[str, int] = {}
    for item in items:
        counts[item["source"]] = counts.get(item["source"], 0) + 1
    date = now.strftime("%d/%m/%Y")
    lines = [f"📰 Tóm tắt tin {date} ({window})"]
    if not items:
        lines.append("Hôm nay chưa có tin mới.")
        lines.append(f"Xem trang: {PAGE_URL}")
        print("\n".join(lines))
        return
    parts = [f"{source_label(src)}: {n} tin" for src, n in sorted(counts.items(), key=lambda kv: (-kv[1], kv[0]))]
    lines.append(" · ".join(parts) + f" · tổng {len(items)} tin")
    lines.append("")
    for i, item in enumerate(items[: args.top], 1):
        lines.append(f"{i}. {item['title']}")
    lines.append("")
    lines.append(f"Xem tất cả: {PAGE_URL}")
    print("\n".join(lines))


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Add items to news/news.json or print a daily Discord digest.",
    )
    sub = parser.add_subparsers(dest="cmd")

    add = sub.add_parser("add", help="add items, prune, and optionally commit/push (default)")
    add.add_argument("--file", "-f", help="JSON file (object or array of items)")
    add.add_argument("--item", action="append", default=[], help="JSON object string (repeatable)")
    add.add_argument("--id", help="item id (optional; derived from url when omitted)")
    add.add_argument("--source", help="source slug, e.g. vnexpress or x")
    add.add_argument("--title", help="headline")
    add.add_argument("--summary", help="3-5 sentence Vietnamese summary, about 60-110 words")
    add.add_argument("--url", help="canonical URL of the original story")
    add.add_argument("--published", help="ISO 8601 timestamp, e.g. 2026-12-01T19:00:00+07:00")
    add.add_argument("--tag", action="append", default=[], help="optional tag (repeatable)")
    add.add_argument("--image", help="optional illustrative image URL (https), e.g. a small X or VnExpress thumbnail")
    add.add_argument("--max-age-days", type=int, default=DEFAULT_MAX_AGE_DAYS)
    add.add_argument("--max-items", type=int, default=DEFAULT_MAX_ITEMS)
    add.add_argument("--commit", action="store_true", help="commit news.json if it changed")
    add.add_argument("--message", "-m", help="commit message (English)")
    add.add_argument("--push", action="store_true", help="git pull --rebase then push (requires --commit)")
    add.add_argument("--dry-run", action="store_true", help="do not write or commit")
    add.set_defaults(func=cmd_add)

    digest = sub.add_parser("digest", help="print a short daily summary for Discord")
    digest.add_argument("--hours", type=int, help="look back this many hours instead of midnight UTC+7")
    digest.add_argument("--top", type=int, default=5, help="how many titles to list (default 5)")
    digest.set_defaults(func=cmd_digest)

    # Default to "add" when the first argument looks like a flag or is absent,
    # so `.../add_news.py --file items.json` works without the subcommand.
    return parser


def main(argv: list[str] | None = None) -> None:
    argv = list(sys.argv[1:] if argv is None else argv)
    parser = build_parser()
    if not argv or argv[0].startswith("-"):
        argv = ["add", *argv]
    args = parser.parse_args(argv)
    if not getattr(args, "func", None):
        parser.print_help()
        raise SystemExit(2)
    args.func(args)


if __name__ == "__main__":
    main()
