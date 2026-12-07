# QR Code Generator

Generate a PNG QR code from a URL or a short piece of text. The generator runs locally and works offline after installation.

## Setup

With Python 3.9 or later, create and activate a virtual environment, then install the dependency.

```sh
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

On Windows PowerShell, activate with `.\.venv\Scripts\Activate.ps1`.

## Usage

```sh
python generate_qr.py "https://example.com" --output website.png
python generate_qr.py "Hello, world!"
```

The default output is `qr-code.png`. The command replaces the specified file if it already exists.
