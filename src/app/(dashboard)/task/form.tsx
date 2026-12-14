import MaterialIcons from "@react-native-vector-icons/material-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Colors } from "@/constants/theme";
import { useLoader } from "@/hooks/useLoader";
import { useTasks } from "@/hooks/useTasks";
import { getDateOffsetString, isValidDateString } from "@/utils/date";

const QUICK_SUBJECTS = ["Mathematics", "Programming", "English", "Science", "Exam"];

const TaskFormScreen = () => {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const isEditMode = Boolean(id);

  const { tasks, addTask, editTask } = useTasks();
  const { showLoader, hideLoader } = useLoader();

  const existingTask = id ? tasks.find((t) => t.id === id) : undefined;

  const [title, setTitle] = useState(existingTask?.title ?? "");
  const [subject, setSubject] = useState(existingTask?.subject ?? "");
  const [description, setDescription] = useState(existingTask?.description ?? "");
  const [dueDate, setDueDate] = useState(
    existingTask?.dueDate ?? getDateOffsetString(1)
  );
  const [isCompleted, setIsCompleted] = useState(
    existingTask?.isCompleted ?? false
  );

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert("Validation", "Please enter a task title.");
      return;
    }

    if (!subject.trim()) {
      Alert.alert("Validation", "Please enter a subject.");
      return;
    }

    if (!isValidDateString(dueDate.trim())) {
      Alert.alert(
        "Invalid Date",
        "Please enter Due Date in YYYY-MM-DD format or pick a quick date."
      );
      return;
    }

    try {
      showLoader();
      if (isEditMode && id) {
        await editTask(id, title, subject, description, dueDate, isCompleted);
        Alert.alert("Updated", "Study task updated successfully.");
      } else {
        await addTask(title, subject, description, dueDate);
        Alert.alert("Saved", "New study task added successfully.");
      }
      router.back();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Could not save task.";
      Alert.alert("Error", message);
    } finally {
      hideLoader();
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.topBar}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backBtn}
            hitSlop={8}
          >
            <MaterialIcons name="arrow-back" size={24} color={Colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {isEditMode ? "Edit Task" : "Add Task"}
          </Text>
          <View style={styles.backBtn} />
        </View>

        <View style={styles.badgeWrap}>
          <View style={styles.clipboardCircle}>
            <MaterialIcons
              name={isEditMode ? "edit-note" : "assignment-add"}
              size={44}
              color={Colors.primary}
            />
          </View>
        </View>

        <Text style={styles.label}>Task Title</Text>
        <View style={styles.inputBox}>
          <MaterialIcons
            name="bookmark"
            size={20}
            color={Colors.primary}
            style={styles.inputIcon}
          />
          <TextInput
            style={styles.input}
            placeholder="e.g. Complete Math Homework"
            placeholderTextColor={Colors.textSecondary}
            value={title}
            onChangeText={setTitle}
          />
        </View>

        <Text style={styles.label}>Subject</Text>
        <View style={styles.inputBox}>
          <MaterialIcons
            name="menu-book"
            size={20}
            color={Colors.primary}
            style={styles.inputIcon}
          />
          <TextInput
            style={styles.input}
            placeholder="e.g. Mathematics"
            placeholderTextColor={Colors.textSecondary}
            value={subject}
            onChangeText={setSubject}
          />
        </View>

        <View style={styles.chipRow}>
          {QUICK_SUBJECTS.map((item) => (
            <TouchableOpacity
              key={item}
              style={[
                styles.chip,
                subject === item && styles.chipActive,
              ]}
              onPress={() => setSubject(item)}
            >
              <Text
                style={[
                  styles.chipText,
                  subject === item && styles.chipTextActive,
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Description</Text>
        <View style={[styles.inputBox, styles.textAreaBox]}>
          <MaterialIcons
            name="description"
            size={20}
            color={Colors.primary}
            style={[styles.inputIcon, { marginTop: 4 }]}
          />
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="e.g. Solve questions 1 to 5 from chapter 4."
            placeholderTextColor={Colors.textSecondary}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
          />
        </View>

        <Text style={styles.label}>Due Date (YYYY-MM-DD)</Text>
        <View style={styles.inputBox}>
          <MaterialIcons
            name="event"
            size={20}
            color={Colors.primary}
            style={styles.inputIcon}
          />
          <TextInput
            style={styles.input}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={Colors.textSecondary}
            value={dueDate}
            onChangeText={setDueDate}
          />
        </View>

        <View style={styles.chipRow}>
          {[
            { label: "Today", offset: 0 },
            { label: "Tomorrow", offset: 1 },
            { label: "+3 Days", offset: 3 },
            { label: "+1 Week", offset: 7 },
          ].map((opt) => {
            const val = getDateOffsetString(opt.offset);
            const selected = dueDate === val;
            return (
              <TouchableOpacity
                key={opt.label}
                style={[styles.chip, selected && styles.chipActive]}
                onPress={() => setDueDate(val)}
              >
                <Text
                  style={[styles.chipText, selected && styles.chipTextActive]}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {isEditMode && (
          <TouchableOpacity
            style={styles.statusToggle}
            onPress={() => setIsCompleted((prev) => !prev)}
          >
            <MaterialIcons
              name={isCompleted ? "check-circle" : "radio-button-unchecked"}
              size={22}
              color={isCompleted ? Colors.success : Colors.textSecondary}
            />
            <Text style={styles.statusText}>
              {isCompleted ? "Marked as Completed" : "Mark as Completed"}
            </Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
          <Text style={styles.saveBtnText}>
            {isEditMode ? "Update Task" : "Save Task"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: 20,
    paddingBottom: 36,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: Colors.text,
  },
  badgeWrap: {
    alignItems: "center",
    marginBottom: 18,
  },
  clipboardCircle: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: Colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 6,
    marginTop: 10,
  },
  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    minHeight: 50,
  },
  textAreaBox: {
    alignItems: "flex-start",
    paddingVertical: 10,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: Colors.text,
  },
  textArea: {
    minHeight: 72,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipActive: {
    backgroundColor: Colors.primaryLight,
    borderColor: Colors.primary,
  },
  chipText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  chipTextActive: {
    color: Colors.primary,
  },
  statusToggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 14,
    padding: 14,
    marginTop: 16,
  },
  statusText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.text,
  },
  saveBtn: {
    backgroundColor: Colors.primary,
    height: 52,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 22,
  },
  saveBtnText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
});

export default TaskFormScreen;
