# NICHOLS - MCNP 80-column line-length check for Notepad++ (PythonScript plugin)
#
# MCNP reads only the first 80 columns of each card line; anything beyond is
# silently truncated (a classic source of "why is my tally wrong" bugs).
# This script scans the active document and reports every line longer than
# 80 characters in the PythonScript console, then jumps to the first offender.
#
# Install:
#   1. Plugins > Plugins Admin... > install "PythonScript"
#   2. Copy this file to:
#      %AppData%\Notepad++\plugins\config\PythonScript\scripts\
#   3. Run via Plugins > Python Script > Scripts > mcnp_line_length_check
#
# The script is read-only: it never modifies the document.

from Npp import editor, notepad, console

LIMIT = 80


def main():
    doc = notepad.getCurrentFilename()
    console.show()
    console.clear()
    console.write("NICHOLS MCNP line-length check: %s\n" % doc)

    over = []
    line_count = editor.getLineCount()
    for i in range(line_count):
        text = editor.getLine(i).rstrip("\r\n")
        if len(text) > LIMIT:
            over.append((i, len(text)))

    if not over:
        console.write("OK - all %d lines fit in %d columns.\n" % (line_count, LIMIT))
        return

    console.write("%d line(s) exceed %d columns (MCNP truncates them!):\n" % (len(over), LIMIT))
    for i, length in over:
        console.write("  line %d: %d chars\n" % (i + 1, length))

    first = over[0][0]
    editor.gotoLine(first)
    # Select the overflowing tail so it is visible immediately.
    start = editor.positionFromLine(first) + LIMIT
    end = editor.getLineEndPosition(first)
    editor.setSelection(end, start)


main()
