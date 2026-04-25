import sys

file_path = r'c:\Users\karth\OneDrive\Desktop\HackVerse-Project\frontend\src\app\page.tsx'

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Very simple brace checker
stack = []
for i, char in enumerate(content):
    if char == '{':
        stack.append(i)
    elif char == '}':
        if not stack:
            print(f"Extra closing brace at index {i}")
        else:
            stack.pop()

if stack:
    print(f"Unclosed opening braces at indices: {stack}")
else:
    print("Braces are balanced (simple check)")

# Check parenthesis
p_stack = []
for i, char in enumerate(content):
    if char == '(':
        p_stack.append(i)
    elif char == ')':
        if not p_stack:
            print(f"Extra closing parenthesis at index {i}")
        else:
            p_stack.pop()

if p_stack:
    print(f"Unclosed opening parentheses at indices: {p_stack}")
else:
    print("Parentheses are balanced (simple check)")
