"""python -m studio poc [--skip-voice] [--only 16x9|9x16] | hosttest [--skip-voice] | audition"""
import sys

from . import hosttest, poc

if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    if cmd == "poc":
        only = sys.argv[sys.argv.index("--only") + 1] if "--only" in sys.argv else None
        poc.make(skip_voice="--skip-voice" in sys.argv, only=only)
    elif cmd == "hosttest":
        hosttest.make(skip_voice="--skip-voice" in sys.argv)
    elif cmd == "audition":
        print(hosttest.audition())
    else:
        sys.exit(__doc__)
