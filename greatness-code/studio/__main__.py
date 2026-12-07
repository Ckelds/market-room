"""The Greatness Code studio (pipeline forked from The History of Greatness).

  python -m studio research-check <slug>            open every source page and confirm each fact's evidence
  python -m studio check <slug> [--script NAME]       facts, quotes, numbers, licences, files (blocks rendering)
  python -m studio archive list                       the licence register
  python -m studio archive approve <id> "<why>"       a human approves an asset in 'review'
  python -m studio archive block <id> "<why>"
  python -m studio fetch <slug>                       download every asset the episode uses
  python -m studio make <slug> [--script short1.json] [--vertical] [--allow-review] [--skip-voice [--reuse-video]] [--dry]
  python -m studio thumbnail <slug>                   out/<slug>-script/thumbnail.png from the script's thumbnail block
  python -m studio thumbnails-retry                   set every thumbnail in thumbnails/pending.json (after phone check)
  python -m studio auth youtube                       once, on the owner's computer (writes secrets/youtube_token.json)
  python -m studio channel setup|whoami               channel description, keywords, banner, playlists / token check
  python -m studio upload <slug> [--script NAME]      rendered job -> PRIVATE upload, checklist in published/
  python -m studio publish <slug> [--script NAME] [--at RFC3339]   only when every box in published/<job>.md is ticked
"""
from __future__ import annotations

import argparse
import sys
import time

from . import archive, greatness, research


def main(argv: list[str] | None = None) -> None:
    ap = argparse.ArgumentParser(prog="studio", description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("research-check"); p.add_argument("slug")
    p = sub.add_parser("check"); p.add_argument("slug"); p.add_argument("--script", default="script.json")
    p.add_argument("--allow-review", action="store_true")
    p = sub.add_parser("archive"); p.add_argument("action", choices=["list", "approve", "block"])
    p.add_argument("id", nargs="?"); p.add_argument("why", nargs="?")
    p = sub.add_parser("fetch"); p.add_argument("slug"); p.add_argument("--script", default="script.json")
    p = sub.add_parser("make"); p.add_argument("slug"); p.add_argument("--script", default="script.json")
    p.add_argument("--vertical", action="store_true"); p.add_argument("--allow-review", action="store_true",
                                                                     help="render a draft with assets still in review")
    p.add_argument("--skip-voice", action="store_true"); p.add_argument("--refresh", action="store_true")
    p.add_argument("--reuse-video", action="store_true", help="with --skip-voice: keep the rendered video, redo the paperwork")
    p.add_argument("--dry", action="store_true", help="voice + quality gate only, no render")
    p = sub.add_parser("thumbnail"); p.add_argument("slug")
    sub.add_parser("thumbnails-retry")
    p = sub.add_parser("auth"); p.add_argument("service", choices=["youtube"])
    p = sub.add_parser("channel"); p.add_argument("action", choices=["setup", "whoami"])
    p = sub.add_parser("upload"); p.add_argument("slug"); p.add_argument("--script", default="script.json")
    p = sub.add_parser("publish"); p.add_argument("slug"); p.add_argument("--script", default="script.json")
    p.add_argument("--at", help="schedule instead of publishing now, e.g. 2027-01-10T16:00:00Z")
    a = ap.parse_args(argv)

    if a.cmd == "thumbnails-retry":
        from . import channel
        return channel.retry_thumbnails()
    if a.cmd == "thumbnail":
        from . import thumbnail
        print(thumbnail.make(a.slug))
        return
    if a.cmd == "auth":
        from . import youtube
        youtube.authorize()
        return
    if a.cmd in ("channel", "upload", "publish"):
        from . import channel, youtube
        if a.cmd == "channel" and a.action == "whoami":
            print(youtube.my_channels(), "configured:", channel.cfg()["youtube"]["channel_id"] or "(not set)")
        elif a.cmd == "channel":
            channel.setup()
        elif a.cmd == "upload":
            channel.upload(a.slug, a.script)
        else:
            channel.publish(a.slug, a.script, a.at)
        return

    if a.cmd == "research-check":
        probs = research.check(greatness.episode_dir(a.slug) / "research.json")
        print("\n".join(probs) or "every fact found on its page")
        sys.exit(1 if probs else 0)
    if a.cmd == "check":
        probs, warns = greatness.check(a.slug, allow_review=a.allow_review, script_name=a.script)
        for w in warns:
            print("warning:", w)
        for pr in probs:
            print("BLOCKING:", pr)
        print(f"{len(probs)} blocking, {len(warns)} warnings")
        sys.exit(1 if probs else 0)
    if a.cmd == "archive":
        reg = archive.registry()["assets"]
        if a.action == "list":
            for k, v in reg.items():
                print(f"{v['status']:8} {k:22} {v['license'][:20]:20} {v['source_page']}")
            return
        if not a.id or not a.why:
            raise SystemExit("approve/block need an id and a reason")
        archive.set_status(a.id, "approved" if a.action == "approve" else "blocked", a.why)
        print(a.action, a.id)
        return
    if a.cmd == "fetch":
        script, _ = greatness.load(a.slug, a.script)
        for aid in greatness.used_assets(script):
            print(aid, archive.fetch(aid))
            time.sleep(8)
        return
    if a.cmd == "make":
        out = greatness.make(a.slug, script_name=a.script, vertical=a.vertical, allow_review=a.allow_review,
                             refresh=a.refresh, skip_voice=a.skip_voice,
                             reuse_video=a.reuse_video, dry=a.dry)
        print(out)


if __name__ == "__main__":
    main()
