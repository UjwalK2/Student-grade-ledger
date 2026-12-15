#include "grade_ledger.h"

#include <stdio.h>
#include <string.h>

static const char *SUBJECT_CODES[NUM_SUBJECTS] = {
    "MATH101", "PHYS101", "ELEC101", "CS101", "MECH101"
};

static const char *SUBJECT_TITLES[NUM_SUBJECTS] = {
    "Engg. Mathematics",
    "Engg. Physics",
    "Basic Electrical",
    "Programming in C",
    "Engg. Graphics"
};

const char *get_subject_code(int index) {
    if (index < 0 || index >= NUM_SUBJECTS) {
        return "UNKNOWN";
    }
    return SUBJECT_CODES[index];
}

const char *get_subject_title(int index) {
    if (index < 0 || index >= NUM_SUBJECTS) {
        return "Unknown Subject";
    }
    return SUBJECT_TITLES[index];
}

void assign_grade(double percentage, int passed_all, char out_grade[4]) {
    if (!passed_all || percentage < 40.0) {
        snprintf(out_grade, 4, "F");
        return;
    }

    if (percentage >= 90.0) {
        snprintf(out_grade, 4, "O");
    } else if (percentage >= 80.0) {
        snprintf(out_grade, 4, "A+");
    } else if (percentage >= 70.0) {
        snprintf(out_grade, 4, "A");
    } else if (percentage >= 60.0) {
        snprintf(out_grade, 4, "B+");
    } else if (percentage >= 50.0) {
        snprintf(out_grade, 4, "B");
    } else {
        snprintf(out_grade, 4, "C");
    }
}

void calculate_student_metrics(Student *s) {
    int sum = 0;
    int all_passed = 1;

    for (int i = 0; i < NUM_SUBJECTS; i++) {
        int m = s->marks[i];
        if (m < 0) {
            m = 0;
        } else if (m > 100) {
            m = 100;
        }
        s->marks[i] = m;
        sum += m;
        if (m < PASS_MARK) {
            all_passed = 0;
        }
    }

    s->total = sum;
    s->percentage = (double)sum / NUM_SUBJECTS;
    s->passed = all_passed;
    assign_grade(s->percentage, s->passed, s->grade);
}

int find_student_by_roll(const Student students[], int count, int roll_no) {
    for (int i = 0; i < count; i++) {
        if (students[i].roll_no == roll_no) {
            return i;
        }
    }
    return -1;
}

void sort_students_by_percentage(Student students[], int count) {
    for (int i = 0; i < count - 1; i++) {
        int best_idx = i;
        for (int j = i + 1; j < count; j++) {
            if (students[j].percentage > students[best_idx].percentage) {
                best_idx = j;
            } else if (students[j].percentage == students[best_idx].percentage &&
                       students[j].roll_no < students[best_idx].roll_no) {
                best_idx = j;
            }
        }
        if (best_idx != i) {
            Student temp = students[i];
            students[i] = students[best_idx];
            students[best_idx] = temp;
        }
    }
}

void compute_subject_stats(const Student students[], int count,
                           SubjectStats stats[NUM_SUBJECTS]) {
    for (int sub = 0; sub < NUM_SUBJECTS; sub++) {
        stats[sub].code = get_subject_code(sub);
        stats[sub].title = get_subject_title(sub);
        stats[sub].average = 0.0;
        stats[sub].highest = 0;
        stats[sub].pass_count = 0;
        stats[sub].pass_rate = 0.0;

        if (count <= 0) {
            continue;
        }

        int sum = 0;
        int max_mark = students[0].marks[sub];
        int passed = 0;

        for (int i = 0; i < count; i++) {
            int mark = students[i].marks[sub];
            sum += mark;
            if (mark > max_mark) {
                max_mark = mark;
            }
            if (mark >= PASS_MARK) {
                passed++;
            }
        }

        stats[sub].average = (double)sum / count;
        stats[sub].highest = max_mark;
        stats[sub].pass_count = passed;
        stats[sub].pass_rate = ((double)passed / count) * 100.0;
    }
}

