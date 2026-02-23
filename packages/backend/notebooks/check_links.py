import pandas as pd
import requests

# ================== SETTINGS ==================
CSV_FILE = r"C:\Users\User\virtual_human_assignment\packages\backend\data\clean_data.csv"  # <- your input CSV
URL_COLUMN = "Permalink"  # <- name of the column with the links
OUTPUT_FILE = "articles_checked.xlsx"
TIMEOUT = 10  # seconds per request
# =============================================


def check_url(url, timeout=10):
    """Return (exists, status_code, final_url_or_error)."""
    if not isinstance(url, str) or not url.startswith(("http://", "https://")):
        return False, None, "Not a valid http(s) URL"

    try:
        # Try HEAD first – faster / cheaper
        resp = requests.head(url, allow_redirects=True, timeout=timeout)
        status_code = resp.status_code

        # Some servers don't like HEAD or return 4xx/5xx -> try GET
        if status_code >= 400 or status_code in (405, 501):
            resp = requests.get(url, allow_redirects=True, timeout=timeout)
            status_code = resp.status_code

        exists = status_code < 400
        return exists, status_code, resp.url  # final URL after redirects

    except requests.exceptions.RequestException as e:
        # Timeout, DNS error, connection error, etc.
        return False, None, str(e)


def main():
    print(f"Loading CSV: {CSV_FILE}")
    df = pd.read_csv(CSV_FILE)  # add sep=';' if needed for ;-separated files

    if URL_COLUMN not in df.columns:
        raise ValueError(
            f"Column '{URL_COLUMN}' not found in CSV columns: {list(df.columns)}"
        )

    # Clean URL column a bit
    urls = df[URL_COLUMN].astype(str).str.strip()

    results_exists = []
    results_status = []
    results_extra = []

    total = len(urls)
    for i, url in enumerate(urls, start=1):
        print(f"[{i}/{total}] Checking: {url}")
        exists, status, extra = check_url(url, timeout=TIMEOUT)
        results_exists.append(exists)
        results_status.append(status)
        results_extra.append(extra)

    # Add results as new columns
    df["link_ok"] = results_exists
    df["http_status"] = results_status
    df["final_url_or_error"] = results_extra

    # Optional: simple classification bucket (OK / broken / restricted)
    def classify(row):
        if not row["link_ok"]:
            return "broken_or_error"
        if row["http_status"] in (401, 403):
            return "exists_but_restricted"
        return "ok"

    df["status_group"] = df.apply(classify, axis=1)

    df.to_excel(OUTPUT_FILE, index=False)
    print(f"Done! Results saved to: {OUTPUT_FILE}")


if __name__ == "__main__":
    main()
