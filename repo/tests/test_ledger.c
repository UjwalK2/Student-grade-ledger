#include "grade_ledger.h"

#include <assert.h>
#include <math.h>
#include <stdio.h>
#include <string.h>

static int approx_equal(double a, double b) {
    return fabs(a - b) < 1e-6;
}

static void test_grade_and_pass_fail_rules(void) {
    Student s1 = {101, "Aarav Sharma", {92, 95, 88, 96, 91}, 0, 0.0, "", 0};
    calculate_student_metrics(&s1);
    assert(s1.total == 462);
    assert(approx_equal(s1.percentage, 92.4));
    assert(s1.passed == 1);
    assert(strcmp(s1.grade, "O") == 0);

    /* Fails one subject (35 < 40) even though average is high (81.0%) */
    Student s2 = {102, "Diya Nair", {95, 92, 93, 90, 35}, 0, 0.0, "", 0};
    calculate_student_metrics(&s2);
    assert(s2.total == 405);
    assert(approx_equal(s2.percentage, 81.0));
    assert(s2.passed == 0);
    assert(strcmp(s2.grade, "F") == 0);

    /* Boundary check: exactly 40 in every subject passes with C */
    Student s3 = {103, "Rohan Verma", {40, 40, 40, 40, 40}, 0, 0.0, "", 0};
    calculate_student_metrics(&s3);
    assert(s3.passed == 1);
    assert(strcmp(s3.grade, "C") == 0);

    printf("[PASS] test_grade_and_pass_fail_rules\n");
}

static void test_sort_and_search(void) {
    Student list[3] = {
        {105, "Student A", {60, 60, 60, 60, 60}, 0, 0.0, "", 0},
        {101, "Student B", {85, 85, 85, 85, 85}, 0, 0.0, "", 0},
        {103, "Student C", {85, 85, 85, 85, 85}, 0, 0.0, "", 0}
    };

    for (int i = 0; i < 3; i++) {
        calculate_student_metrics(&list[i]);
    }

    sort_students_by_percentage(list, 3);

    /* Highest percentage first; tie broken by ascending roll_no */
    assert(list[0].roll_no == 101);
    assert(list[1].roll_no == 103);
    assert(list[2].roll_no == 105);

    assert(find_student_by_roll(list, 3, 103) == 1);
    assert(find_student_by_roll(list, 3, 999) == -1);

    printf("[PASS] test_sort_and_search\n");
}

static void test_subject_stats_and_file_load(void) {
    Student students[MAX_STUDENTS];
    int count = load_students_from_file("data/sample_students.txt",
                                        students, MAX_STUDENTS);
    assert(count == 8);

    SubjectStats stats[NUM_SUBJECTS];
    compute_subject_stats(students, count, stats);

    assert(strcmp(stats[3].code, "CS101") == 0);
    assert(stats[3].highest <= 100 && stats[3].highest >= 40);
    assert(stats[3].pass_count > 0 && stats[3].pass_count <= count);

    printf("[PASS] test_subject_stats_and_file_load\n");
}

int main(void) {
    printf("Running CS101 Grade Ledger Unit Tests...\n");
    test_grade_and_pass_fail_rules();
    test_sort_and_search();
    test_subject_stats_and_file_load();
    printf("All 3 test suites passed.\n");
    return 0;
}
