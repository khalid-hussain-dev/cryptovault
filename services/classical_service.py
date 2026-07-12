import math

def get_char_index(char):
    if 'A' <= char <= 'Z':
        return ord(char) - ord('A')
    elif 'a' <= char <= 'z':
        return ord(char) - ord('a')
    return -1

def get_char_from_index(index, is_upper):
    base = ord('A') if is_upper else ord('a')
    return chr(base + index)

def mod_inverse(a, m):
    a = a % m
    for x in range(1, m):
        if (a * x) % m == 1:
            return x
    return None

def caesar_encrypt(text, shift):
    result = []
    steps = []
    for char in text:
        idx = get_char_index(char)
        if idx != -1:
            is_upper = char.isupper()
            new_idx = (idx + shift) % 26
            new_char = get_char_from_index(new_idx, is_upper)
            result.append(new_char)
            steps.append({
                "char": char,
                "action": f"Shift +{shift}",
                "calculation": f"({idx} + {shift}) mod 26 = {new_idx}",
                "result": new_char
            })
        else:
            result.append(char)
            steps.append({
                "char": char,
                "action": "Keep unchanged",
                "calculation": "Non-alphabetic character",
                "result": char
            })
    return "".join(result), steps

def caesar_decrypt(text, shift):
    result = []
    steps = []
    for char in text:
        idx = get_char_index(char)
        if idx != -1:
            is_upper = char.isupper()
            new_idx = (idx - shift) % 26
            new_char = get_char_from_index(new_idx, is_upper)
            result.append(new_char)
            steps.append({
                "char": char,
                "action": f"Shift -{shift}",
                "calculation": f"({idx} - {shift}) mod 26 = {new_idx}",
                "result": new_char
            })
        else:
            result.append(char)
            steps.append({
                "char": char,
                "action": "Keep unchanged",
                "calculation": "Non-alphabetic character",
                "result": char
            })
    return "".join(result), steps

def multiplicative_encrypt(text, key):
    if math.gcd(key, 26) != 1:
        raise ValueError("Key must be coprime to 26")
    result = []
    steps = []
    for char in text:
        idx = get_char_index(char)
        if idx != -1:
            is_upper = char.isupper()
            new_idx = (idx * key) % 26
            new_char = get_char_from_index(new_idx, is_upper)
            result.append(new_char)
            steps.append({
                "char": char,
                "action": f"Multiply by {key}",
                "calculation": f"({idx} * {key}) mod 26 = {new_idx}",
                "result": new_char
            })
        else:
            result.append(char)
            steps.append({
                "char": char,
                "action": "Keep unchanged",
                "calculation": "Non-alphabetic character",
                "result": char
            })
    return "".join(result), steps

def multiplicative_decrypt(text, key):
    inv_key = mod_inverse(key, 26)
    if inv_key is None:
        raise ValueError("Key has no modular inverse modulo 26")
    result = []
    steps = []
    for char in text:
        idx = get_char_index(char)
        if idx != -1:
            is_upper = char.isupper()
            new_idx = (idx * inv_key) % 26
            new_char = get_char_from_index(new_idx, is_upper)
            result.append(new_char)
            steps.append({
                "char": char,
                "action": f"Multiply by inverse {inv_key}",
                "calculation": f"({idx} * {inv_key}) mod 26 = {new_idx}",
                "result": new_char
            })
        else:
            result.append(char)
            steps.append({
                "char": char,
                "action": "Keep unchanged",
                "calculation": "Non-alphabetic character",
                "result": char
            })
    return "".join(result), steps

def affine_encrypt(text, a, b):
    if math.gcd(a, 26) != 1:
        raise ValueError("Key 'a' must be coprime to 26")
    result = []
    steps = []
    for char in text:
        idx = get_char_index(char)
        if idx != -1:
            is_upper = char.isupper()
            new_idx = (a * idx + b) % 26
            new_char = get_char_from_index(new_idx, is_upper)
            result.append(new_char)
            steps.append({
                "char": char,
                "action": f"Affine ({a}*x + {b})",
                "calculation": f"({a} * {idx} + {b}) mod 26 = {new_idx}",
                "result": new_char
            })
        else:
            result.append(char)
            steps.append({
                "char": char,
                "action": "Keep unchanged",
                "calculation": "Non-alphabetic character",
                "result": char
            })
    return "".join(result), steps

