import sys

file_path = r'c:\Users\karth\OneDrive\Desktop\HackVerse-Project\frontend\src\app\page.tsx'
indices = [777, 34464, 9416]

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

for target in indices:
    line = content.count('\n', 0, target) + 1
    col = target - content.rfind('\n', 0, target)
    print(f"Index {target} is at Line {line}, Col {col}")
