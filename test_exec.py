
import os
import subprocess

with open("python_test.txt", "w") as f:
    f.write("Python write success\n")

try:
    result = subprocess.run(["git", "status"], capture_output=True, text=True)
    with open("python_git_test.txt", "w") as f:
        f.write(result.stdout)
        f.write("\nSTDERR:\n")
        f.write(result.stderr)
except Exception as e:
    with open("python_error.txt", "w") as f:
        f.write(str(e))
