"""Register every asset of the Epictetus pilot: python episodes/epictetus/assets.py [--force]

date / place / depicts are the on-screen label, read on each Commons page. No portrait of Epictetus from life exists:
every likeness is an engraving made 1,500 years later, and the label says so with its date. The lamps are lamps of his
era or type, never "his" lamp.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from studio import archive as a  # noqa: E402

C = [
    ("epictetus", "Epicteti Enchiridion Latinis versibus adumbratum (Oxford 1715) frontispiece.jpg", "1715", "Oxford",
     "Epictetus, frontispiece of an edition of his Enchiridion"),
    ("epictetus_bonnart", "Epictetus - Henri Bonnart engraving c. 1700.png", "c. 1700", "",
     "Epictetus as imagined in an engraving by Henri Bonnart"),
    ("epictetus_1653", "Epictetus portrait from Les Morales de Plutarque, Sénèque, Socrate et Epictète, 1653, Indian ink.png",
     "1653", "", "Epictetus as imagined in a 1653 book of moral philosophers"),
    ("lamp_2c", "Terracotta oil lamp MET DP233.jpg", "2nd century AD", "Metropolitan Museum of Art",
     "Roman terracotta oil lamp of his era"),
    ("lamp_2c_b", "Terracotta oil lamp MET DP232.jpg", "2nd century AD", "Metropolitan Museum of Art",
     "Roman terracotta oil lamp of his era"),
    ("iron_lamp", "Roman lamp, reconstructed view (Treasure case 2015 T909). Copyright North Herts Museum Service (FindID 621821).jpg",
     "", "North Hertfordshire Museum", "Reconstruction drawing of a Roman iron lamp"),
    ("nicopolis", "IAN F2030 Nicopolis Main Roman Baths.tiff", "1913", "Nicopolis, Epirus",
     "Ruins of the Roman baths at Nicopolis, where Epictetus taught"),
    ("bust_munich", "Marcus Aurelius Glyptothek Munich.jpg", "", "Glyptothek, Munich", "Marble bust of Marcus Aurelius"),
]

if __name__ == "__main__":
    force = "--force" in sys.argv
    for aid, title, date, place, depicts in C:
        try:
            info = a.add_commons(aid, title, date=date, place=place, depicts=depicts, force=force)
            print(f"{aid:18s} {info['status']:8s} {info['license_code']:8s} {info.get('width')}x{info.get('height')} | {info['description'][:120]} | {info['author'][:40]}")
        except SystemExit as e:
            print(aid, "NOT FOUND", e)
