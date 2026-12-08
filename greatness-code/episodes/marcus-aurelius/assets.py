"""Register every asset of the Marcus Aurelius pilot: python episodes/marcus-aurelius/assets.py [--force]

date / place / depicts are what the on-screen label says; each was read on the file's Commons page. The two AI
illustrations come from the owner's production guide (assets/references/) and are labelled on screen as AI-generated.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from studio import archive as a  # noqa: E402

C = [
    # id, Commons title, date (label), place, depicts
    ("bust_munich", "Marcus Aurelius Glyptothek Munich.jpg", "", "Glyptothek, Munich",
     "Marble bust of Marcus Aurelius"),
    ("equestrian", "Ancient statue of emperor Marcus Aurelius.jpg", "2024-02-11", "Capitoline Hill, Rome",
     "Bronze replica of the equestrian statue of Marcus Aurelius"),
    ("delacroix", "Delacroix-Marc Aurèle-MBA-Lyon.jpg", "1844", "Musée des Beaux-Arts de Lyon",
     "Last Words of the Emperor Marcus Aurelius, painting by Eugène Delacroix"),
    ("vien", "Marcus Aurelius Distributing Bread to the People 1765 Joseph-Marie Vien.jpg", "1765", "",
     "Marcus Aurelius distributing bread to the people, painting by Joseph-Marie Vien"),
    ("column", "Marcus Aurelius Column, Rome, Italy.jpg", "2013-08-25", "Rome",
     "The Column of Marcus Aurelius"),
    ("column_detail", "Column of Marcus Aurelius, detail, Rome, Italy.jpg", "2013-08-25", "Rome",
     "Relief on the Column of Marcus Aurelius"),
    ("epictetus", "Epicteti Enchiridion Latinis versibus adumbratum (Oxford 1715) frontispiece.jpg", "1715", "Oxford",
     "Epictetus, frontispiece of an edition of his Enchiridion"),
    ("aureus", "Marcus Aurelius, aureus, AD 174, RIC III 295.jpg", "AD 174", "",
     "Gold coin (aureus) of Marcus Aurelius"),
    ("gataker_1697", "Minerva en Ceres met afbeelding van mensen werkend op het land Titelpagina voor Thomas Gataker, "
     "Marci Antonini imperatoris de rebus suis, sive de eis qae ad se pertinere censebat, 1697, RP-P-1982-1171.jpg",
     "1697", "Rijksmuseum, Amsterdam", "Title page of Thomas Gataker's edition of the Meditations"),
]

if __name__ == "__main__":
    force = "--force" in sys.argv
    for aid, title, date, place, depicts in C:
        info = a.add_commons(aid, title, date=date, place=place, depicts=depicts, force=force)
        print(f"{aid:16s} {info['status']:8s} {info['license_code']:10s} {info['status_reason'][:80]}")
    a.add_illustration("ai_statue", "assets/references/01_statue_marcus.jpg",
                       depicts="AI-generated illustration of a Roman marble bust (not a historical record)",
                       made_with="AI image from the owner's production guide (The Greatness Code, Dec 2026)")
    a.add_illustration("ai_runner", "assets/references/06_runner_sunrise.jpg",
                       depicts="AI-generated illustration (not a real person)",
                       made_with="AI image from the owner's production guide (The Greatness Code, Dec 2026)")
    a.add_manual("music_hymn_dawn", kind="music", title="Hymn To The Dawn",
                 source_page="https://www.scottbuckley.com.au/library/hymn-to-the-dawn/",
                 file_url="https://www.scottbuckley.com.au/library/wp-content/uploads/2022/11/HymnToTheDawn.mp3",
                 license="CC BY 4.0", license_code="cc-by", license_url="https://creativecommons.org/licenses/by/4.0/",
                 author="Scott Buckley",
                 credit="'Hymn To The Dawn' by Scott Buckley - released under CC-BY 4.0. www.scottbuckley.com.au",
                 note="Licence and attribution read on the track page (7 Dec 2026); the credit line goes in the "
                      "YouTube description verbatim.")
    print("AI illustrations and music registered (status review: the owner approves)")
