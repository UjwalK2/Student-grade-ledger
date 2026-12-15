# Problem Statement: Academic Performance & Grade Ledger System

**Course:** CS101 — Programming for Problem Solving (1st Semester B.E. / B.Tech)  
**Language:** C (ISO C11 Standard)  
**Difficulty:** Foundational / Lab Mini-Project  

---

## 1. Background

At the end of the first semester, an engineering department needs an automated command-line utility to process examination scores for up to 100 students across **5 core subjects**:

1. Engineering Mathematics (`MATH101`)
2. Engineering Physics (`PHYS101`)
3. Basic Electrical Engineering (`ELEC101`)
4. Programming in C (`CS101`)
5. Engineering Graphics (`MECH101`)

Manual calculation of totals, percentages, subject averages, and merit ranks is error-prone. Your task is to build a modular C program that automates record storage, grade evaluation, merit ranking, searching, and file persistence.

---

## 2. Functional Requirements

Design and implement a menu-driven C application using **structures, arrays, functions, strings, and file I/O** with the following capabilities:

1. **Record Management:**
   - Store up to `100` student records (`roll_no`, `name`, and `marks[5]`).
   - Validate that each subject mark lies in the range `0` to `100`.
   - Load initial records from a structured text file (`data/sample_students.txt`) and allow adding new records interactively.

2. **Evaluation & Grading Rules:**
   - Compute `total` (out of 500) and `percentage` (`total / 5.0`).
   - A student **PASSES** only if they score **at least 40 marks in every single subject**. If any subject mark is `< 40`, the overall result is `FAIL` and the letter grade is `F` regardless of overall percentage.
   - For passing students, assign grades as follows:
     - `>= 90%` : `O` (Outstanding)
     - `>= 80%` : `A+` (Excellent)
     - `>= 70%` : `A` (Very Good)
     - `>= 60%` : `B+` (Good)
     - `>= 50%` : `B` (Above Average)
     - `>= 40%` : `C` (Pass)

3. **Merit List Generation (Sorting):**
   - Sort all student records in **descending order of percentage**.
   - Break ties using ascending `roll_no`.

4. **Record Lookup (Searching):**
   - Search for a student by `roll_no` and display their complete mark sheet, grade, and pass/fail status, or a clear message if not found.

5. **Subject-Wise Class Analytics:**
   - For each of the 5 subjects, compute and display:
     - Class Average
     - Highest Mark
     - Pass Count & Pass Percentage

---

## 3. Constraints & Code Quality Standards

- Must compile cleanly with `gcc -Wall -Wextra -Werror -std=c11`.
- Separate interface (`include/grade_ledger.h`), business logic (`src/ledger.c`), and CLI driver (`src/main.c`).
- Include an automated test suite (`tests/test_ledger.c`) verifying all calculation, sorting, search, and file I/O functions.
- Avoid unsafe input functions such as `gets()`.
