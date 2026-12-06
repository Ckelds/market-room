"""Make the YouTube token for The Market Room on your own computer, without the rest of the studio.

  pip install google-auth-oauthlib google-api-python-client
  python youtube_auth.py            (the OAuth client file from The Market Room's own Google Cloud project,
                                     saved as client_secret.json in the same folder)

A browser opens: pick the Google account, then the channel "The Market Room". The script writes youtube_token.json
next to itself and prints the channel id. Paste the token file's contents into the GitHub secret YOUTUBE_TOKEN_JSON
in Ckelds/market-room (never into a chat), then delete the file. Scopes: upload, manage (thumbnails, playlists,
captions) and analytics read-only.
"""
from pathlib import Path

from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build

CHANNEL = "The Market Room"
SCOPES = ["https://www.googleapis.com/auth/youtube.upload",
          "https://www.googleapis.com/auth/youtube",
          "https://www.googleapis.com/auth/yt-analytics.readonly"]
here = Path(__file__).resolve().parent
client = here / "client_secret.json"
if not client.exists():
    raise SystemExit(f"Put the downloaded OAuth client file here as {client}")
creds = InstalledAppFlow.from_client_secrets_file(str(client), SCOPES).run_local_server(
    port=0, prompt="consent", access_type="offline")
(here / "youtube_token.json").write_text(creds.to_json())
items = build("youtube", "v3", credentials=creds).channels().list(part="snippet", mine=True).execute().get("items", [])
for c in items:
    print(f"Token is for channel: {c['snippet']['title']}  (channel id {c['id']})")
if not any(c["snippet"]["title"] == CHANNEL for c in items):
    print(f"WARNING: this is not {CHANNEL}. Run again and pick that channel.")
print(f"Wrote {here / 'youtube_token.json'}: paste ALL of it into the GitHub secret YOUTUBE_TOKEN_JSON, then delete it.")
