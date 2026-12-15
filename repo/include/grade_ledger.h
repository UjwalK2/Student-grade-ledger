#ifndef GRADE_LEDGER_H
#define GRADE_LEDGER_H

#define MAX_STUDENTS 100
#define NUM_SUBJECTS 5
#define MAX_NAME_LEN 50
#define PASS_MARK 40

typedef struct {
    int roll_no;
    char name[MAX_NAME_LEN];
    int marks[NUM_SUBJECTS];
    int total;
    double percentage;
    char grade[4];
    int passed; /* 1 = PASS, 0 = FAIL */
} Student;

typedef struct {
    const char *code;
    const char *title;
    double average;
    int highest;
    int pass_count;
    double pass_rate;
} SubjectStats;

/* Subject metadata helper */
const char *get_subject_code(int index);
const char *get_subject_title(int index);

/* Core calculation and grading */
void assign_grade(double percentage, int passed_all, char out_grade[4]);
void calculate_student_metrics(Student *s);

/* Searching and sorting */
int find_student_by_roll(const Student students[], int count, int roll_no);
void sort_students_by_percentage(Student students[], int count);

/* Class statistics */
void compute_subject_stats(const Student students[], int count,
                           SubjectStats stats[NUM_SUBJECTS]);

/* File persistence */
int load_students_from_file(const char *filepath, Student students[],
                            int max_count);
int save_students_to_file(const char *filepath, const Student students[],
                          int count);

/* Formatted console output */
void print_student_table(const Student students[], int count);
void print_student_detail(const Student *s);
void print_subject_stats(const SubjectStats stats[NUM_SUBJECTS]);

#endif /* GRADE_LEDGER_H */
