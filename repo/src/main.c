#include "grade_ledger.h"

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define DATA_FILE "data/sample_students.txt"

static void trim_newline(char *str) {
    size_t len = strlen(str);
    while (len > 0 && (str[len - 1] == '\n' || str[len - 1] == '\r')) {
        str[--len] = '\0';
    }
}

static int read_int_line(const char *prompt, int *out_val) {
    char buf[64];
    printf("%s", prompt);
    if (fgets(buf, sizeof(buf), stdin) == NULL) {
        return 0; /* EOF reached */
    }
    if (sscanf(buf, "%d", out_val) != 1) {
        return -1; /* Invalid integer */
    }
    return 1;
}

static void add_student_interactive(Student students[], int *count) {
    if (*count >= MAX_STUDENTS) {
        printf("\n[Error] Ledger is full (max %d students).\n", MAX_STUDENTS);
        return;
    }

    Student s;
    memset(&s, 0, sizeof(s));

    int status = read_int_line("Enter Roll Number: ", &s.roll_no);
    if (status <= 0) {
        printf("\n[Error] Invalid roll number.\n");
        return;
    }

    if (find_student_by_roll(students, *count, s.roll_no) != -1) {
        printf("\n[Error] Roll number %d already exists.\n", s.roll_no);
        return;
    }

    printf("Enter Student Full Name: ");
    if (fgets(s.name, sizeof(s.name), stdin) == NULL) {
        return;
    }
    trim_newline(s.name);
    if (strlen(s.name) == 0) {
        snprintf(s.name, sizeof(s.name), "Student_%d", s.roll_no);
    }

    for (int i = 0; i < NUM_SUBJECTS; i++) {
        char prompt[96];
        snprintf(prompt, sizeof(prompt), "Marks for %s (%s) [0-100]: ",
                 get_subject_code(i), get_subject_title(i));

        int mark = -1;
        status = read_int_line(prompt, &mark);
        if (status <= 0 || mark < 0 || mark > 100) {
            printf("[Warning] Invalid mark entered; defaulting to 0.\n");
            mark = 0;
        }
        s.marks[i] = mark;
    }

    calculate_student_metrics(&s);
    students[(*count)++] = s;
    printf("\n[Success] Added record for %s (Roll %d) — %.1f%% (%s).\n",
           s.name, s.roll_no, s.percentage, s.grade);
}

static void print_menu(void) {
    printf("\n============================================\n");
    printf("   CS101 Student Grade Ledger System (C11)  \n");
    printf("============================================\n");
    printf("1. Load Sample Records (%s)\n", DATA_FILE);
    printf("2. Add New Student Record\n");
    printf("3. Display All Student Records\n");
    printf("4. Display Merit List (Sorted by %%)\n");
    printf("5. Search Student by Roll Number\n");
    printf("6. Display Subject-Wise Class Analytics\n");
    printf("7. Save Records & Exit\n");
}

int main(void) {
    Student students[MAX_STUDENTS];
    int count = 0;

    int loaded = load_students_from_file(DATA_FILE, students, MAX_STUDENTS);
    if (loaded > 0) {
        count = loaded;
        printf("[Init] Loaded %d records from %s.\n", count, DATA_FILE);
    }

    while (1) {
        print_menu();
        int choice = 0;
        int status = read_int_line("Select option (1-7): ", &choice);
        if (status == 0) {
            printf("\n[Exit] End of input stream.\n");
            break;
        }
        if (status < 0) {
            printf("\n[Error] Please enter a valid menu number.\n");
            continue;
        }

        switch (choice) {
            case 1: {
                int n = load_students_from_file(DATA_FILE, students, MAX_STUDENTS);
                if (n < 0) {
                    printf("\n[Error] Could not open %s.\n", DATA_FILE);
                } else {
                    count = n;
                    printf("\n[Success] Reloaded %d student records.\n", count);
                }
                break;
            }
            case 2:
                add_student_interactive(students, &count);
                break;
            case 3:
                print_student_table(students, count);
                break;
            case 4:
                sort_students_by_percentage(students, count);
                printf("\n[Merit List — Sorted by Percentage Descending]\n");
                print_student_table(students, count);
                break;
            case 5: {
                int roll = 0;
                if (read_int_line("Enter Roll Number to search: ", &roll) > 0) {
                    int idx = find_student_by_roll(students, count, roll);
                    if (idx >= 0) {
                        print_student_detail(&students[idx]);
                    } else {
                        printf("\n[Not Found] No student with Roll Number %d.\n", roll);
                    }
                }
                break;
            }
            case 6: {
                if (count == 0) {
                    printf("\n[Info] No records available for analytics.\n");
                } else {
                    SubjectStats stats[NUM_SUBJECTS];
                    compute_subject_stats(students, count, stats);
                    print_subject_stats(stats);
                }
                break;
            }
            case 7:
                if (save_students_to_file(DATA_FILE, students, count) == 0) {
                    printf("\n[Saved] Wrote %d records to %s. Goodbye!\n",
                           count, DATA_FILE);
                } else {
                    printf("\n[Warning] Could not write to %s. Exiting.\n",
                           DATA_FILE);
                }
                return 0;
            default:
                printf("\n[Error] Invalid option '%d'. Choose 1 through 7.\n", choice);
                break;
        }
    }

    return 0;
}
