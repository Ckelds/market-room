"""Register every asset of the Nikola Tesla pilot: python episodes/nikola-tesla/assets.py [--force]

date / place / depicts are the on-screen label; each was read on the file's Commons page. The owner's AI image of
Tesla (assets/references/04_tesla_lab.jpg) is NOT used: an AI picture of a real person in a historical scene could be
read as a record of him (CLAUDE.md rule); real photographs of Tesla are public domain.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from studio import archive as a  # noqa: E402

C = [
    ("tesla_sarony", "Nikola Tesla by Sarony c1898.jpg", "c. 1898", "New York", "Nikola Tesla holding a wirelessly lit lamp, photographed by Napoleon Sarony"),
    ("tesla_young", "Nikola Tesla (1890).jpg", "c. 1890", "", "Nikola Tesla"),
    ("tesla_1895", "Nikola Tesla by Sarony - Seifer archives.jpeg", "c. 1895", "New York", "Nikola Tesla, photographed by Napoleon Sarony"),
    ("colorado", "Nikola Tesla, with his equipment Wellcome M0014782.jpg", "1899", "Colorado Springs",
     "Multiple-exposure photograph of Tesla in his laboratory"),
    ("edison_works", "Edison machine works goerck street new york 1881.jpg", "1881", "Goerck Street, New York",
     "The Edison Machine Works"),
    ("fair_exhibit", "Tesla polyphase exhibit at 1893 worlds fair.png", "1893", "World's Columbian Exposition, Chicago",
     "Westinghouse exhibit of the Tesla polyphase system"),
    ("wardenclyffe", "Wardenclyffe Tower - 1904.jpg", "1904", "Shoreham, Long Island", "Wardenclyffe Tower"),
    ("wardenclyffe_full", "Wardenclyffe Tower full view.jpg", "1904", "Shoreham, Long Island", "Wardenclyffe Tower"),
    ("patent_1900", "US Patent 645576 Nikola Tesla 1897 System of transmission of electrical energy.png", "filed 1897",
     "", "Tesla's patent drawing: system of transmission of electrical energy"),
    ("ee_1919", "Electrical Experimenter - 1919.02 - Cover.png", "February 1919", "",
     "The Electrical Experimenter, February 1919, the issue that began Tesla's \"My Inventions\""),
]

if __name__ == "__main__":
    force = "--force" in sys.argv
    for aid, title, date, place, depicts in C:
        info = a.add_commons(aid, title, date=date, place=place, depicts=depicts, force=force)
        print(f"{aid:18s} {info['status']:8s} {info['license_code']:8s} {info['width']}x{info['height']} | {info['description'][:110]}")
    a.add_manual("music_titan", kind="music", title="Titan",
                 source_page="https://www.scottbuckley.com.au/library/titan/",
                 file_url="https://www.scottbuckley.com.au/library/wp-content/uploads/2018/06/sb_titan.mp3",
                 license="CC BY 4.0", license_code="cc-by", license_url="https://creativecommons.org/licenses/by/4.0/",
                 author="Scott Buckley", credit="'Titan' by Scott Buckley - released under CC-BY 4.0. www.scottbuckley.com.au",
                 note="Licence and attribution read on the track page (7 Dec 2026); credit line verbatim in the description.")
    print("music registered (review until the owner approves)")
