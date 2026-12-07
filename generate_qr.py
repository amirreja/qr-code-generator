import argparse
from pathlib import Path

import segno


def main():
    parser = argparse.ArgumentParser(description="Generate a PNG QR code from text or a URL.")
    parser.add_argument("content", help="Text or URL to encode")
    parser.add_argument(
        "-o", "--output", type=Path, default=Path("qr-code.png"), help="PNG output path"
    )
    args = parser.parse_args()

    if not args.content.strip():
        parser.error("Enter a URL or some text to encode.")
    if args.output.suffix.lower() != ".png":
        parser.error("The output filename must end in .png.")

    try:
        code = segno.make_qr(args.content, encoding="utf-8", eci=True)
        code.save(args.output, kind="png", scale=8)
    except segno.DataOverflowError:
        parser.error("The input is too long to fit in a QR code.")
    except OSError as error:
        parser.exit(1, f"Could not save the QR code: {error}\n")

    print(f"Saved {args.output}")


if __name__ == "__main__":
    main()
