CC      := gcc
CFLAGS  := -Wall -Wextra -Werror -std=c11 -Iinclude
BUILD   := build
TARGET  := $(BUILD)/grade_ledger
TEST_BIN := $(BUILD)/test_ledger

.PHONY: all run test clean

all: $(TARGET)

$(TARGET): src/main.c src/ledger.c include/grade_ledger.h
	@mkdir -p $(BUILD)
	$(CC) $(CFLAGS) src/ledger.c src/main.c -o $(TARGET)

$(TEST_BIN): tests/test_ledger.c src/ledger.c include/grade_ledger.h
	@mkdir -p $(BUILD)
	$(CC) $(CFLAGS) src/ledger.c tests/test_ledger.c -o $(TEST_BIN)

run: all
	./$(TARGET)

test: $(TEST_BIN)
	./$(TEST_BIN)

clean:
	rm -rf $(BUILD)
