"""Validate the generated WIDER curriculum publication migration without a database."""
from pathlib import Path
import json

ROOT = Path(__file__).resolve().parents[1]
MIGRATION = ROOT / "supabase" / "migrations" / "202611290007_publish_complete_curriculum.sql"
EXPECTED_LESSONS = 1368
EXPECTED_COURSES = 72
LOCALES = {"en", "uz", "ru"}


def split_sql_values(text: str) -> list[str]:
    """Split a single SQL VALUES tuple, respecting quoted strings and '' escapes."""
    values: list[str] = []
    buffer: list[str] = []
    in_string = False
    index = 0
    while index < len(text):
        char = text[index]
        if char == "'":
            if in_string and index + 1 < len(text) and text[index + 1] == "'":
                buffer.extend(("'", "'"))
                index += 2
                continue
            in_string = not in_string
            buffer.append(char)
            index += 1
            continue
        if char == "," and not in_string:
            values.append("".join(buffer).strip())
            buffer = []
        else:
            buffer.append(char)
        index += 1
    values.append("".join(buffer).strip())
    if in_string:
        raise ValueError("Unterminated SQL string literal")
    return values


def parse_jsonb(literal: str) -> dict[str, str]:
    suffix = "'::jsonb"
    if not literal.startswith("'") or not literal.endswith(suffix):
        raise ValueError("Expected a SQL JSONB string literal")
    raw = literal[1 : -len(suffix)].replace("''", "'")
    value = json.loads(raw)
    if not isinstance(value, dict):
        raise ValueError("Expected a JSON object")
    return value


def main() -> None:
    if not MIGRATION.exists():
        raise SystemExit(f"Missing migration: {MIGRATION}")
    source = MIGRATION.read_text(encoding="utf-8")
    rows: list[dict[str, object]] = []
    for line_number, line in enumerate(source.splitlines(), 1):
        if not line.startswith("insert into public.lessons"):
            continue
        values_start = line.index(" values (") + len(" values (")
        values_end = line.index(") on conflict", values_start)
        values = split_sql_values(line[values_start:values_end])
        if len(values) != 13:
            raise SystemExit(f"Line {line_number}: expected 13 insert values, got {len(values)}")
        rows.append({
            "id": values[0],
            "course_id": values[1],
            "title": parse_jsonb(values[3]),
            "summary": parse_jsonb(values[4]),
            "content": parse_jsonb(values[5]),
            "source_url": values[8],
            "source_status": values[9],
            "published": values[11],
            "content_status": values[12],
        })

    errors: list[str] = []
    if len(rows) != EXPECTED_LESSONS:
        errors.append(f"Expected {EXPECTED_LESSONS} lesson rows; found {len(rows)}")
    unique_ids = {row["id"] for row in rows}
    unique_courses = {row["course_id"] for row in rows}
    if len(unique_ids) != EXPECTED_LESSONS:
        errors.append(f"Expected unique lesson IDs; found {len(unique_ids)}")
    if len(unique_courses) != EXPECTED_COURSES:
        errors.append(f"Expected {EXPECTED_COURSES} course IDs; found {len(unique_courses)}")

    for number, row in enumerate(rows, 1):
        if row["published"] != "true":
            errors.append(f"Lesson row {number} is not marked published")
        if row["source_status"] != "'needs_review'":
            errors.append(f"Lesson row {number} must retain needs_review source status")
        if row["content_status"] != "'published_review_needed'":
            errors.append(f"Lesson row {number} must retain published_review_needed status")
        if not str(row["source_url"]).startswith("'https://"):
            errors.append(f"Lesson row {number} does not include an HTTPS further-study reference")
        for field in ("title", "summary", "content"):
            localized = row[field]
            if set(localized) != LOCALES:
                errors.append(f"Lesson row {number}: {field} must contain EN/UZ/RU")
        for locale in sorted(LOCALES):
            body = row["content"].get(locale, "")
            if len(body.strip()) < 600:
                errors.append(f"Lesson row {number}: {locale} content is shorter than 600 characters")
            if any(marker in body.upper() for marker in ("EDITORIAL STATUS", "TAHRIR HOLATI", "РЕДАКЦИОННЫЙ СТАТУС")):
                errors.append(f"Lesson row {number}: {locale} contains an editorial placeholder")

    if errors:
        for error in errors[:50]:
            print(f"ERROR: {error}")
        if len(errors) > 50:
            print(f"... plus {len(errors) - 50} additional errors")
        raise SystemExit(1)

    print("WIDER curriculum migration checks passed.")
    print(f"Published lesson rows: {len(rows)}")
    print(f"Unique courses: {len(unique_courses)}")
    print("Each lesson has EN/UZ/RU titles, summaries, and 600+ character teaching text.")
    print("All lessons are published; external reference status remains pending editorial review.")


if __name__ == "__main__":
    main()