def affine_decrypt(text, a, b):
    inv_a = mod_inverse(a, 26)
    if inv_a is None:
        raise ValueError("Key 'a' has no modular inverse modulo 26")
    result = []
    steps = []
    for char in text:
        idx = get_char_index(char)
        if idx != -1:
            is_upper = char.isupper()
            new_idx = (inv_a * (idx - b)) % 26
            new_char = get_char_from_index(new_idx, is_upper)
            result.append(new_char)
            steps.append({
                "char": char,
                "action": f"Affine inverse {inv_a}*(x - {b})",
                "calculation": f"{inv_a} * ({idx} - {b}) mod 26 = {new_idx}",
                "result": new_char
            })
        else:
            result.append(char)
            steps.append({
                "char": char,
                "action": "Keep unchanged",
                "calculation": "Non-alphabetic character",
                "result": char
            })
    return "".join(result), steps

def vigenere_encrypt(text, key):
    key = key.upper()
    if not key or not key.isalpha():
        raise ValueError("Key must contain only alphabetic characters")
    result = []
    steps = []
    key_idx = 0
    for char in text:
        idx = get_char_index(char)
        if idx != -1:
            is_upper = char.isupper()
            k_char = key[key_idx % len(key)]
            k_idx = ord(k_char) - ord('A')
            new_idx = (idx + k_idx) % 26
            new_char = get_char_from_index(new_idx, is_upper)
            result.append(new_char)
            steps.append({
                "char": char,
                "key_char": k_char,
                "action": f"Shift +{k_idx} using '{k_char}'",
                "calculation": f"({idx} + {k_idx}) mod 26 = {new_idx}",
                "result": new_char
            })
            key_idx += 1
        else:
            result.append(char)
            steps.append({
                "char": char,
                "key_char": "",
                "action": "Keep unchanged",
                "calculation": "Non-alphabetic character",
                "result": char
            })
    return "".join(result), steps

def vigenere_decrypt(text, key):
    key = key.upper()
    if not key or not key.isalpha():
        raise ValueError("Key must contain only alphabetic characters")
    result = []
    steps = []
    key_idx = 0
    for char in text:
        idx = get_char_index(char)
        if idx != -1:
            is_upper = char.isupper()
            k_char = key[key_idx % len(key)]
            k_idx = ord(k_char) - ord('A')
            new_idx = (idx - k_idx) % 26
            new_char = get_char_from_index(new_idx, is_upper)
            result.append(new_char)
            steps.append({
                "char": char,
                "key_char": k_char,
                "action": f"Shift -{k_idx} using '{k_char}'",
                "calculation": f"({idx} - {k_idx}) mod 26 = {new_idx}",
                "result": new_char
            })
            key_idx += 1
        else:
            result.append(char)
            steps.append({
                "char": char,
                "key_char": "",
                "action": "Keep unchanged",
                "calculation": "Non-alphabetic character",
                "result": char
            })
    return "".join(result), steps

def rail_fence_encrypt(text, rails):
    if rails <= 1:
        return text, [{"char": c, "rail": 0, "pos": i} for i, c in enumerate(text)]
    
    matrix = [['\n' for _ in range(len(text))] for _ in range(rails)]
    
    dir_down = False
    row, col = 0, 0
    
    steps = []
    for i, char in enumerate(text):
        if row == 0 or row == rails - 1:
            dir_down = not dir_down
            
        matrix[row][col] = char
        steps.append({
            "char": char,
            "rail": row,
            "col": col,
            "action": f"Place char on rail {row}"
        })
        
        col += 1
        row += 1 if dir_down else -1
        
    result = []
    for r in range(rails):
        for c in range(len(text)):
            if matrix[r][c] != '\n':
                result.append(matrix[r][c])
                
    return "".join(result), steps

def rail_fence_decrypt(text, rails):
    if rails <= 1:
        return text, [{"char": c, "rail": 0, "pos": i} for i, c in enumerate(text)]
        
    matrix = [['\n' for _ in range(len(text))] for _ in range(rails)]
    
    dir_down = None
    row, col = 0, 0
    
    for i in range(len(text)):
        if row == 0 or row == rails - 1:
            dir_down = not dir_down
            
        matrix[row][col] = '*'
        col += 1
        row += 1 if dir_down else -1
        
    index = 0
    for r in range(rails):
        for c in range(len(text)):
            if matrix[r][c] == '*' and index < len(text):
                matrix[r][c] = text[index]
                index += 1
                
    result = []
    steps = []
    row, col = 0, 0
    dir_down = False
    for i in range(len(text)):
        if row == 0 or row == rails - 1:
            dir_down = not dir_down
            
        char = matrix[row][col]
        result.append(char)
        steps.append({
            "char": char,
            "rail": row,
            "col": col,
            "action": f"Read from rail {row}"
        })
        col += 1
        row += 1 if dir_down else -1
        
    return "".join(result), steps
