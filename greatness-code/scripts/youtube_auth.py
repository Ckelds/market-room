"""Make the YouTube token for The Greatness Code on your own computer, without the rest of the studio.

  pip install google-auth-oauthlib google-api-python-client
  python youtube_auth.py            (client_secret.json in the same folder)

A browser opens: pick the Google account, then the channel "The Greatness Code". The script writes
youtube_token.json next to itself and prints the channel id. The token's contents go into the GitHub secret
YOUTUBE_TOKEN_JSON; the channel id goes into config/channels/greatness.json. Same scopes as studio/youtube.py.
"""
from pathlib import Path

from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build

SCOPES = ["https://www.googleapis.com/auth/youtube.upload",
          "https://www.googleapis.com/auth/youtube.readonly",
          "https://www.googleapis.com/auth/youtube.force-ssl",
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
if not any(c["snippet"]["title"] == "The Greatness Code" for c in items):
    print("WARNING: this is not The Greatness Code. Run again and pick that channel.")
print(f"Wrote {here / 'youtube_token.json'}: paste ALL of it into the GitHub secret YOUTUBE_TOKEN_JSON, then delete it.")