int load_students_from_file(const char *filepath, Student students[],
                            int max_count) {
    FILE *fp = fopen(filepath, "r");
    if (fp == NULL) {
        return -1;
    }

    char line[256];
    int count = 0;

    while (count < max_count && fgets(line, sizeof(line), fp) != NULL) {
        if (line[0] == '#' || line[0] == '\n' || line[0] == '\r') {
            continue;
        }

        Student s;
        memset(&s, 0, sizeof(s));

        /* Format: roll_no|Full Name|m1 m2 m3 m4 m5 */
        int parsed = sscanf(line, "%d|%49[^|]|%d %d %d %d %d",
                            &s.roll_no, s.name,
                            &s.marks[0], &s.marks[1], &s.marks[2],
                            &s.marks[3], &s.marks[4]);
        if (parsed == 7) {
            calculate_student_metrics(&s);
            students[count++] = s;
        }
    }

    fclose(fp);
    return count;
}

int save_students_to_file(const char *filepath, const Student students[],
                          int count) {
    FILE *fp = fopen(filepath, "w");
    if (fp == NULL) {
        return -1;
    }

    fprintf(fp, "# Format: roll_no|name|MATH101 PHYS101 ELEC101 CS101 MECH101\n");
    for (int i = 0; i < count; i++) {
        fprintf(fp, "%d|%s|%d %d %d %d %d\n",
                students[i].roll_no,
                students[i].name,
                students[i].marks[0],
                students[i].marks[1],
                students[i].marks[2],
                students[i].marks[3],
                students[i].marks[4]);
    }

    fclose(fp);
    return 0;
}

void print_student_table(const Student students[], int count) {
    if (count == 0) {
        printf("\n[Info] No student records available.\n");
        return;
    }

    printf("\n+------+----------------------+-------+-------+-------+-------+-------+-------+--------+-------+--------+\n");
    printf("| Roll | Name                 | MATH  | PHYS  | ELEC  | CS101 | MECH  | Total |   Pct  | Grade | Status |\n");
    printf("+------+----------------------+-------+-------+-------+-------+-------+-------+--------+-------+--------+\n");

    for (int i = 0; i < count; i++) {
        const Student *s = &students[i];
        printf("| %4d | %-20.20s | %5d | %5d | %5d | %5d | %5d | %5d | %5.1f%% | %-5s | %-6s |\n",
               s->roll_no,
               s->name,
               s->marks[0],
               s->marks[1],
               s->marks[2],
               s->marks[3],
               s->marks[4],
               s->total,
               s->percentage,
               s->grade,
               s->passed ? "PASS" : "FAIL");
    }

    printf("+------+----------------------+-------+-------+-------+-------+-------+-------+--------+-------+--------+\n");
}

void print_student_detail(const Student *s) {
    printf("\n--- Student Academic Report ---\n");
    printf("Roll Number : %d\n", s->roll_no);
    printf("Name        : %s\n", s->name);
    for (int i = 0; i < NUM_SUBJECTS; i++) {
        printf("  %-8s (%-18s): %3d / 100 [%s]\n",
               get_subject_code(i),
               get_subject_title(i),
               s->marks[i],
               s->marks[i] >= PASS_MARK ? "PASS" : "FAIL");
    }
    printf("Total Marks : %d / 500\n", s->total);
    printf("Percentage  : %.2f%%\n", s->percentage);
    printf("Grade       : %s\n", s->grade);
    printf("Result      : %s\n", s->passed ? "PASS" : "FAIL");
}

void print_subject_stats(const SubjectStats stats[NUM_SUBJECTS]) {
    printf("\n+----------+--------------------+---------+---------+------------+-----------+\n");
    printf("| Code     | Subject            | Average | Highest | Pass Count | Pass Rate |\n");
    printf("+----------+--------------------+---------+---------+------------+-----------+\n");

    for (int i = 0; i < NUM_SUBJECTS; i++) {
        printf("| %-8s | %-18.18s | %7.2f | %7d | %10d | %8.1f%% |\n",
               stats[i].code,
               stats[i].title,
               stats[i].average,
               stats[i].highest,
               stats[i].pass_count,
               stats[i].pass_rate);
    }

    printf("+----------+--------------------+---------+---------+------------+-----------+\n");
}
