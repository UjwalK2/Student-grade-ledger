# Student Grade Ledger System (C11)

A modular, menu-driven C application built for **1st Semester Engineering (CS101 — Programming for Problem Solving)**. It demonstrates core C concepts including `struct` arrays, modular header/source separation, sorting, searching, file I/O, and automated unit testing.

See [`PROBLEM_STATEMENT.md`](./PROBLEM_STATEMENT.md) for the complete problem specification and grading rules.

## Repository Structure

```text
.
├── .github/
│   └── workflows/
│       └── c-ci.yml           # GitHub Actions CI build & test workflow
├── data/
│   └── sample_students.txt    # Sample 1st-semester student marks dataset
├── include/
│   └── grade_ledger.h         # Data structures and function declarations
├── src/
│   ├── ledger.c               # Core computation, sorting, search, and file I/O
│   └── main.c                 # Interactive menu-driven CLI entry point
├── tests/
│   └── test_ledger.c          # Automated unit test suite
├── .gitignore
├── Makefile
├── PROBLEM_STATEMENT.md
└── README.md
```

## Build & Run

Ensure `gcc` and `make` are installed on your system.

```bash
# Build the application binary (build/grade_ledger)
make

# Build and run interactively
make run

# Compile and execute automated unit tests
make test

# Remove build artifacts
make clean
```

### Direct GCC Compilation (without Make)

```bash
mkdir -p build
gcc -Wall -Wextra -Werror -std=c11 -Iinclude src/ledger.c src/main.c -o build/grade_ledger
./build/grade_ledger
```

## Grading Scale

| Percentage | Grade | Remarks |
| :--- | :--- | :--- |
| 90% – 100% | `O` | Outstanding |
| 80% – 89.99% | `A+` | Excellent |
| 70% – 79.99% | `A` | Very Good |
| 60% – 69.99% | `B+` | Good |
| 50% – 59.99% | `B` | Above Average |
| 40% – 49.99% | `C` | Pass |
| `< 40%` or any subject `< 40` | `F` | Fail |

## Syllabus Concepts Covered

- **Structures & Arrays:** `Student` and `SubjectStats` structs with fixed-size arrays
- **Modular Programming:** Header guards, `.h` / `.c` separation, `const` correctness
- **Algorithms:** Selection sort for merit ranking, linear search by roll number
- **Strings & Safe I/O:** `fgets`, `snprintf`, `sscanf`, and input validation
- **File Handling:** Reading and writing structured text records via `FILE *`
