"""python -m studio hosttest [--skip-voice] | audition"""
import sys

from . import hosttest

if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    if cmd == "hosttest":
        hosttest.make(skip_voice="--skip-voice" in sys.argv)
    elif cmd == "audition":
        print(hosttest.audition())
    else:
        sys.exit(__doc__)
