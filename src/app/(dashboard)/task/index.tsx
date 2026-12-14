import MaterialIcons from "@react-native-vector-icons/material-icons";
import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Colors } from "@/constants/theme";
import { useTasks } from "@/hooks/useTasks";
import { Task } from "@/service/task.service";
import { formatDueDate } from "@/utils/date";

type FilterType = "all" | "pending" | "completed";

const TaskScreen = () => {
  const router = useRouter();
  const { tasks, loading, fetchTasks, toggleComplete, removeTask } = useTasks();

  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState<FilterType>("all");

  const filteredTasks = useMemo(() => {
    return tasks.filter((item) => {
      const matchesFilter =
        filter === "all" ||
        (filter === "completed" && item.isCompleted) ||
        (filter === "pending" && !item.isCompleted);

      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q);

      return matchesFilter && matchesSearch;
    });
  }, [tasks, filter, searchQuery]);

  const handleToggle = async (item: Task) => {
    try {
      await toggleComplete(item.id, item.isCompleted);
    } catch {
      Alert.alert("Error", "Could not update task status.");
    }
  };

  const handleDelete = (item: Task) => {
    Alert.alert(
      "Delete Task",
      `Are you sure you want to delete "${item.title}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await removeTask(item.id);
            } catch {
              Alert.alert("Error", "Could not delete task.");
            }
          },
        },
      ]
    );
  };

  const renderTaskItem = ({ item }: { item: Task }) => (
    <View style={styles.taskCard}>
      <TouchableOpacity
        onPress={() => handleToggle(item)}
        style={styles.checkBtn}
        hitSlop={8}
      >
        <MaterialIcons
          name={item.isCompleted ? "check-circle" : "radio-button-unchecked"}
          size={26}
          color={item.isCompleted ? Colors.success : Colors.border}
        />
      </TouchableOpacity>

      <View style={styles.taskBody}>
        <Text
          style={[styles.taskTitle, item.isCompleted && styles.completedText]}
        >
          {item.title}
        </Text>

        <View style={styles.metaRow}>
          <MaterialIcons
            name="menu-book"
            size={14}
            color={Colors.primary}
          />
          <Text style={styles.metaText}>{item.subject}</Text>
        </View>

        <View style={styles.metaRow}>
          <MaterialIcons
            name="calendar-today"
            size={14}
            color={Colors.textSecondary}
          />
          <Text style={styles.metaText}>{formatDueDate(item.dueDate)}</Text>
        </View>
      </View>

      <View style={styles.actionRow}>
        <TouchableOpacity
          onPress={() =>
            router.push({
              pathname: "/task/form",
              params: { id: item.id },
            })
          }
          style={styles.iconAction}
          hitSlop={6}
        >
          <MaterialIcons name="edit" size={20} color={Colors.primary} />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => handleDelete(item)}
          style={styles.iconAction}
          hitSlop={6}
        >
          <MaterialIcons name="delete" size={20} color={Colors.danger} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Tasks</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.headerBtn}
            onPress={() => {
              setShowSearch((prev) => !prev);
              if (showSearch) setSearchQuery("");
            }}
          >
            <MaterialIcons
              name={showSearch ? "close" : "search"}
              size={22}
              color={Colors.text}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.headerBtn, { backgroundColor: Colors.primary }]}
            onPress={() => router.push("/task/form")}
          >
            <MaterialIcons name="add" size={22} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>

      {showSearch && (
        <View style={styles.searchBox}>
          <MaterialIcons
            name="search"
            size={20}
            color={Colors.textSecondary}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by task or subject..."
            placeholderTextColor={Colors.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoFocus
          />
        </View>
      )}

      <View style={styles.filterRow}>
        {(["all", "pending", "completed"] as FilterType[]).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[
              styles.filterPill,
              filter === tab && styles.filterPillActive,
            ]}
            onPress={() => setFilter(tab)}
          >
            <Text
              style={[
                styles.filterText,
                filter === tab && styles.filterTextActive,
              ]}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filteredTasks}
        keyExtractor={(item) => item.id}
        renderItem={renderTaskItem}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={fetchTasks} />
        }
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <MaterialIcons
              name="assignment"
              size={48}
              color={Colors.primary}
            />
            <Text style={styles.emptyTitle}>No study tasks found</Text>
            <Text style={styles.emptySub}>
              Tap the + button to add your first study task.
            </Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: Colors.text,
  },
  headerActions: {
    flexDirection: "row",
    gap: 10,
  },
  headerBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    justifyContent: "center",
    alignItems: "center",
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    marginHorizontal: 20,
    marginBottom: 12,
    paddingHorizontal: 12,
    height: 44,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: Colors.text,
  },
  filterRow: {
    flexDirection: "row",
    paddingHorizontal: 20,
    gap: 8,
    marginBottom: 12,
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterPillActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterText: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  filterTextActive: {
    color: "#FFFFFF",
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    gap: 10,
  },
  taskCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 16,
    padding: 14,
    gap: 12,
  },
  checkBtn: {
    padding: 2,
  },
  taskBody: {
    flex: 1,
    gap: 4,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
  },
  completedText: {
    textDecorationLine: "line-through",
    color: Colors.textSecondary,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metaText: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: "500",
  },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  iconAction: {
    padding: 6,
  },
  emptyBox: {
    alignItems: "center",
    paddingVertical: 60,
    paddingHorizontal: 24,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: Colors.text,
  },
  emptySub: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: "center",
  },
});

export default TaskScreen;
