"""Lista de corridas confirmatorias. Una por linea: argumentos de salida/lab."""
S=range(1001,1013); out=[]
for s in S:
    for m in (0,1):
        for q in (0,0.1,0.2,0.3,0.5,1): out.append(f"A {s} {m} {q} 0 0.05 0.25 6000")
        for ch in (1,2): out.append(f"A {s} {m} 0.1 {ch} 0.05 0.25 6000")
        out.append(f"B {s} {m} 0.1")
        for q in (0.1,0.3,0.6,1):
            for po in (0.04,0.16):
                for era in (0,1): out.append(f"C {s} {m} {q} {po} {era} 3000")
        for quita in (0,1): out.append(f"D {s} {m} 0.1 {quita}")
        for mu in (0,1,2,3): out.append(f"E {s} {m} 0.1 {mu}")
        for mo in (0,1,2,3): out.append(f"F {s} {m} 0.1 {mo} {60 if mo in (0,2) else 20}")
for s in range(1001,1007):
    for m in (0,1):
        for cs in (0.05,0.2,0.4,0.8):
            for ca in (0.25,0.5,0.75):
                if (cs,ca)!=(0.05,0.25): out.append(f"A {s} {m} 0.1 0 {cs} {ca} 6000")
print("\n".join(out))
